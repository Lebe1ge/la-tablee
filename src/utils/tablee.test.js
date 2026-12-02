import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allocateCents, addTableeItem, setOwners, removePerson, assignCartTo, computeShares,
  uniqueName, isValidName, addPerson, MAX_PEOPLE, countDishesOf,
} from "./tablee.js";

const host = { id: "h", name: "Alex", color: "#000", isHost: true };
const lea = { id: "l", name: "Léa", color: "#111" };
const sam = { id: "s", name: "Sam", color: "#222" };
const ines = { id: "i", name: "Inès", color: "#333" };
const people = [host, lea, sam, ines];

const tiramisu = { id: 12, name: "Tiramisu", price: 7.0, emoji: "☕" };
const burger = { id: 5, name: "Classic Burger", price: 14.0, emoji: "🍔" };
const soup = { id: 2, name: "Soup", price: 5.0, emoji: "🍲" };

const sum = (xs) => xs.reduce((a, b) => a + b, 0);

test("€7.00 shared 3 ways gives 234 + 233 + 233 cents", () => {
  assert.deepEqual(allocateCents(700, [1, 1, 1]), [234, 233, 233]);
});

test("€47.70 split evenly 4 ways gives 1193 + 1193 + 1192 + 1192", () => {
  assert.deepEqual(allocateCents(4770, [1, 1, 1, 1]), [1193, 1193, 1192, 1192]);
});

test("allocation ignores zero weights", () => {
  assert.deepEqual(allocateCents(1000, [1, 0, 1]), [500, 0, 500]);
});

test("same person adding the same dish twice increments the quantity", () => {
  let cart = addTableeItem([], tiramisu, "l");
  cart = addTableeItem(cart, tiramisu, "l");
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
});

test("two people adding the same dish get two lines", () => {
  let cart = addTableeItem([], tiramisu, "l");
  cart = addTableeItem(cart, tiramisu, "s");
  assert.equal(cart.length, 2);
});

test("sharing a dish keeps at least one owner", () => {
  const cart = addTableeItem([], tiramisu, "l");
  assert.deepEqual(setOwners(cart, cart[0].key, []), cart);
});

test("reassigning merges with an identical line", () => {
  let cart = addTableeItem([], tiramisu, "l");
  cart = addTableeItem(cart, tiramisu, "s");
  cart = setOwners(cart, cart[1].key, ["l"]);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 2);
});

test("a guest who leaves gives their dishes back to the host", () => {
  let cart = addTableeItem([], burger, "s");
  cart = addTableeItem(cart, tiramisu, "s");
  cart = setOwners(cart, cart[1].key, ["s", "l"]);
  cart = removePerson(cart, "s", "h");
  assert.deepEqual(cart.find((l) => l.id === burger.id).owners, ["h"]);
  assert.deepEqual(cart.find((l) => l.id === tiramisu.id).owners, ["l"]);
  assert.equal(countDishesOf(cart, "s"), 0);
});

test("a solo cart joins the table as the host's", () => {
  const cart = assignCartTo([{ ...burger, quantity: 2 }], "h");
  assert.deepEqual(cart[0].owners, ["h"]);
  assert.equal(cart[0].quantity, 2);
});

test("own mode: shared tiramisu + own dishes, shares add up to the total", () => {
  let cart = addTableeItem([], tiramisu, "h");
  cart = setOwners(cart, cart[0].key, ["h", "l", "s"]);
  cart = addTableeItem(cart, burger, "l");
  const bill = computeShares(cart, people, 0.2, "own");
  assert.equal(bill.subtotalCents, 2100);
  assert.equal(bill.taxCents, 420);
  assert.equal(bill.totalCents, 2520);
  assert.equal(sum(bill.shares.map((s) => s.totalCents)), bill.totalCents);
  const ofLea = bill.shares.find((s) => s.person.id === "l");
  assert.equal(ofLea.subtotalCents, 1400 + 233);
  const ofInes = bill.shares.find((s) => s.person.id === "i");
  assert.equal(ofInes.totalCents, 0);
});

test("quantity 2 of a dish shared 3 ways splits price x quantity", () => {
  let cart = addTableeItem([], tiramisu, "h");
  cart = addTableeItem(cart, tiramisu, "h");
  cart = setOwners(cart, cart[0].key, ["h", "l", "s"]);
  const bill = computeShares(cart, people, 0, "own");
  assert.deepEqual(bill.shares.map((s) => s.subtotalCents), [467, 467, 466, 0]);
});

