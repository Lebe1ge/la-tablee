# Spec · La Tablée : commander à plusieurs, payer chacun sa part

> Hands-on #3 (Noé, Day 13, spec-driven development). Prototype de test utilisateur, pas une feature
> de production : les invités sont simulés, aucun vrai paiement, aucun backend.

## 1. Problème

Le soir, à 4 en coloc ou au bureau, une seule personne commande pour tout le monde sur Deliveroo.
Elle fait la collecte des choix sur WhatsApp (« tu veux quoi ? »), se trompe ou oublie un plat, avance
l'argent, puis court après les remboursements (Lydia, « je te dois combien déjà ? »).

- Friction avant la commande : 10 à 15 minutes de messages pour réunir les choix.
- Friction après : l'organisateur porte le risque d'impayé et le calcul (taxe, plats partagés, arrondis).
- Hypothèse business : une commande de groupe a un panier moyen 3 à 4 fois plus élevé ; si on retire la
  corvée de l'organisateur, il commande plus souvent pour le groupe.

## 2. Objectif du prototype (ce qu'on veut apprendre en test)

1. Les utilisateurs comprennent-ils en moins de 10 s qui a pris quoi et combien chacun doit ?
2. Le partage d'un plat entre plusieurs personnes est-il découvrable sans aide ?
3. Préfèrent-ils « chacun paie sa part » ou « l'organisateur paie tout et on règle après » ?

## 3. Personas

- **Organisateur (host)** : lance la Tablée, invite, verrouille la commande, choisit le mode de paiement.
  Veut aller vite et ne pas avancer l'argent.
- **Invité (guest)** : rejoint par un lien, ajoute ses plats, voit sa part, paie sa part.
  Veut zéro inscription et voir son montant exact.

## 4. Parcours (happy path)

1. Sur le menu, l'organisateur clique **« Start a Tablée »** dans le header.
2. Une modale lui demande son prénom, puis affiche un lien de partage et un QR code, et un bouton
   **« Simulate friends »** (pour le test : des invités fictifs rejoignent).
3. Les invités rejoignent un par un (toast « Léa joined the table »), avec un avatar coloré. Une pastille
   « Léa is choosing… » s'affiche pendant qu'ils choisissent, puis leurs plats arrivent dans le panier.
4. Une barre **« Ordering as »** sous le header permet de choisir pour qui on ajoute (utile en test sur un
   seul appareil). Par défaut : l'organisateur.
5. Le panier se regroupe par personne : une section par convive avec son avatar, ses plats et son
   sous-total.
6. Sur une ligne, l'avatar du propriétaire est cliquable : on peut **réassigner** le plat à quelqu'un
   d'autre ou le **partager** entre plusieurs personnes (sélection multiple). Un plat partagé s'affiche
   avec les avatars empilés et « split 3 ways ».
7. L'organisateur clique **« Lock the table & pay »** : plus personne ne peut ajouter.
8. Écran **Split** : choix entre **« Each pays their share »** (défaut) et **« Split evenly »**. Une carte
   par personne : plats, part de taxe, total.
