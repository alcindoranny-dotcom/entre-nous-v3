create table if not exists public.experience_content_private (
  experience text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.experience_content_private enable row level security;
revoke all on public.experience_content_private from anon, authenticated, public;
insert into public.experience_content_private(experience,content)
select key, value from jsonb_each('{"Homme & Femme":[],"Piment":[],"Couple":[],"Sexfriend":[],"Libertin":[],"10 ans ou plus":[],"Complicité":[],"Amitié":[],"Amour":[],"Je te connais… tu aurais répondu ça !":[],"Nos liens de fraternité":[],"Parent & Enfant":[],"Quel est ton profil ?":[],"Défis absurdes":[]}'::jsonb)
on conflict (experience) do update set content=excluded.content, updated_at=now();