test("even mode excludes people with no dish", () => {
  let cart = addTableeItem([], burger, "h");
  cart = addTableeItem(cart, soup, "l");
  cart = addTableeItem(cart, tiramisu, "s");
  const bill = computeShares(cart, people, 0.2, "even");
  // 26.00 + 5.20 tax = 31.20 -> 3 payers -> 10.40 each, Inès 0
  assert.deepEqual(bill.shares.map((s) => s.totalCents), [1040, 1040, 1040, 0]);
});

test("rounding note names who pays the extra cent", () => {
  let cart = addTableeItem([], tiramisu, "h");
  cart = setOwners(cart, cart[0].key, ["h", "l", "s"]);
  const bill = computeShares(cart, people, 0, "own");
  assert.match(bill.roundingNote, /Alex's/);
});

test("no rounding note when everything divides evenly", () => {
  const cart = addTableeItem([], burger, "h");
  assert.equal(computeShares(cart, people, 0.2, "own").roundingNote, null);
});

test("host alone at the table pays the whole total", () => {
  const cart = addTableeItem([], burger, "h");
  const bill = computeShares(cart, [host], 0.2, "own");
  assert.equal(bill.shares[0].totalCents, bill.totalCents);
});

test("shares always add up to the total on 200 random carts", () => {
  const menu = [tiramisu, burger, soup, { id: 3, name: "Prawns", price: 9.5 }, { id: 6, name: "Salmon", price: 18.5 }];
  for (let run = 0; run < 200; run += 1) {
    let cart = [];
    const n = 1 + Math.floor(Math.random() * 8);
    for (let k = 0; k < n; k += 1) {
      const dish = menu[Math.floor(Math.random() * menu.length)];
      const owner = people[Math.floor(Math.random() * people.length)].id;
      cart = addTableeItem(cart, dish, owner);
    }
    const line = cart[Math.floor(Math.random() * cart.length)];
    const sharers = people.filter(() => Math.random() > 0.4).map((p) => p.id);
    if (sharers.length) cart = setOwners(cart, line.key, sharers);
    for (const mode of ["own", "even"]) {
      const bill = computeShares(cart, people, 0.2, mode);
      assert.equal(sum(bill.shares.map((s) => s.totalCents)), bill.totalCents, `run ${run} ${mode}`);
      assert.equal(sum(bill.shares.map((s) => s.taxCents)), bill.taxCents, `tax run ${run} ${mode}`);
    }
  }
});

test("names: trimmed, 1 to 20 characters, duplicates get a suffix", () => {
  assert.equal(isValidName("   "), false);
  assert.equal(isValidName("x".repeat(21)), false);
  assert.equal(isValidName(" Léa "), true);
  assert.equal(uniqueName("sam", people), "sam 2");
  assert.equal(uniqueName("Sam", [...people, { name: "Sam 2" }]), "Sam 3");
});

test("the table is capped at 8 people", () => {
  let crowd = [host];
  for (let k = 0; k < 10; k += 1) crowd = addPerson(crowd, `Guest ${k}`);
  assert.equal(crowd.length, MAX_PEOPLE);
});

test("leaving the table merges the lines back per dish", async () => {
  const { toSoloCart } = await import("./tablee.js");
  let cart = addTableeItem([], tiramisu, "l");
  cart = addTableeItem(cart, tiramisu, "s");
  const solo = toSoloCart(cart);
  assert.equal(solo.length, 1);
  assert.equal(solo[0].quantity, 2);
  assert.equal(solo[0].owners, undefined);
});

test("readiness counts who is done and flags when everyone is", async () => {
  const { setReady, readiness } = await import("./tablee.js");
  let crowd = [host, lea, sam];
  assert.deepEqual(readiness(crowd), { ready: 0, total: 3, allReady: false });
  crowd = setReady(crowd, "l", true);
  crowd = setReady(crowd, "s", true);
  assert.deepEqual(readiness(crowd), { ready: 2, total: 3, allReady: false });
  crowd = setReady(crowd, "h", true);
  assert.equal(readiness(crowd).allReady, true);
  crowd = setReady(crowd, "l", false);
  assert.equal(readiness(crowd).allReady, false);
});
