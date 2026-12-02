// La Tablée: group ordering and bill splitting (see docs/SPEC-la-tablee.md).
// All money maths is done in integer cents so that shares always add up to the total.

export const MAX_PEOPLE = 8;
export const MAX_NAME_LENGTH = 20;

export const AVATAR_COLORS = [
  "#00a396", "#e8553e", "#7b5cd6", "#e2a400",
  "#2d7be5", "#d6457f", "#3c9a4b", "#8a6a4f",
];

export const toCents = (euros) => Math.round(euros * 100);
export const formatCents = (cents) => `€${(cents / 100).toFixed(2)}`;

export function cleanName(name) {
  return (name ?? "").trim().replace(/\s+/g, " ");
}

export function isValidName(name) {
  const clean = cleanName(name);
  return clean.length >= 1 && clean.length <= MAX_NAME_LENGTH;
}

// "Sam" -> "Sam 2" when a Sam is already at the table.
export function uniqueName(name, people) {
  const base = cleanName(name);
  const taken = new Set(people.map((p) => p.name.toLowerCase()));
  if (!taken.has(base.toLowerCase())) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`.toLowerCase())) n += 1;
  return `${base} ${n}`;
}

export function createPerson(name, people, { isHost = false, id: fixedId } = {}) {
  const usedColors = new Set(people.map((p) => p.color));
  const color = AVATAR_COLORS.find((c) => !usedColors.has(c)) ?? AVATAR_COLORS[people.length % AVATAR_COLORS.length];
  const id = fixedId ?? `p${people.length + 1}-${Math.random().toString(36).slice(2, 7)}`;
  return { id, name: uniqueName(name, people), color, isHost };
}

export function addPerson(people, name, id) {
  if (people.length >= MAX_PEOPLE || !isValidName(name)) return people;
  if (id && people.some((p) => p.id === id)) return people;
  return [...people, createPerson(name, people, { id })];
}

export function generateTableCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) code += alphabet[Math.floor(Math.random() * alphabet.length)];
  return code;
}

// ---- Cart lines -----------------------------------------------------------
// A Tablée line is a dish owned by one or more people. Same dish + same owners = one line.

export function lineKey(dishId, owners) {
  return `${dishId}:${[...owners].sort().join(",")}`;
}

export function withOwners(line, owners) {
  return { ...line, owners: [...owners], key: lineKey(line.id, owners) };
}

export function addTableeItem(cart, dish, ownerId) {
  const key = lineKey(dish.id, [ownerId]);
  const existing = cart.find((line) => line.key === key);
  if (existing) {
    return cart.map((line) => (line.key === key ? { ...line, quantity: line.quantity + 1 } : line));
  }
  return [...cart, withOwners({ ...dish, quantity: 1 }, [ownerId])];
}

export function removeTableeLine(cart, key) {
  return cart.filter((line) => line.key !== key);
}

// Merge lines that ended up with the same key (e.g. after a reassignment).
function mergeLines(cart) {
  const merged = [];
  for (const line of cart) {
    const twin = merged.find((m) => m.key === line.key);
    if (twin) twin.quantity += line.quantity;
    else merged.push({ ...line });
  }
  return merged;
}

// Reassign (one owner) or share (several owners). A line always keeps at least one owner.
export function setOwners(cart, key, ownerIds) {
  const owners = [...new Set(ownerIds)];
  if (owners.length === 0) return cart;
  return mergeLines(cart.map((line) => (line.key === key ? withOwners(line, owners) : line)));
}

// Turn a solo cart into a Tablée cart: everything belongs to the host.
export function assignCartTo(cart, ownerId) {
  return mergeLines(cart.map((line) => withOwners(line, line.owners ?? [ownerId])));
}

// A guest leaves: their dishes go back to the host; shared dishes just lose that guest.
export function removePerson(cart, personId, hostId) {
  return mergeLines(
    cart.map((line) => {
      if (!line.owners.includes(personId)) return line;
      const rest = line.owners.filter((o) => o !== personId);
      return withOwners(line, rest.length > 0 ? rest : [hostId]);
    })
  );
}

export function countDishesOf(cart, personId) {
  return cart.filter((line) => line.owners.includes(personId)).reduce((n, l) => n + l.quantity, 0);
}

// ---- Money ----------------------------------------------------------------

// Split `totalCents` proportionally to `weights` with the largest remainder method.
// Ties go to the earliest index (first to join the table). Sum is always exactly totalCents.
export function allocateCents(totalCents, weights) {
  const n = weights.length;
  if (n === 0) return [];
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const safeWeights = weightSum > 0 ? weights : weights.map(() => 1);
  const sum = weightSum > 0 ? weightSum : n;
  const exact = safeWeights.map((w) => (totalCents * w) / sum);
  const shares = exact.map((x) => Math.floor(x));
  let left = totalCents - shares.reduce((a, b) => a + b, 0);
  const order = exact
    .map((x, i) => ({ i, rest: x - Math.floor(x) }))
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let k = 0; left > 0; k = (k + 1) % n) {
    shares[order[k].i] += 1;
    left -= 1;
  }
  return shares;
}

export const lineCents = (line) => toCents(line.price) * line.quantity;

// Per-person bill.
// mode "own":  your dishes + your part of shared dishes + tax pro rata.
// mode "even": the total split evenly between people who ordered something.
export function computeShares(cart, people, taxRate, mode = "own") {
  const subtotalCents = cart.reduce((sum, line) => sum + lineCents(line), 0);
  const taxCents = Math.round(subtotalCents * taxRate);
  const totalCents = subtotalCents + taxCents;

  const byPerson = new Map(people.map((p) => [p.id, { person: p, items: [], subtotalCents: 0, exactSubtotal: 0 }]));
  for (const line of cart) {
    const owners = line.owners.filter((o) => byPerson.has(o));
    const parts = allocateCents(lineCents(line), owners.map(() => 1));
    owners.forEach((ownerId, idx) => {
      const entry = byPerson.get(ownerId);
      entry.items.push({ line, ways: owners.length, cents: parts[idx] });
      entry.subtotalCents += parts[idx];
      entry.exactSubtotal += lineCents(line) / owners.length;
    });
  }

  const entries = [...byPerson.values()];
  const subs = entries.map((e) => e.subtotalCents);
  let taxes;
  let totals;
  let exactTotals;
  if (mode === "even") {
    const weights = subs.map((s) => (s > 0 ? 1 : 0));
    const payers = weights.filter(Boolean).length;
    totals = allocateCents(totalCents, weights);
    taxes = allocateCents(taxCents, weights);
    exactTotals = weights.map((w) => (w ? totalCents / payers : 0));
  } else {
    taxes = allocateCents(taxCents, subs);
    totals = subs.map((s, i) => s + taxes[i]);
    exactTotals = entries.map((e) => e.exactSubtotal * (1 + taxRate));
  }

  // People who pay a bit more than their exact share because of cent rounding.
  const roundedUp = entries
    .filter((e, i) => totals[i] - exactTotals[i] > 0.0001)
    .map((e) => `${e.person.name}'s`);

  return {
    subtotalCents,
    taxCents,
    totalCents,
    shares: entries.map((e, i) => ({
      person: e.person,
      items: e.items,
      subtotalCents: e.subtotalCents,
      taxCents: taxes[i],
      totalCents: totals[i],
    })),
    roundingNote: roundedUp.length > 0
      ? `+€0.01 on ${roundedUp.join(" and ")} share${roundedUp.length > 1 ? "s" : ""} for rounding`
      : null,
  };
}

// Leaving the table: back to a solo cart, one line per dish.
export function toSoloCart(cart) {
  const solo = [];
  for (const line of cart) {
    const { id, name, description, price, category, emoji, quantity } = line;
    const twin = solo.find((s) => s.id === id);
    if (twin) twin.quantity += quantity;
    else solo.push({ id, name, description, price, category, emoji, quantity });
  }
  return solo;
}

// Prototype analytics: events are only logged (see spec § 9).
export function track(event, props = {}) {
  console.info(`[track] ${event}`, props);
}

// ---- Readiness ------------------------------------------------------------
// A person says "I'm done" when their order is complete; the host sees who is ready before locking.

export function setReady(people, personId, ready) {
  return people.map((p) => (p.id === personId ? { ...p, ready } : p));
}

export function readiness(people) {
  const ready = people.filter((p) => p.ready).length;
  return { ready, total: people.length, allReady: people.length > 0 && ready === people.length };
}
