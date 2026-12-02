# Démo · La Tablée en 2 minutes

## Le pitch (à dire, ~2 min)

**0:00 · Le problème (20 s)**
« Vendredi soir, 4 en coloc. Une personne commande pour tout le monde : 15 minutes de WhatsApp pour
réunir les choix, elle avance 80 €, puis elle court après les Lydia. Résultat : on commande moins
souvent à plusieurs, alors que c'est le panier qui rapporte le plus. »

**0:20 · La solution (10 s)**
« La Tablée : on commande ensemble, chacun choisit ses plats, et chacun paie exactement sa part. »

**0:30 · Démo live (70 s)**
1. La bulle **NEW** → *Try it* → 3 écrans d'onboarding animés (inviter, choisir, payer sa part).
2. Prénom → QR code, lien et boutons WhatsApp / SMS / Email. « Pas d'app, pas de compte pour les invités. »
3. *Simulate friends* → Léa, Sam et Inès rejoignent, on les voit choisir (les trois petits points),
   puis chacun passe en ✓ : « 3/4 ready ». Je clique *I'm done* → **Everyone's ready!**, le bouton vert
   *Lock & pay* pulse.
4. Panier → regroupé par personne, avec « Ready ✓ ». « Qui a pris quoi, lisible en un coup d'œil. »
5. Le tiramisu : clic sur l'avatar → je coche Sam et Inès → **€2.34 / €2.33 / €2.33**.
   « Le dernier centime est géré : la somme tombe toujours juste. »
6. *Lock & pay* → 3 façons de payer : chacun sa part, à parts égales, ou j'avance tout.
7. Je paie **ma** part → les autres passent en « Paid ✓ » → la commande part → confettis.

**1:40 · Ce qu'on veut apprendre en test (20 s)**
« Trois questions pour le test utilisateur : comprend-on en 10 s qui doit quoi ? Le partage d'un plat
est-il découvrable sans aide ? Et préfère-t-on payer chacun sa part ou que l'organisateur avance ?
Métriques : panier moyen Tablée vs solo, et taux de Tablées payées. »

**Avant la démo** : ouvrir l'app dans une fenêtre de navigation privée (ou vider le localStorage)
pour que la bulle NEW et l'onboarding s'affichent.

## Si on me challenge

- **« Pourquoi ces choix de l'IA ? »** La spec ([SPEC-la-tablee.md](SPEC-la-tablee.md)) fixe les règles
  (calcul en centimes, plus fort reste, taxe au prorata) ; l'IA les a implémentées, 22 tests les vérifient,
  dont un sur 200 paniers aléatoires où la somme des parts doit égaler le total.
- **« Et si un invité part ? »** Ses plats reviennent à l'organisateur, avec un message.
- **« Et si quelqu'un ajoute après le verrouillage ? »** Bloqué, et un invité en train de choisir reçoit
  « was too late ».
- **Hors périmètre (R2)** : vrais invités en temps réel, vrai paiement par part, relance des retardataires.

## Captures

| | |
|---|---|
| ![Coachmark](screens/0-coachmark.jpg) | ![Onboarding](screens/0b-onboarding.png) |
| ![Share buttons](screens/1b-share-buttons.png) | ![Ready in progress](screens/2b-ready-in-progress.jpg) |
| ![Everyone ready](screens/2c-everyone-ready.jpg) | ![Cart with ready status](screens/3b-cart-ready.png) |
| ![Invite](screens/1-invite.jpg) | ![Friends joining](screens/2-friends-joining.jpg) |
| ![Table cart](screens/3-table-cart.jpg) | ![Share picker](screens/4-share-picker.jpg) |
| ![Shared dish](screens/5-shared-dish.jpg) | ![Split own](screens/6-split-own.jpg) |
| ![Split evenly](screens/7-split-evenly.png) | ![Collect](screens/8-collect.jpg) |
| ![Paid](screens/9-paid.jpg) | |
