-- ENTRE NOUS: serialize private invitation claims and restrict mutating RPC grants.
-- Applied to production Supabase project gnxtuxzqpuynqgdmcaie.

create or replace function public.claim_private_invitation_by_code(p_token_hash text, p_partner_code text)
returns table(game_id uuid, experience text, invitee_name text, inviter_name text, invite_code text)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  i public.invitations%rowtype;
  p public.partner_links%rowtype;
  g public.games%rowtype;
  inviter text;
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then raise exception 'not_authenticated'; end if;

  select * into i
  from public.invitations
  where token_hash = p_token_hash
    and expires_at > now()
    and status = 'pending'
  limit 1
  for update;

  if not found then raise exception 'invalid_or_expired_invitation'; end if;
  if i.partner_id is null then raise exception 'invalid_invitation'; end if;

  select * into p from public.partner_links where id = i.partner_id for update;
  if not found then raise exception 'partner_not_found'; end if;
  if p.status = 'revoked' or p.expires_at <= now() then
    raise exception 'partner_invitation_expired_or_revoked';
  end if;

  if encode(extensions.digest(trim(coalesce(p_partner_code, '')), 'sha256'), 'hex')
       <> coalesce(p.code_hash, '') then
    raise exception 'invalid_partner_code';
  end if;
  if p.partner_user_id is not null and p.partner_user_id <> v_user_id then
    raise exception 'partner_already_claimed';
  end if;

  select * into g from public.games where id = i.game_id;
  if not found then raise exception 'game_not_found'; end if;

  select coalesce(pr.name, 'ENTRE NOUS') into inviter
  from public.profiles pr where pr.id = g.owner_id;

  update public.partner_links
  set partner_user_id = v_user_id, status = 'active',
      claimed_at = coalesce(claimed_at, now()), updated_at = now()
  where id = p.id and (partner_user_id is null or partner_user_id = v_user_id);
  if not found then raise exception 'partner_already_claimed'; end if;

  update public.invitations
  set used_at = now(), claimed_by = v_user_id, status = 'accepted'
  where id = i.id and status = 'pending';
  if not found then raise exception 'invitation_already_used'; end if;

  update public.games set partner_id = p.id, updated_at = now() where id = g.id;

  insert into public.participants(game_id, user_id, name, role)
  select g.id, v_user_id, i.invitee_name, 'guest'
  where not exists (
    select 1 from public.participants pp
    where pp.game_id = g.id and pp.user_id = v_user_id
  );

  return query select g.id, g.experience, i.invitee_name, inviter, g.invite_code;
end;
$function$;

revoke all on function public.claim_private_invitation_by_code(text, text) from public, anon;
grant execute on function public.claim_private_invitation_by_code(text, text) to authenticated;
revoke all on function public.claim_partner_invitation(text, text) from public, anon;
grant execute on function public.claim_partner_invitation(text, text) to authenticated;
revoke all on function public.create_partner_invitation(uuid, text, text, timestamptz) from public, anon;
grant execute on function public.create_partner_invitation(uuid, text, text, timestamptz) to authenticated;
revoke all on function public.resend_partner_invitation(uuid, text, timestamptz) from public, anon;
grant execute on function public.resend_partner_invitation(uuid, text, timestamptz) to authenticated;
revoke all on function public.list_partner_links() from public, anon;
grant execute on function public.list_partner_links() to authenticated;
revoke all on function public.create_private_invitation(uuid, text, text, text, timestamptz) from public, anon;
grant execute on function public.create_private_invitation(uuid, text, text, text, timestamptz) to authenticated;
revoke all on function public.claim_private_invitation(text) from public, anon;
grant execute on function public.claim_private_invitation(text) to authenticated;
