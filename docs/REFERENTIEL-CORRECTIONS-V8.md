# ENTRE NOUS — Référentiel officiel de corrections V8

**Statut :** référence fonctionnelle validée pour audit et corrections. Nomenclature AU CŒUR DE NOUS confirmée le 10 décembre 2026.  
**Date :** décembre 2026.  
**Cible :** site officiel https://entrenous972.fr.  
**Règle de déploiement :** aucune modification de production ni mise en ligne sans vérification et accord explicite.

Ce document consolide les décisions validées. Il ne vaut pas preuve que les corrections sont déjà implémentées.

## 1. Offres commerciales — référence validée

| Offre | Tarif | Contenu |
|---|---:|---|
| **DÉCOUVRONS-NOUS** (nom retenu pour FREE) | Gratuit | Notre premier lien + Se découvrir, calculatrice « Notre histoire, en chiffres ♡ » et dé |
| **ON SE LANCE** (nom et périmètre à préserver) | 3,99 € / 30 jours ou 39,90 € / 12 mois | FREE + Complicité, Amitié, Amour, Bande, Je te connais, Nos liens de fraternité et autres jeux payants |
| **AU CŒUR DE NOUS** | 6,99 € / 30 jours ou 69,90 € / 12 mois | ON SE LANCE + tous les questionnaires d'introspection complets, Couple, 10 ans ou plus, Parent & Enfant, Homme & Femme, FRISSONS et CALIENTE +18 |

- Paiement ponctuel, sans renouvellement automatique.
- L'offre à 6,99 € inclut intégralement ON SE LANCE.
- Le nom FREE retenu est « DÉCOUVRONS-NOUS ».
- « AU CŒUR DE NOUS » est le nom confirmé pour l'offre à 6,99 €, avec la signature : « Se découvrir. Se comprendre. Oser aller plus loin. »
- **ON SE LANCE est validé et ne doit pas être modifié** : conserver son périmètre, son tarif et sa présentation.
- Durée de 30 jours calculée à partir de l'activation ; durée annuelle de 12 mois calendaires à partir de l'activation.
- À expiration, verrouillage des contenus payants ; compte, profil, résultats/historique conservés et contenus FREE accessibles.
- Après remboursement intégral, retrait immédiat des accès payants concernés.
- Aucun droit d'accès payant ne doit être accordé par une invitation.

## 2. Contenus à préserver

- Les deux questionnaires FREE sont « Notre premier lien » et « Se découvrir ».
- Les questionnaires d'introspection doivent présenter l'intégralité des questions validées : ne pas les limiter à 4 questions de découverte ni laisser des contenus validés hors du parcours. Les droits d'accès doivent correspondre à l'offre qui les inclut.
- Toutes les questions et tous les embranchements validés doivent être présents ; ne pas tronquer les questionnaires ni remplacer les questions validées par des questions de démonstration.
- « À fleur de peau » est conservé dans FRISSONS, avec ses deux parcours : « Mon intimité » et « Notre intimité ».
- Réintégrer les questions détaillées et embranchements validés pour ces parcours. Ne pas substituer une nouvelle proposition éditoriale.
- Vérifier les 12 questionnaires et les contenus validés dans les sources de référence avant de modifier les banques de questions. Si une source manque, signaler le manque plutôt que reconstituer de mémoire.

## 3. Sécurité des invitations — priorité absolue

- Un lien privé ouvre uniquement l'expérience expressément invitée.
- L'invitation ne confère aucun droit ON SE LANCE ou à l'offre à 6,99 €.
- Le paramètre d'invitation ne doit jamais désactiver le contrôle d'accès général. Il autorise uniquement la partie/expérience explicitement ciblée par le lien.
- L'invité ne peut pas consulter les autres questionnaires, jeux, son catalogue payant ni les panneaux de gestion des offres payantes sans son propre droit d'accès.
- Le profil invité peut rester visible pour les fonctions gratuites du compte, mais les contenus payants et leurs actions doivent rester verrouillés. Le lien reçu doit continuer à ouvrir uniquement la partie invitée.
- Les contrôles d'autorisation doivent être réalisés côté serveur, sur chaque route et chaque accès aux données ; masquer un bouton côté client ne suffit pas.
- Les liens partagés utilisent exclusivement le domaine officiel https://entrenous972.fr ; ne pas exposer de domaines de prévisualisation Vercel dans les messages destinés aux utilisateurs.
- Tester les accès directs, les reprises de partie, les liens de résultats, les invitations transférées et les changements de compte.
- Les invitations privées restent indépendantes : chaque invité dispose de son propre lien/code si le mécanisme de code personnel est conservé.

## 4. Expérience utilisateur V8

