/*
 * Tests fuer die Versionen auf der Website (node --test): `pnpm test`.
 * Alte API (ohne versionType, nach 2.0 null) und neue API.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { dateOfVersion, formatDay, latestRelease, releaseOf } from "./release.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

describe("releaseOf", () => {
  test("new API shape", () => {
    assert.deepEqual(releaseOf({ datum: "2026-12-18", version: "2.0", versionType: "legacy" }), {
      version: "2.0",
      art: "legacy",
    });
    assert.deepEqual(releaseOf({ datum: "2026-12-19", version: "2026.12.19", versionType: "date" }), {
      version: "2026.12.19",
      art: "date",
      datum: "2026-12-19",
    });
  });

  test("old API shape: no versionType, null after 2.0", () => {
    assert.deepEqual(releaseOf({ datum: "2026-10-29", version: "1.7" }), { version: "1.7", art: "legacy" });
    assert.deepEqual(releaseOf({ datum: "2026-12-19", version: null }), {
      version: "2026.12.19",
      art: "date",
      datum: "2026-12-19",
    });
  });

  test("nothing usable -> null", () => {
    assert.equal(releaseOf({}), null);
    assert.equal(releaseOf(null), null);
    assert.equal(releaseOf({ datum: "kaputt", version: null }), null);
  });

  test("same-day follow-up labels keep their day", () => {
    assert.equal(dateOfVersion("2026.12.21.2"), "2026-12-21");
    assert.equal(dateOfVersion("2.0"), null);
  });
});

describe("latestRelease", () => {
  test("reads both API shapes", () => {
    assert.deepEqual(latestRelease({ latest: "2026-12-18", latestVersion: "2.0" }), { version: "2.0", art: "legacy" });
    assert.deepEqual(latestRelease({ latest: "2026-12-19", latestVersion: null }), {
      version: "2026.12.19",
      art: "date",
      datum: "2026-12-19",
    });
    assert.deepEqual(
      latestRelease({ latest: "2026-12-19", latestVersion: "2026.12.19", latestVersionType: "date" }),
      { version: "2026.12.19", art: "date", datum: "2026-12-19" },
    );
    assert.equal(latestRelease(null), null);
    assert.equal(latestRelease({ latest: null, latestVersion: null }), null);
  });
});

describe("formatDay", () => {
  test("de/en, with and without year, independent of TZ", () => {
    assert.equal(formatDay("2026-12-19", "de"), "19. Dezember 2026");
    assert.equal(formatDay("2026-12-19", "en"), "19 December 2026");
    assert.equal(formatDay("2026-12-19", "de", { jahr: false }), "19. Dezember");
    assert.equal(formatDay("2026-01-01", "en", { jahr: false }), "1 January");
  });
});

describe("messages", () => {
  test("hero pill texts exist in every language", () => {
    for (const l of ["de", "en"]) {
      const m = JSON.parse(fs.readFileSync(path.join(ROOT, "messages", `${l}.json`), "utf8"));
      assert.match(m.hero.pillDate, /\{date\}/);
      assert.match(m.hero.pillVersion, /\{version\}/);
    }
  });
});
