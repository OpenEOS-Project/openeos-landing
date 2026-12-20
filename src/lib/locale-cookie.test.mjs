/* Tests fuer locale-cookie.mjs (node --test): `pnpm test`. */
import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  isEncryptedRequest,
  localeCookieSecureInBrowser,
  secureLocaleCookie,
} from "./locale-cookie.mjs";

function jar(initial) {
  const store = new Map(initial ? [[initial.name, initial]] : []);
  return { get: (n) => store.get(n), set: (c) => store.set(c.name, c), store };
}

describe("locale cookie", () => {
  test("marks NEXT_LOCALE Secure over TLS and keeps the other attributes", () => {
    const cookies = jar({ name: "NEXT_LOCALE", value: "en", path: "/", sameSite: "lax" });
    secureLocaleCookie(cookies, true);
    assert.deepEqual(cookies.store.get("NEXT_LOCALE"), {
      name: "NEXT_LOCALE", value: "en", path: "/", sameSite: "lax", secure: true,
    });
  });

  test("leaves the cookie alone on plain http", () => {
    const cookies = jar({ name: "NEXT_LOCALE", value: "de", path: "/" });
    secureLocaleCookie(cookies, false);
    assert.equal(cookies.store.get("NEXT_LOCALE").secure, undefined);
  });

  test("does nothing without the cookie", () => {
    const cookies = jar();
    secureLocaleCookie(cookies, true);
    assert.equal(cookies.store.size, 0);
  });

  test("detects TLS behind a proxy and directly", () => {
    assert.equal(isEncryptedRequest("https", "http:"), true);
    assert.equal(isEncryptedRequest("http, https", "https:"), false);
    assert.equal(isEncryptedRequest(null, "https:"), true);
    assert.equal(isEncryptedRequest(null, "http:"), false);
  });

  test("never forces Secure outside the browser", () => {
    assert.equal(localeCookieSecureInBrowser(), false);
  });
});
