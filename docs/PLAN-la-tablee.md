# Plan · La Tablée (à valider avant le build)

Source : [SPEC-la-tablee.md](SPEC-la-tablee.md). Base : `spyrosap/restaurant-demo` main (#199 inclus)
+ mes correctifs #197, #198, #200 (filtre, suppression, taxe), pour une démo sans bug connu.

## 1. Logique pure, testée d'abord (`src/utils/tablee.js` + `tablee.test.js`)

- `allocateCents(totalCents, weights)` : plus fort reste, somme exacte (spec § 7).
- `addTableeItem(cart, dish, ownerId)` : une ligne par (plat, propriétaires) ; même personne = quantité +1.
- `setOwners(cart, lineKey, ownerIds)` : réassigner / partager, jamais 0 propriétaire.
- `removePerson(cart, personId, hostId)` : plats rendus à l'organisateur.
- `uniqueName(name, people)` : « Sam 2 » ; `validName` (1 à 20 caractères).
- `computeShares(cart, people, taxRate, mode)` → par personne : lignes, sous-total, taxe, total (centimes),
  + note d'arrondi. Modes `own` et `even` (convives sans plat exclus).
- Tests : tous les edge cases chiffrés de la spec (7.00 / 3, 47.70 / 4, quantité 2 partagée à 3, convive
  vide, invité retiré, somme des parts = total sur 200 paniers aléatoires).

## 2. État (dans `App.jsx`)

`tablee = { code, people: [{id, name, color, isHost}], actingAs, locked, pending }` ; le panier garde
sa forme actuelle + `owners: [personId]` en mode Tablée. Hors Tablée : rien ne change.

## 3. Composants

| Composant | Rôle |
|---|---|
| `Avatar` | rond coloré, initiale, `aria-label` |
| `TableeStartModal` | prénom → lien, Copy link, QR code SVG (motif déterministe tiré du code) |
| `TableeBar` | bandeau sous le header : avatars, « Ordering as », Simulate friends, Lock, Leave |
| `OwnerPicker` | popover de cases à cocher sur l'avatar d'une ligne |
| `Cart` (mode groupe) | sections par convive, « Still choosing… », parts de plats partagés |
| `TableePayModal` | Split (Each pays / Split evenly / Host pays all) → carte de l'organisateur → collecte des parts (Waiting → Paid ✓, barre « 3 / 4 paid ») → succès avec reçu par personne + confettis |
| `CardForm` | formulaire carte extrait de `PaymentModal` pour être réutilisé, sans changer le parcours solo |
| `Toasts` | « Léa joined the table », « Léa was too late »… |

Simulation : un script de timers (Léa, Sam, Inès rejoignent sur ~8 s, « is choosing… », ajoutent 1 à 3
plats) ; annulé proprement au verrouillage ou au départ.

## 4. Style

Classes dans `App.css`, mêmes rayons, ombres et teal `#00ccbc` ; animations CSS (pas de dépendance).

## 5. Vérification

- `npm test` (node --test), `eslint`, `vite build`.
- Parcours complet dans le navigateur, captures : bandeau Tablée, panier groupé, partage d'un plat,
  écran Split, collecte des paiements, succès.
- Parcours solo inchangé (non-régression).

## 6. Livraison

Commits sur `main` de **mon** dépôt `Lebe1ge/la-tablee` (créé à partir de restaurant-demo, consigne
étape #2), pas de PR vers spyrosap. Pitch de démo de 2 minutes dans `docs/DEMO.md`.