9. Paiement :
   - mode « Each pays their share » : l'organisateur paie sa part par carte (formulaire existant), puis
     les parts des invités passent une à une de « Waiting » à « Paid ✓ » (simulé, ~1 s d'écart) ;
   - quand tout le monde a payé, la commande part.
10. Écran de succès : numéro de commande, total payé, et le reçu par personne. Confettis.

## 5. User stories et critères d'acceptation

**US1 · Lancer une Tablée** — En tant qu'organisateur, je lance une commande de groupe pour inviter mes amis.
- [ ] Bouton « Start a Tablée » visible dans le header, à côté du panier.
- [ ] Prénom obligatoire (1 à 20 caractères, espaces retirés) ; le bouton reste désactivé sinon.
- [ ] La modale affiche un lien (fictif, `roofood.app/t/XXXXXX`), un bouton « Copy link » (copie réelle dans
      le presse-papier, retour « Copied! ») et un QR code dessiné.
- [ ] Une fois lancée, une bannière de Tablée s'affiche sous le header avec les avatars des convives.
- [ ] Si le panier contenait déjà des plats, ils sont attribués à l'organisateur.

**US2 · Rejoindre et commander** — En tant qu'invité, j'ajoute mes plats à la commande commune.
- [ ] « Simulate friends » fait rejoindre 3 invités (Léa, Sam, Inès) sur ~8 s, chacun ajoute 1 à 3 plats.
- [ ] Chaque convive a une couleur et une initiale distinctes ; deux prénoms identiques sont suffixés (« Sam 2 »).
- [ ] La barre « Ordering as » permet d'ajouter un plat au nom de n'importe quel convive.
- [ ] Le même plat ajouté deux fois par la même personne augmente la quantité (règle existante) ; ajouté par
      deux personnes différentes, il fait deux lignes distinctes.
- [ ] 8 convives maximum (organisateur compris) ; au-delà, le bouton d'invitation est désactivé avec
      « Table is full (8) ».

**US3 · Voir qui a pris quoi** — En tant que convive, je vois le panier regroupé par personne.
- [ ] Une section par convive, avec avatar, prénom, plats et sous-total.
- [ ] Un convive sans plat apparaît avec « Still choosing… ».
- [ ] Le badge du panier compte tous les plats (quantités comprises).

**US4 · Réassigner ou partager un plat** — En tant que convive, j'attribue un plat à une ou plusieurs personnes.
- [ ] Clic sur l'avatar d'une ligne : un menu liste les convives avec des cases à cocher.
- [ ] 1 case cochée = réassignation ; plusieurs = partage à parts égales.
- [ ] Impossible de tout décocher (au moins un propriétaire).
- [ ] Un plat partagé apparaît dans la section de chaque convive concerné avec sa part (ex. « ½ · €3.25 »).

**US5 · Répartir l'addition** — En tant qu'organisateur, je vois combien chacun doit, au centime près.
- [ ] Mode « Each pays their share » : part = plats propres + parts des plats partagés + taxe au prorata.
- [ ] Mode « Split evenly » : total divisé par le nombre de convives **qui ont au moins un plat**.
- [ ] **La somme des parts est toujours exactement égale au total** (calcul en centimes, voir § 7).
- [ ] Quand un arrondi a été ajusté, une note discrète l'indique : « +€0.01 on Léa's share for rounding ».

**US6 · Payer chacun sa part** — En tant que convive, je paie ma part sans avancer l'argent des autres.
- [ ] Avant le verrouillage, ajouter et retirer reste possible ; après, les boutons « Add to cart » affichent
      « Table locked » et sont désactivés.
- [ ] Paiement de l'organisateur avec le formulaire de carte existant, au montant de **sa** part.
- [ ] Statut par convive : Waiting → Paid ✓ (simulé) ; barre de progression « 3 / 4 paid ».
- [ ] La commande n'est passée qu'une fois toutes les parts payées.
- [ ] Mode alternatif « Host pays all » : un seul paiement du total, puis le récapitulatif « Who owes you » par personne.

**US7 · Quitter / annuler**
- [ ] Retirer un invité : ses plats reviennent à l'organisateur (avec un toast « Sam's dishes moved to you »).
- [ ] « Leave Tablée » remet l'app en mode solo, le panier conservé et attribué à l'organisateur.

**US8 · Savoir quand tout le monde est prêt** — En tant qu'organisateur, je vois qui a fini sa commande pour savoir quand passer au paiement. *(ajoutée le 02/12 après revue du prototype)*
- [ ] Chaque convive peut dire « I'm done » (bouton dans le bandeau, pour la personne sélectionnée) ; « Edit order » annule.
- [ ] Un convive prêt a une coche verte sur son avatar dans le bandeau et « Ready ✓ » dans sa section du panier.
- [ ] Le bandeau affiche « 2/4 ready », puis « Everyone's ready! » avec un bouton vert **Lock & pay** qui pulse.
- [ ] Ajouter un plat pour une personne prête la repasse en « pas prête ».
- [ ] Toasts : « Léa is ready », puis « Everyone's ready, you can lock the table ».
- [ ] L'organisateur peut verrouiller avant que tout le monde soit prêt ; le panier l'avertit alors (« Sam, Inès not ready yet »).
- [ ] Les invités simulés passent prêts ~1 s après leur dernier plat.

**US9 · Découvrir la feature (onboarding)** — En tant qu'utilisateur qui ne connaît pas la Tablée, je la découvre et je comprends en 15 s comment elle marche.
- [ ] Badge **NEW** sur le bouton « Start a Tablée » tant que l'onboarding n'a pas été vu.
- [ ] Bulle d'annonce sous le bouton à la première visite : « New: order with friends », boutons **Try it** et **Later** ; fermée pour de bon après un clic.
- [ ] Au premier lancement, un carrousel de 3 écrans animés avant le prénom : *Invite your table*, *Everyone picks their own*, *Everyone pays their share* ; points de navigation, flèches du clavier, **Skip**.
- [ ] Vu une fois par appareil (localStorage) ; « ▶ How it works » le rejoue.

