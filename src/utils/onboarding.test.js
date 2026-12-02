import { test } from "node:test";
import assert from "node:assert/strict";
import { shareLinks, hasSeenOnboarding } from "./onboarding.js";

test("share links carry the table URL for WhatsApp, SMS and email", () => {
  const links = shareLinks("https://roofood.app/t/ABC123", "Alex");
  for (const key of ["whatsapp", "sms", "email"]) {
    assert.match(decodeURIComponent(links[key]), /roofood\.app\/t\/ABC123/);
  }
  assert.ok(links.whatsapp.startsWith("https://wa.me/?text="));
  assert.ok(links.email.startsWith("mailto:?subject="));
  assert.match(links.text, /Alex invites you/);
});

test("onboarding state falls back to 'not seen' without storage", () => {
  assert.equal(hasSeenOnboarding(), false);
});