### Calculatrice « Notre histoire, en chiffres ♡ »
- Permettre le partage volontaire du résultat.
- Ajouter une véritable action d'envoi de la carte/enveloppe virtuelle par WhatsApp et par e-mail (partage natif ou liens dédiés), avec un aperçu lisible et un texte prérempli. Le simple affichage du calcul ne suffit pas.
- Tester l'envoi depuis Android : ouverture du bon canal, contenu prérempli, image/carte jointe ou partageable et absence de date/résultat perdu.
- Produire une carte souvenir personnalisée avec photo/visuel choisi, pseudonymes, phrase « Toi et moi, ça fait… » et résultat.
- Prévoir une mise en scène d'enveloppe virtuelle qui s'ouvre pour révéler le souvenir.
- Ne jamais publier une photo ou un résultat sans action volontaire de partage de l'utilisateur.

### Invitation
- Message court et lisible, sans répétition des mêmes informations.
- Reprendre le format de message WhatsApp/e-mail déjà validé : présentation soignée, courte, chaleureuse, sans URL Vercel ni répétition du code personnel. Le code et le lien doivent être hiérarchisés clairement.
- Afficher uniquement le nom de domaine officiel dans le lien visible.
- Après création : actions clairement distinctes « Commencer à jouer » et « Partager l'invitation ».
- L'ouverture du lien d'invitation est déjà un point de réussite observé ; préserver ce fonctionnement pendant les corrections.

### Résultats
- Afficher les réponses de chaque participant et une comparaison compréhensible lorsque les deux ont répondu.
- Ne pas réduire le récapitulatif à des pourcentages ou à des chiffres seuls.
- Respecter la confidentialité : ne montrer que les réponses que le participant a choisi de partager dans le cadre de l'expérience.
- Afficher la progression à partir du nombre réel de questions chargées et répondues.

### Parcours de jeu
- Après création d'une invitation, permettre à l'organisateur de démarrer directement son propre parcours.
- Vérifier la cohérence entre le nombre de questions affiché, le nombre réellement disponible et le nombre de réponses.
- Ne pas afficher « 100 % » si toutes les questions validées ne sont pas chargées.

### Catalogue, choix de jeu et profil — constats de recette mobile
- Dans le choix du mode, les commandes « À 2 », « En bande », « Présentiel » et « À distance » doivent être visuellement lisibles, contrastées et clairement sélectionnables ; vérifier leur état actif sur mobile.
- Le panneau « Mon profil » doit avoir un fond cohérent sur toute sa largeur. Supprimer l'effet actuel de grand fond sombre encadré par des marges blanches, qui donne l'impression d'un panneau rapporté.
- Les tarifs annuels doivent être visibles au même niveau que les tarifs 30 jours pour les deux offres payantes : 39,90 € / 12 mois et 69,90 € / 12 mois. Indiquer clairement achat unique, durée d'accès et absence de renouvellement.
- Parent & Enfant et Homme & Femme sont exclusivement dans l'offre à 6,99 € ; les retirer du contenu ON SE LANCE.
- Les cartes Couple et 10 ans ou plus ne doivent pas afficher seulement « 4 questions » : afficher et charger l'intégralité des questions validées de leurs questionnaires.

## 5. Ordre de travail

1. Auditer les invitations et les droits d'accès, côté serveur et sur toutes les routes.
2. Auditer les 12 questionnaires et comparer les banques de questions aux contenus validés ; réintégrer les éléments manquants.
3. Vérifier le catalogue DÉCOUVRONS-NOUS / ON SE LANCE / AU CŒUR DE NOUS (nom du dernier forfait à confirmer) et l'application uniforme des droits.
4. Corriger FRISSONS et « À fleur de peau » sans retirer ni réécrire les éléments validés.
5. Améliorer les invitations, le démarrage du jeu, les résultats et la calculatrice.
6. Effectuer les tests fonctionnels, mobiles, de sécurité et de non-régression avant toute mise en production.

## 6. Critères d'acceptation avant mise en production

- [ ] Les deux questionnaires FREE sont complets et accessibles gratuitement.
- [ ] Les offres et tarifs correspondent exactement au catalogue validé, y compris les deux durées annuelles.
- [ ] Parent & Enfant et Homme & Femme sont verrouillés hors de l'offre à 6,99 €.
- [ ] Les questionnaires d'introspection affichent toutes les questions validées et ne sont pas tronqués à 4 questions.
- [ ] Une invitation n'ouvre que la partie ciblée ; les autres accès payants restent verrouillés.
- [ ] La carte souvenir de la calculatrice peut être partagée par WhatsApp et e-mail.
- [ ] Un invité ne peut accéder qu'à l'expérience reçue et aux contenus gratuits auxquels il a droit.
- [ ] Aucun accès payant ne peut être obtenu en modifiant l'URL, le stockage local ou les paramètres du navigateur.
- [ ] Les 12 questionnaires ont été rapprochés de leurs sources validées ; aucun contenu approuvé n'a été supprimé.
- [ ] « À fleur de peau » et ses deux parcours sont présents avec les questions et embranchements approuvés.
- [ ] Les compteurs de progression correspondent aux questions réellement chargées.
- [ ] Le récapitulatif restitue les réponses individuelles et la comparaison attendue.
- [ ] Le partage de la calculatrice est volontaire et génère la carte souvenir prévue.
- [ ] Les liens destinés aux utilisateurs utilisent le domaine officiel.
- [ ] Le retrait des droits payants après remboursement intégral est effectif et vérifié.
- [ ] Les choix À 2 / En bande / Présentiel / À distance sont lisibles et sélectionnables sur mobile.
- [ ] Le panneau Mon profil n'a plus de fond sombre isolé avec marges blanches autour.
- [ ] Le message d'invitation WhatsApp/e-mail correspond au format court et soigné validé.
- [ ] Les tests mobiles et les tests de non-régression sont concluants.

