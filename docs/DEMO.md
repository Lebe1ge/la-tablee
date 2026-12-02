# Démo · La Tablée en 2 minutes

## Le pitch (à dire, ~2 min)

**0:00 · Le problème (20 s)**
« Vendredi soir, 4 en coloc. Une personne commande pour tout le monde : 15 minutes de WhatsApp pour
réunir les choix, elle avance 80 €, puis elle court après les Lydia. Résultat : on commande moins
souvent à plusieurs, alors que c'est le panier qui rapporte le plus. »

**0:20 · La solution (10 s)**
« La Tablée : on commande ensemble, chacun choisit ses plats, et chacun paie exactement sa part. »

**0:30 · Démo live (70 s)**
1. *Start a Tablée* → prénom → QR code et lien. « Pas d'app, pas de compte pour les invités. »
2. *Simulate friends* → Léa, Sam et Inès rejoignent, on les voit choisir (les trois petits points).
3. Panier → regroupé par personne. « Qui a pris quoi, lisible en un coup d'œil. »
4. Le tiramisu : clic sur l'avatar → je coche Sam et Inès → **€2.34 / €2.33 / €2.33**.
   « Le dernier centime est géré : la somme tombe toujours juste. »
5. *Lock the table & pay* → 3 façons de payer : chacun sa part, à parts égales, ou j'avance tout.
6. Je paie **ma** part → les autres passent en « Paid ✓ » → la commande part → confettis.

**1:40 · Ce qu'on veut apprendre en test (20 s)**
« Trois questions pour le test utilisateur : comprend-on en 10 s qui doit quoi ? Le partage d'un plat
est-il découvrable sans aide ? Et préfère-t-on payer chacun sa part ou que l'organisateur avance ?
Métriques : panier moyen Tablée vs solo, et taux de Tablées payées. »

## Si on me challenge

- **« Pourquoi ces choix de l'IA ? »** La spec ([SPEC-la-tablee.md](SPEC-la-tablee.md)) fixe les règles
  (calcul en centimes, plus fort reste, taxe au prorata) ; l'IA les a implémentées, 19 tests les vérifient,
  dont un sur 200 paniers aléatoires où la somme des parts doit égaler le total.
- **« Et si un invité part ? »** Ses plats reviennent à l'organisateur, avec un message.
- **« Et si quelqu'un ajoute après le verrouillage ? »** Bloqué, et un invité en train de choisir reçoit
  « was too late ».
- **Hors périmètre (R2)** : vrais invités en temps réel, vrai paiement par part, relance des retardataires.

## Captures

| | |
|---|---|
| ![Invite](screens/1-invite.jpg) | ![Friends joining](screens/2-friends-joining.jpg) |
| ![Table cart](screens/3-table-cart.jpg) | ![Share picker](screens/4-share-picker.jpg) |
| ![Shared dish](screens/5-shared-dish.jpg) | ![Split own](screens/6-split-own.jpg) |
| ![Split evenly](screens/7-split-evenly.png) | ![Collect](screens/8-collect.jpg) |
| ![Paid](screens/9-paid.jpg) | |
