/*
 * Tests fuer die Newsletter-Logik der Website (node --test): `pnpm test`.
 */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  NEWSLETTER_TOPICS,
  anySubscribed,
  buildSubscribePayload,
  interpretResponse,
  isTopic,
  manageHref,
  normalizeTopics,
  readToken,
  readTopicParam,
  topicStates,
  validateSignup,
} from "./core.mjs";

describe("topics", () => {
  test("fixed order and known values only", () => {
    assert.deepEqual([...NEWSLETTER_TOPICS], ["releases", "tips", "seasonal"]);
    assert.equal(isTopic("tips"), true);
    assert.equal(isTopic("billing"), false);
    assert.equal(isTopic(undefined), false);
    assert.deepEqual(normalizeTopics(["seasonal", "x", "releases", "seasonal"]), ["releases", "seasonal"]);
    assert.deepEqual(normalizeTopics("tips"), []);
  });
});

describe("validateSignup", () => {
  test("needs an address and at least one topic", () => {
    assert.deepEqual(validateSignup({ email: "", topics: [] }), { email: "required", topics: "required" });
    assert.deepEqual(validateSignup({ email: "kein-at", topics: ["tips"] }), { email: "invalid" });
    assert.deepEqual(validateSignup({ email: " a@b.de ", topics: ["tips"] }), {});
    assert.deepEqual(validateSignup({ email: "a@b.de", topics: ["unknown"] }), { topics: "required" });
  });
});

describe("buildSubscribePayload", () => {
  test("trims, normalizes and always sends consent", () => {
    assert.deepEqual(
      buildSubscribePayload({ email: " a@b.de ", topics: ["seasonal", "releases"], locale: "fr", startedAt: 5 }),
      { email: "a@b.de", topics: ["releases", "seasonal"], locale: "de", consent: true, website: "", startedAt: 5 },
    );
    assert.equal(buildSubscribePayload({ email: "a@b.de", topics: [], locale: "en", website: "x", startedAt: 1 }).locale, "en");
    assert.equal(buildSubscribePayload({ email: "a@b.de", topics: [], locale: "en", website: "x", startedAt: 1 }).website, "x");
  });
});

describe("tokens and links", () => {
  test("reads a single, sane token", () => {
    assert.equal(readToken(" abc "), "abc");
    assert.equal(readToken(""), null);
    assert.equal(readToken(["a", "b"]), null);
    assert.equal(readToken("x".repeat(501)), null);
    assert.equal(readTopicParam("tips"), "tips");
    assert.equal(readTopicParam("all"), null);
  });

  test("builds the manage link with an optional topic", () => {
    assert.equal(manageHref("a.b+c"), "/newsletter/abmelden?token=a.b%2Bc");
    assert.equal(manageHref("t", "seasonal"), "/newsletter/abmelden?token=t&topic=seasonal");
    assert.equal(manageHref("t", "nope"), "/newsletter/abmelden?token=t");
  });
});

describe("topicStates", () => {
  test("always all three topics in order", () => {
    assert.deepEqual(topicStates([{ topic: "seasonal", subscribed: true }, { topic: "x", subscribed: true }]), [
      { topic: "releases", subscribed: false },
      { topic: "tips", subscribed: false },
      { topic: "seasonal", subscribed: true },
    ]);
    assert.equal(anySubscribed(topicStates(null)), false);
  });
});

describe("interpretResponse", () => {
  test("maps status and reason", () => {
    assert.deepEqual(interpretResponse(200, { data: { ok: true } }), { ok: true, data: { ok: true } });
    assert.deepEqual(interpretResponse(0, null), { ok: false, error: "network" });
    assert.deepEqual(interpretResponse(429, {}), { ok: false, error: "rateLimit" });
    assert.deepEqual(
      interpretResponse(400, { error: { code: "VALIDATION_ERROR", reason: "NEWSLETTER_CONFIRM_INVALID" } }),
      { ok: false, error: "invalidToken" },
    );
    assert.deepEqual(
      interpretResponse(400, { error: { code: "VALIDATION_ERROR", reason: "NEWSLETTER_TOKEN_INVALID" } }),
      { ok: false, error: "invalidToken" },
    );
    assert.deepEqual(interpretResponse(400, { error: { code: "VALIDATION_ERROR" } }), { ok: false, error: "validation" });
    assert.deepEqual(interpretResponse(500, null), { ok: false, error: "generic" });
  });
});
