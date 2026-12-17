/*
 * Tests fuer die Schalter Cloud-TSE / Kassenmeldung (node --test):
 * `pnpm test`. Prueft die Logik in tse-flags.mjs und dass die Texte fuer
 * „Kassenmeldung folgt“ (`kmSoon` in messages/*.json) zu den normalen
 * Texten passen — sonst faellt kmKey() still auf den normalen Text zurueck,
 * und der verspricht die automatische Kassenmeldung.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { KM_SOON, kmKey, resolveTseAvailability } from "./tse-flags.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const LOCALES = ["de", "en"];
const messages = Object.fromEntries(
  LOCALES.map((l) => [l, JSON.parse(fs.readFileSync(path.join(ROOT, "messages", `${l}.json`), "utf8"))]),
);

describe("resolveTseAvailability", () => {
  test("ohne Angaben: alles verfügbar", () => {
    assert.deepEqual(resolveTseAvailability({}), {
      tseComingSoon: false,
      kassenmeldungComingSoon: false,
      tseLaunchSpotlight: true,
      tsePageAvailable: true,
    });
  });

  test("Kassenmeldung folgt der Cloud-TSE, wenn sie nicht gesetzt ist", () => {
    const f = resolveTseAvailability({ tse: "true" });
    assert.equal(f.tseComingSoon, true);
    assert.equal(f.kassenmeldungComingSoon, true);
    assert.equal(resolveTseAvailability({ tse: "true", kassenmeldung: "" }).kassenmeldungComingSoon, true);
  });

  test("TSE live, Kassenmeldung bald: Start-Aktion bleibt sichtbar", () => {
    const f = resolveTseAvailability({ tse: "false", kassenmeldung: "true" });
    assert.equal(f.tseComingSoon, false);
    assert.equal(f.kassenmeldungComingSoon, true);
    assert.equal(f.tseLaunchSpotlight, true);
    assert.equal(f.tsePageAvailable, true);
  });

  test("TSE und Kassenmeldung live", () => {
    const f = resolveTseAvailability({ tse: "false", kassenmeldung: "false" });
    assert.equal(f.kassenmeldungComingSoon, false);
    assert.equal(f.tseLaunchSpotlight, true);
  });

  test("TSE bald: keine Start-Aktion, keine Seite /tse", () => {
    const f = resolveTseAvailability({ tse: "true", kassenmeldung: "false" });
    assert.equal(f.tseLaunchSpotlight, false);
    assert.equal(f.tsePageAvailable, false);
    assert.equal(f.kassenmeldungComingSoon, false);
  });
});

describe("kmKey", () => {
  const has = (k) => k === `${KM_SOON}.copy`;
  test("nimmt kmSoon.<key>, solange die Kassenmeldung bald kommt", () => {
    assert.equal(kmKey("copy", true, has), "kmSoon.copy");
  });
  test("bleibt beim Schlüssel, wenn sie live ist", () => {
    assert.equal(kmKey("copy", false, has), "copy");
  });
  test("bleibt beim Schlüssel, wenn es keinen kmSoon-Text gibt", () => {
    assert.equal(kmKey("label", true, has), "label");
  });
});

/** Alle Blätter eines Objekts als [Pfad, Wert]; Arrays zählen als Blatt. */
function leaves(obj, prefix = []) {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) ? leaves(v, [...prefix, k]) : [[[...prefix, k], v]],
  );
}

const get = (obj, p) => p.reduce((o, k) => (o == null ? undefined : o[k]), obj);

/** Namespaces mit `kmSoon` (oberste Ebene) und FAQ-Fragen mit `kmSoon`. */
function kmSoonSpots(msgs) {
  const spots = [];
  for (const [ns, v] of Object.entries(msgs)) {
    if (v && typeof v === "object" && v[KM_SOON]) spots.push([ns]);
  }
  for (const [sec, section] of Object.entries(msgs.faq.sections)) {
    for (const [id, item] of Object.entries(section.items)) {
      if (item[KM_SOON]) spots.push(["faq", "sections", sec, "items", id]);
    }
  }
  return spots;
}

describe("messages: kmSoon", () => {
  test("es gibt kmSoon-Texte für Hero, Band, /tse, Features, Footer und FAQ", () => {
    const spots = kmSoonSpots(messages.de).map((p) => p.join("."));
    for (const ns of ["hero", "tseSpotlight", "tsePage", "features", "footer"]) {
      assert.ok(spots.includes(ns), `kmSoon fehlt in ${ns}`);
    }
    assert.ok(spots.some((s) => s.startsWith("faq.")));
  });

  test("Deutsch und Englisch haben dieselben kmSoon-Stellen und -Schlüssel", () => {
    const de = kmSoonSpots(messages.de);
    assert.deepEqual(kmSoonSpots(messages.en), de);
    for (const spot of de) {
      const keys = (l) => leaves(get(messages[l], [...spot, KM_SOON])).map(([p]) => p.join("."));
      assert.deepEqual(keys("en"), keys("de"), spot.join("."));
    }
  });

  for (const locale of LOCALES) {
    test(`${locale}: jeder kmSoon-Text ersetzt einen vorhandenen Text gleicher Form`, () => {
      for (const spot of kmSoonSpots(messages[locale])) {
        const base = get(messages[locale], spot);
        const isFaq = spot[0] === "faq";
        for (const [p, value] of leaves(base[KM_SOON])) {
          // FAQ: kmSoon.a.<n> ersetzt a[n] (wie `soon`), null blendet aus.
          const target = isFaq && p[0] === "a" ? ["a", Number(p[1])] : p;
          const original = get(base, target);
          const where = `${locale}:${spot.join(".")}.${KM_SOON}.${p.join(".")}`;
          assert.notEqual(original, undefined, `${where}: kein Gegenstück`);
          if (value === null) continue;
          assert.equal(Array.isArray(value), Array.isArray(original), `${where}: andere Form`);
          if (Array.isArray(value)) assert.equal(value.length, original.length, `${where}: andere Länge`);
          assert.notDeepEqual(value, original, `${where}: gleicher Text wie ohne kmSoon`);
        }
      }
    });
  }
});
