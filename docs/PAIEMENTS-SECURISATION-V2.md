# ENTRE NOUS — sécurisation des paiements (préparation V2)

## Périmètre validé

- Ne jamais modifier ni déployer en production sans validation explicite.
- Paiements ponctuels uniquement, sans renouvellement automatique.
- ON SE LANCE : 3,99 € pour 30 jours ou 39,90 € pour 12 mois.
- PREMIUM : 6,99 € pour 30 jours ou 69,90 € pour 12 mois.
- PREMIUM inclut les droits ON SE LANCE.
- À expiration, retour aux droits FREE ; le compte, le profil, les résultats/historique et les fonctionnalités gratuites restent accessibles.
- Toute route directe, reprise de partie ou API donnant accès à du contenu payant doit vérifier le droit côté serveur.
- Les contenus adultes restent soumis à la vérification Yoti et au contrôle d'accès adulte distinct.

## État observé sur le projet Supabase de production (lecture seule)

La table `public.entitlements` contient actuellement : `id`, `user_id`, `product_key`, `stripe_customer_id`, `stripe_checkout_session_id`, `active`, `created_at`, `updated_at`.

Elle ne contient pas encore de date d'activation, de date d'expiration, d'identifiant de paiement Stripe ni de statut de remboursement. La fonction `stripe-checkout-v2` ne connaît que les clés `on_se_lance` et `premium_full`, aux prix 3,99 € et 6,99 €. La fonction `stripe-webhook-v2` active les droits après paiement confirmé, mais ne traite pas les remboursements ni les litiges.

Aucune modification de la base ni des Edge Functions de production n'a été effectuée pendant cet audit.

## Modèle de données cible — à valider en environnement de test

Ajouter aux droits :
- `activated_at timestamptz` : date réelle d'activation après paiement confirmé ;
- `expires_at timestamptz` : échéance calculée à partir de l'activation ;
- `stripe_payment_intent_id text` : référence de paiement ;
- `stripe_event_id text` ou table dédiée d'événements traités pour l'idempotence ;
- un statut de droit explicite si nécessaire, sans faire reposer l'autorisation sur une valeur contrôlable par le navigateur.

Les offres annuelles doivent expirer à la même date du calendrier, 12 mois après activation. Les offres 30 jours expirent 30 jours après activation. Le calcul définitif doit être fait côté serveur, jamais à partir de l'horloge du navigateur.

## Catalogue Stripe cible

| Clé interne | Offre | Prix | Durée |
|---|---|---:|---|
| `on_se_lance_30d` | ON SE LANCE | 3,99 € | 30 jours |
| `on_se_lance_12m` | ON SE LANCE | 39,90 € | 12 mois |
| `premium_30d` | PREMIUM | 6,99 € | 30 jours |
| `premium_12m` | PREMIUM | 69,90 € | 12 mois |

Le catalogue actuel en production utilise des clés historiques. La migration doit conserver la lecture des droits existants et prévoir une correspondance contrôlée, sans convertir arbitrairement les anciens achats en abonnements à durée limitée.

## Règles d'accès

1. Un droit PREMIUM actif accorde aussi ON SE LANCE.
2. Un droit n'est valide que si son statut est actif et `expires_at > now()`.
3. L'absence de réponse du serveur, une erreur de lecture ou un droit expiré doit refuser le contenu payant (fail closed).
4. Le navigateur ne décide jamais de l'accès à partir de localStorage, de variables modifiables ou d'un paramètre d'URL.
5. Les contenus payants ne doivent plus être livrés intégralement dans le HTML public : les questions/ressources doivent être récupérées par une API contrôlant l'utilisateur et ses droits.
6. Les contrôles s'appliquent aussi aux liens directs, à la reprise de partie, aux invitations et aux appels de données.

## Webhooks Stripe à couvrir

- Paiement confirmé : créer/activer le droit et calculer son échéance.
- Événement reçu plusieurs fois : traitement idempotent.
- Paiement asynchrone confirmé : même activation après confirmation réelle.
- Remboursement : la règle métier reste à confirmer avant implémentation (remboursement total, partiel, ou cas de litige).
- Litige/chargeback : définir la règle de suspension et de réactivation avant activation en production.

## URLs de retour

Les URLs de succès et d'annulation doivent être construites à partir d'une URL d'application autorisée configurée côté serveur : `https://entrenous972.fr`. Ne pas accepter une origine arbitraire envoyée par le navigateur comme destination de retour et ne pas conserver l'URL de prévisualisation Vercel en secours.

## Plan de réalisation

1. Créer une base de test adaptée ou un projet Supabase de test sans données réelles.
2. Écrire et relire la migration de schéma ; vérifier les index, contraintes et politiques RLS.
3. Mettre à jour checkout et webhook avec les quatre offres, les durées, les métadonnées et les URLs autorisées.
4. Ajouter une API serveur de vérification des droits et déplacer les contenus payants hors du HTML statique.
5. Ajouter des tests : paiement réussi/échoué, expiration, premium héritant ON SE LANCE, appels sans session, modification locale, URL directe, reprise de partie, doublon webhook et remboursement.
6. Vérifier les journaux et les Security Advisors.
7. Présenter le résultat et la prévisualisation ; aucune fusion ni mise en production sans accord explicite.

## Points bloquants avant finalisation

- La création d'une branche Supabase de développement a été refusée par le service car le plan actuel ne prend pas en charge le branching (Pro ou supérieur). Aucun coût supplémentaire n'a été engagé par une création de branche.
- Il faut donc un environnement Supabase de test alternatif avant d'appliquer ou de tester les migrations et fonctions.
- La règle de remboursement partiel et la règle de chargeback restent à décider.
- La correspondance des anciens droits actifs doit être auditée avant toute migration de données.
