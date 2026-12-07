# Espace admin : mise en route (une seule fois)

1. **Base de données.** Supabase → SQL Editor → New query → colle le contenu de
   `supabase/migrations/0007_matches_admin.sql` → Run.
2. **Te mettre admin.** Dans une nouvelle requête (remplace par l'e-mail de ton compte sur le site) :
   ```sql
   insert into public.staff (user_id, role)
   select id, 'admin' from auth.users where lower(email) = lower('ton@email.com')
   on conflict (user_id) do update set role = 'admin';
   ```
3. **Ouvrir l'espace admin.** Connecte-toi sur le site → Mon compte → « Espace admin »
   (ou va sur https://www.ajitl3ab.com/admin).
4. **Importer le Google Sheet.** En bas de la page Matchs : « Importer le Google Sheet ».
   Tous les matchs et résultats sont copiés, avec les mêmes identifiants
   (réservations, votes et stats restent liés). À faire une seule fois.
5. **Basculer le site sur la base.** Vercel → Project → Settings → Environment Variables :
   `MATCHES_SOURCE` = `supabase` (Production) → Redeploy.
   À partir de là, les matchs se gèrent dans /admin ; le Google Sheet « Matchs » n'est plus lu.
6. **Terrains.** Onglet Terrains : complète l'adresse et le lien Google Maps de chaque terrain
   (le bouton « Itinéraire » du site l'utilisera).
7. **Capitaines (optionnel).** Onglet Équipe : ajoute l'e-mail de compte d'un capitaine.
   Il ne voit que ses matchs : liste des joueurs avec numéros, présence, buts, score.

Retour arrière : supprimer la variable `MATCHES_SOURCE` dans Vercel → Redeploy → le site relit le Google Sheet.

## Portefeuille (Phase 1)

- **Recharger un joueur** : /admin → Joueurs → cherche le nom ou le téléphone → clique sur le joueur →
  Montant + Moyen (cash, virement, WhatsApp) → Enregistrer. Le solde est crédité tout de suite.
- **Corriger une erreur** : même formulaire, Type « Correction (−) ».
- **Joueur de confiance** : sur la fiche du joueur, « Marquer de confiance ». Il peut réserver même sans solde
  (son solde devient négatif = ce qu'il te doit). En haut de la liste : le total à encaisser.
- **Annulations** (automatique) : jusqu'à 24 h avant le match, le joueur récupère 100 % sur son portefeuille ;
  après, 50 %. Si tu annules un match (bouton « Annuler le match »), tout le monde est remboursé à 100 %.
- **Liste d'attente** (automatique) : quand une place se libère, le premier joueur en attente qui a assez de solde
  (ou qui est de confiance) est inscrit et débité.
- **Règlement** : texte dans `lib/rules.ts`, page /regles. Accepté une fois avant la première réservation.
- Les joueurs sans compte peuvent toujours réserver par WhatsApp : ajoute-les dans « Places prises hors site ».

## Publication programmée (Phase 2)

- Dans le formulaire du match : « Publier le » + « Publier à ». Vide = visible tout de suite.
- Avant cette date, le match est caché sur le site et ne peut pas être réservé ; /jouer affiche
  « Nouveaux matchs publiés dans … » avec un compte à rebours, et la liste se met à jour toute seule à l'heure dite.
- Astuce : crée tous les matchs de la semaine avec la même date de publication (ex. samedi 23:59),
  comme ça tout le monde a la même chance de réserver.
- Catégorie (Mixte / Hommes / Femmes / Enfants) : un filtre apparaît sur /jouer dès qu'il y a plusieurs catégories.

## Direct, avis et photos (Phase 3)

- **Direct du match** : sur la fiche d'un match, le bouton « ⚽ Direct » s'affiche de 30 min avant le coup d'envoi à 3 jours après (admin et capitaine du match). Sur le téléphone :
  1. range chaque joueur en Équipe 1 ou 2 ;
  2. pendant le match, « But Équipe 1/2 » → buteur → passeur (ou « Pas de passe décisive ») ; « Joueur invité / hors site » pour un pote ou un joueur inscrit par WhatsApp ;
  3. cartons jaunes / rouges ; « Annuler » sur une ligne pour corriger.
  Le score, les buts et les passes de chaque joueur se calculent tout seuls. Un score tapé à la main reste valable tant qu'aucun but n'est saisi dans le direct.
- **Page publique du match** (`/match/…`, lien « Détails du match » sous chaque résultat) : score, buteurs, passeurs, cartons, joueurs élus, présents. Non indexée par Google.
- **Avis des joueurs** : les joueurs marqués présents notent l'organisation, l'arbitrage, l'intensité et le niveau depuis leur compte, de 1 h à 49 h après le match. Les moyennes et commentaires (sans nom) s'affichent sur la fiche du match.
- **Photos et vidéos** : sur la fiche du match, « Ajouter photos / vidéos » (JPG, PNG, WebP, HEIC, MP4, MOV, WebM ; 50 Mo max par fichier). Seuls le staff et les joueurs marqués **présents** peuvent les voir ; les autres voient seulement « N photos privées ». Pense à décocher « Présent » pour un absent avant d'ajouter les photos.

## Points, niveaux, profils (Phase 4)

- **Points** (calculés tout seuls à partir des matchs, aucun réglage) : match joué +10, victoire +5, nul +2, but +3, passe +2, élu du match +5, chaque 4ᵉ semaine d'affilée +10, avis donné +1, carton jaune −3, rouge −10, annulation à moins de 24 h −5. Victoires et cartons comptent seulement quand ils sont saisis dans le « Direct ».
  Pour changer un barème : la fonction `points_rule` (base de données) **et** le texte dans `lib/points.ts`.
- **Niveau** (1 à 10) = points de tous les temps. **Palier du mois** = points du mois : Bronze 20, Argent 60, Or 120, Diamant 200 (remis à zéro le 1er).
- **Classement des points** et **recherche de joueur** en haut de /classement.
- **Profil joueur** `/joueur/…` : prénom + initiale, poste, niveau, stats, badges, derniers matchs. Jamais téléphone, e-mail ou date de naissance. Chaque joueur peut le cacher dans son compte (« Profil public ») : plus de page ni de recherche, son nom reste dans le classement sans lien. Pages non indexées par Google.
- Une erreur de présence, de but ou de carton corrigée dans l'admin corrige aussi les points.

## Tirage des équipes

Sur la fiche d'un match (admin ou capitaine du match), « Tirage des équipes » :
1. coche les joueurs inscrits en ligne présents (les potes « +1 » sont ajoutés tout seuls) et ajoute les autres noms, un par ligne ;
2. choisis 2, 3 ou 4 équipes, puis « Tirer au sort » : équipes de même taille (à un joueur près), gardiens répartis en premier, noms d'équipes au hasard (modifiables) et numéros de maillot de 1 à 99, tous différents ;
3. « Enregistrer le tirage » le garde sur le match. Avec 2 équipes, il remplit aussi le Direct : noms d'équipes et équipe de chaque joueur inscrit, avec son numéro ;
4. « Envoyer sur WhatsApp » ou « Copier » pour partager la compo dans le groupe.

## Photos du site et erreurs

- **Photos** (/admin/photos) : ajoute de vraies photos de vos matchs. Les 8 plus récentes s'affichent sur l'accueil (« Ça se passe comme ça ») ; sans photo, la section est cachée. Elles sont réduites automatiquement avant l'envoi. Demande l'accord des personnes qu'on reconnaît.
- **Erreurs** (/admin/erreurs) : les erreurs vues par les visiteurs (navigateur) et par le serveur (réservations, enregistrement du profil), regroupées par message, gardées 90 jours. Si une erreur revient, envoie une capture de la page pour la faire corriger, puis « Tout effacer » une fois réglée.

## Photos de profil des joueurs

- Chaque joueur ajoute une photo de profil en créant son compte (obligatoire). Elle est recadrée en carré et réduite sur son téléphone. Sans photo, il ne peut pas réserver (comme pour la date de naissance et le niveau).
- Elle s'affiche sur son profil joueur, au classement, dans la recherche et sur les pages de match, seulement si son profil est public.
- Photo inappropriée : /admin → Joueurs → ouvre le joueur → « Retirer la photo ». Il devra en remettre une avant sa prochaine réservation.

## Gamification : cartes, récap, défis, notifications

- **Carte du match** : chaque joueur présent a sa carte story (score, buts, passes, points gagnés, photo) : bouton « Ma carte du match » sur la page du match et dans le récap. La carte du **résultat** (score, buteurs, homme du match) se partage depuis la page du match : publie-la sur Instagram après chaque match.
- **Récap** : à la première visite après un match (score saisi), le joueur voit ses points gagnés, sa barre de niveau qui monte, ses nouveaux badges et sa place au classement.
- **Défis du mois** : 3 défis qui changent chaque mois tout seuls (jouer, marquer/passer, gagner/donner son avis), +10 à +30 points chacun, visibles dans le compte. Pour changer les défis : fonction `month_challenges` (base de données).
- **Notifications** : le joueur les active dans son compte (sur iPhone, après « Sur l'écran d'accueil »). Envoyées automatiquement toutes les 10 minutes si besoin : nouveaux matchs publiés, carte du match prête (score saisi), vote ouvert, et le jeudi soir « ta série est en jeu ». Jamais deux fois la même. Service : Edge Function Supabase `push-dispatch` + tâche planifiée `push-dispatch` (pg_cron).
- Tout repose sur le **Direct** et le **score** saisis : sans eux, pas de carte ni de notification « carte prête ».

## Pack Régulier (4 matchs + 4 trainings, 325 MAD)

- **Vendre un pack** : le joueur paie (cash / virement), puis **/admin → Joueurs** → le joueur → **Activer un pack**. Rien n'est ajouté au portefeuille : les tickets ne servent qu'aux matchs 5v5 / 7v7 et au training.
- **Validité** : 30 jours à partir du jour d'activation (affiché « valable jusqu'au … »).
- **Utilisation** : automatique. En réservant un match 5v5 ou 7v7, la place du joueur utilise un ticket (le +1 et les chaussures restent payés par le portefeuille). « Je viens » sur une séance de training utilise un ticket training. Les matchs 9v9 se paient normalement.
- **Annulation** : jusqu'à 24 h avant → ticket rendu. Après → ticket perdu. Match annulé par l'admin → ticket rendu.
- **Erreur d'activation** : bouton « Annuler (erreur) » sur la fiche du joueur, ou « Annuler » dans **/admin → Packs**.
- **Suivi des ventes** : **/admin → Packs** (packs en cours, total encaissé par mois, tickets utilisés par joueur).
- **Notification** : 5 jours avant la fin, les joueurs qui ont activé les notifications reçoivent « ⏳ Ton pack expire dans … » s'il leur reste des tickets.
- **Changer le prix ou le contenu** : à modifier à deux endroits, `public.pack_offer()` (base de données) et `lib/packs.ts` (texte du site).

## Stats (réservations)

`/admin/stats` montre combien de visiteurs ouvrent la page Jouer, ouvrent une réservation, puis réservent (en ligne ou via WhatsApp), sur 7 et 30 jours et semaine par semaine, plus les vues et inscriptions du training. Compteur anonyme (identifiant aléatoire dans le navigateur, pas de compte ni d'adresse IP), une fois par visiteur et par étape toutes les 30 min ; les visites de l'équipe ne comptent pas. Table `funnel_events` (migration 0023), gardée 400 jours.

## Photo d'accueil

La photo la plus récente ajoutée dans `/admin/photos` s'affiche en grand en haut de la page d'accueil, avec le prochain match par-dessus. Les autres photos restent dans la bande « Ça se passe comme ça ». Sans photo, un terrain dessiné prend la place. Choisis une photo verticale ou carrée, bien nette, avec des joueurs en action.