**US10 · Partager l'invitation** — En tant qu'organisateur, j'envoie le lien là où mes amis sont déjà.
- [ ] Boutons **WhatsApp**, **SMS**, **Email** avec un message prérempli (« Alex invites you to a Tablée… » + lien).
- [ ] **More** ouvre la feuille de partage native du téléphone quand elle existe.
- [ ] **QR code** télécharge le QR en SVG (pour l'afficher sur un écran ou l'imprimer).
- [ ] Chaque partage est tracé avec son canal.

## 6. Règles de gestion

- Taxe : le taux existant de l'app (`TAX_RATE`), appliquée au prorata du sous-total de chacun.
- Un plat partagé entre N personnes : son prix × quantité est divisé en N parts égales en centimes.
- Les montants s'affichent en euros avec 2 décimales, comme dans le reste de l'app.
- Hors Tablée, le parcours existant (panier solo, paiement, succès) ne change pas.

## 7. Arrondi : la règle du dernier centime

Tous les calculs se font en **centimes entiers**. Pour répartir un montant M entre des poids :
1. on calcule la part exacte de chacun, on arrondit à l'inférieur ;
2. on distribue les centimes restants un par un aux parts dont la décimale perdue est la plus grande
   (méthode du plus fort reste), à égalité dans l'ordre d'arrivée à la table.

Exemple : un tiramisu à €7.00 partagé en 3 → 234 + 233 + 233 = 700 centimes.
Exemple : total €47.70 en « Split evenly » à 4 → 1193 + 1193 + 1192 + 1192 = 4770.

## 8. Edge cases

| Cas | Comportement attendu |
|---|---|
| Organisateur seul dans la Tablée | Fonctionne, une seule part = total |
| Convive sans plat | Part de 0 ; exclu de « Split evenly » |
| Plat partagé à 3, prix non divisible | Plus fort reste, somme exacte |
| Quantité 2 d'un plat partagé à 3 | On partage prix × quantité |
| Invité retiré avec des plats | Plats réattribués à l'organisateur |
| Prénom en double | Suffixe « 2 » |
| Prénom vide ou que des espaces | Refusé |
| 9e convive | Refusé, « Table is full (8) » |
| Verrouillage pendant qu'un invité simulé choisit | Son ajout en attente est annulé, toast « Léa was too late » |
| Fermer la modale de paiement en cours de paiement des invités | Impossible pendant « processing », comme aujourd'hui |
| Panier vide au verrouillage | Bouton désactivé |

## 9. Tracking (2 métriques principales)

- **Panier moyen des commandes Tablée vs solo** (impact business).
- **Taux de complétion d'une Tablée** = Tablées payées / Tablées lancées (funnel).

Événements : `tablee_onboarding_done`, `tablee_started`, `tablee_link_shared {channel}`, `tablee_guest_joined`, `tablee_person_ready`, `tablee_item_assigned {shared: bool, ways}`,
`tablee_locked`, `tablee_split_mode_selected {mode}`, `tablee_share_paid`, `tablee_completed {guests, total}`.
Dans le prototype : `console.info` seulement.

## 10. Design

- Reprendre les patterns existants : header, panier latéral, modale en étapes, boutons
  `modal-btn-primary` / `modal-btn-secondary`, teal Deliveroo `#00ccbc`.
- Avatars ronds 28 px, initiale blanche sur couleur pleine, palette de 8 couleurs distinctes.
- Animations sobres : arrivée d'un invité (scale + fade), ligne de panier qui glisse, confettis au succès.
- Accessible : boutons au clavier, `aria-label` sur les avatars (« Assigned to Léa »), contrastes suffisants.

## 11. Releases

- **R1 (ce prototype, pour le test utilisateur)** : US1 à US10, invités simulés.
- **R2** : vrais invités en temps réel (lien ouvert sur un autre téléphone), paiement réel par part,
  relance des retardataires.
- **R3** : Tablées récurrentes (« le déj du jeudi »), budgets par personne, plats favoris du groupe.

## 12. Hors périmètre

Backend, temps réel réel, comptes utilisateurs, vrai paiement, frais de livraison et pourboire.
