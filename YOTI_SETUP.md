# Configuration Yoti — ENTRE NOUS

L'onglet **Adulte +18** utilise le service Yoti Age Verification. Les clés Yoti ne doivent jamais être placées dans le HTML, dans le dépôt GitHub ou dans le navigateur.

## Variables d'environnement Vercel

Configurer ces variables pour le projet Vercel qui déploie ENTRE NOUS (Preview et Production selon l'environnement souhaité) :

- `YOTI_API_KEY` : clé API secrète générée dans Yoti Hub.
- `YOTI_SDK_ID` : SDK ID fourni dans Yoti Hub.
- `YOTI_ACCESS_SECRET` : secret aléatoire long (au moins 32 caractères) utilisé pour signer le cookie d'accès adulte.
- `APP_URL` : URL publique de l'application, sans slash final (ex. URL de production ou URL Preview de test).

Ne jamais committer ces valeurs.

## Flux

1. Le navigateur appelle `POST /api/yoti/create-session`.
2. La fonction Vercel crée une session Yoti avec un seuil `OVER 18` et renvoie l'URL hébergée par Yoti.
3. Yoti redirige vers l'application avec le `sessionId`.
4. Le navigateur appelle `GET /api/yoti/result?sessionId=...`. Le serveur récupère le résultat directement auprès de Yoti.
5. Seul un résultat `type=OVER` et `status=COMPLETE` délivre un cookie signé, HttpOnly, Secure et SameSite=Lax.
6. `GET /api/yoti/access` vérifie le cookie côté serveur. Sa durée de validité est de 30 jours.

L'application ne collecte pas de date de naissance pour ce parcours.

## Avant la mise en production

- Terminer l'onboarding Yoti et activer les méthodes de vérification appropriées pour la France.
- Renseigner les quatre variables Vercel ci-dessus.
- Configurer les URL de callback autorisées dans Yoti si le compte Yoti l'exige.
- Tester les scénarios : majorité confirmée, échec, abandon, session expirée et erreur réseau.
- Faire vérifier les conditions Yoti, la politique de confidentialité et les obligations réglementaires applicables.

Le contrôle de l'interface ne remplace pas une protection serveur des contenus adultes. Les contenus adultes définitifs devront être servis par des endpoints qui vérifient également le cookie signé, et ne pas être intégrés en clair dans le HTML public.