## 7. Garde-fous techniques et de livraison

- Ne pas considérer le verrouillage visuel du front-end comme une protection des contenus payants.
- Les contenus payants doivent être servis après contrôle d'autorisation côté serveur ; les laisser intégralement embarqués dans le HTML statique ne protège pas leur confidentialité.
- Les webhooks de paiement doivent vérifier la signature, être idempotents et gérer les événements de remboursement intégral selon la règle validée.
- Toute correction doit être réalisée sur une branche de travail et proposée en revue. Ne pas fusionner la PR, modifier Supabase de production, ni déployer sans validation explicite.
- Distinguer dans le suivi : « à auditer », « corrigé sur branche », « testé en preview » et « déployé en production ».

**Règle de travail : préserver ce qui est validé, corriger ce qui dysfonctionne, vérifier avant de livrer et ne rien déployer sans accord explicite.**


## 7. Mise à jour V8 du 10 décembre 2026

### Changements de code déjà isolés dans la branche de travail
- Les libellés commerciaux FREE / PREMIUM sont remplacés dans les panneaux concernés par DÉCOUVRONS-NOUS / AU CŒUR DE NOUS.
- Les tarifs 30 jours et 12 mois sont maintenant affichés dans les panneaux d'offres.
- Parent & Enfant et Homme & Femme ont été retirés de ON SE LANCE et classés dans AU CŒUR DE NOUS.
- Couple et 10 ans ou plus ne sont plus affichés comme aperçus gratuits de quatre questions : ils relèvent de l'offre AU CŒUR DE NOUS.
- Le contournement du paywall déclenché par la simple présence du paramètre URL invite a été supprimé. La voie distante exige maintenant une validation du code personnel et le nom de l'expérience invitée.
- Les URL publiques de partage et d'invitation sont configurées sur https://entrenous972.fr/.
- Le texte WhatsApp / e-mail d'invitation a été raccourci.
- Le fond extérieur de l'écran Profil en mode clair a été harmonisé avec son panneau sombre.

### Limites non résolues avant validation
- Les prix annuels sont affichés, mais les clés Stripe annuelles ne sont pas encore prises en charge côté Edge Functions. Les ventes annuelles ne doivent pas être activées avant mise à jour et tests du backend.
- Le contrôle d'invitation côté navigateur n'est pas une barrière de sécurité suffisante à lui seul. Le serveur doit aussi restreindre les données et les actions à la partie invitée, sans exposer les autres contenus.
- Les volumes des questionnaires standards ont été vérifiés dans le code et correspondent aux quantités validées. Aucun texte manquant ne doit être inventé. « À fleur de peau » reste à restaurer à partir de sa source éditoriale validée.
- La carte souvenir partageable de la calculatrice, le récapitulatif comparatif des réponses et la remise en forme complète du panneau Profil restent à réaliser et tester.
- « À fleur de peau » doit retrouver sa trame et ses deux parcours validés, « Mon intimité » et « Notre intimité ».

### Volumes éditoriaux validés à préserver
- Couple : 20 questions.
- 10 ans ou plus : 20 questions.
- Parent & Enfant : 34 questions.
- Homme & Femme : 10 questions.
- Je te connais : 16 questions.
- Nos liens de fraternité : 32 questions.
- Piment : 20 questions.
- Libertin : 20 questions, distinct de Piment.
- FREE : Notre premier lien et Se découvrir.


### Vérification technique des banques de questions (10 décembre 2026)
Le tableau `Q` de `index.html` a été parcouru et les tableaux ont été comptés directement :
- Notre premier lien : 20
- Se découvrir : 20
- Couple : 20
- 10 ans ou plus : 20
- Parent & Enfant : 34
- Homme & Femme : 10
- Je te connais… tu aurais répondu ça ! : 16
- Nos liens de fraternité : 32
- Piment : 20
- Libertin : 20

La correction d'accès a supprimé l'aperçu FREE de Couple et 10 ans ou plus. Les questionnaires premium sont maintenant classés intégralement dans AU CŒUR DE NOUS. Vérifier en test réel que la progression affiche `cur.qs.length` et que toutes les questions sont jouables après achat.
