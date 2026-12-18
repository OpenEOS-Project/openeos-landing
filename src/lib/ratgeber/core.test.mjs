/*
 * Tests fuer den Ratgeber (node --test, ohne weitere Abhaengigkeiten):
 * `pnpm test`. Prueft Kopf, Reihenfolge und den sicheren Renderer — und
 * dass jeder echte Artikel unter content/ratgeber/de sich lesen laesst.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";

import { articleSeoTitle, listArticles, parseArticle, parseFrontmatter, readingMinutes } from "./core.mjs";
import { extractFaq, renderArticle } from "./render.mjs";

const LABELS = { table: "Tabelle", newTab: "öffnet in neuem Tab" };

const head = (fields) =>
  `---\n${Object.entries(fields)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join("\n")}\n---\n`;
const valid = { title: "T", description: "D", date: "2026-11-19", author: "A", tags: ["Steuern"] };

/* core.mjs liest content/ratgeber/de relativ zum Arbeitsverzeichnis beim
   Import — fuer die Liste ein eigenes Verzeichnis mit erfundenen Artikeln
   und eine zweite Instanz des Moduls (?tmp). */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ratgeber-core-"));
const tmpDir = path.join(tmp, "content", "ratgeber", "de");
after(() => fs.rmSync(tmp, { recursive: true, force: true }));
const cwd = process.cwd();
process.chdir(tmp);
const tmpCore = await import("./core.mjs?tmp");
process.chdir(cwd);

describe("Kopf", () => {
  test("liest Texte und Listen", () => {
    const { data, body } = parseFrontmatter(`${head(valid)}\nText\n`);
    assert.deepEqual(data, valid);
    assert.equal(body, "\nText\n");
  });

  test("ohne Kopf, mit fehlendem Feld oder falschem Datum: Fehler", () => {
    assert.throws(() => parseArticle("a", "Text"), /Kopf/);
    assert.throws(() => parseArticle("a", head({ ...valid, author: "" })), /author/);
    assert.throws(() => parseArticle("a", head({ ...valid, date: "19.11.2026" })), /JJJJ-MM-TT/);
    assert.throws(() => parseArticle("a", head({ ...valid, tags: "Steuern" })), /tags/);
    assert.throws(() => parseArticle("Gross_Schrift", head(valid)), /Dateiname/);
  });

  test("optional: updated (nicht vor date) und seoTitle (hoechstens 60 Zeichen)", () => {
    const a = parseArticle("a", head({ ...valid, updated: "2026-12-01", seoTitle: "Kurz" }));
    assert.equal(a.updated, "2026-12-01");
    assert.equal(a.seoTitle, "Kurz");
    const b = parseArticle("b", head(valid));
    assert.equal(b.updated, undefined);
    assert.equal(b.seoTitle, undefined);
    assert.throws(() => parseArticle("a", head({ ...valid, updated: "2026-01-01" })), /liegt vor/);
    assert.throws(() => parseArticle("a", head({ ...valid, updated: "1.12.2026" })), /JJJJ-MM-TT/);
    assert.throws(() => parseArticle("a", head({ ...valid, seoTitle: "x".repeat(61) })), /61 Zeichen/);
    assert.throws(() => parseArticle("a", head({ ...valid, seoTitle: " " })), /seoTitle/);
  });

  test("Seitentitel: seoTitle, sonst mit Anhang, bei langen Titeln ohne", () => {
    assert.equal(articleSeoTitle({ title: "Lang", seoTitle: "Kurz" }), "Kurz");
    assert.equal(articleSeoTitle({ title: "Kassenmeldung" }), "Kassenmeldung — OpenEOS");
    const long = "x".repeat(55);
    assert.equal(articleSeoTitle({ title: long }), long);
  });

  test("Lesezeit: 200 Woerter pro Minute, mindestens 1", () => {
    assert.equal(readingMinutes("kurz"), 1);
    assert.equal(readingMinutes(Array(401).fill("wort").join(" ")), 3);
  });
});

describe("Liste", () => {
  test("ohne Verzeichnis: leer", () => {
    assert.deepEqual(tmpCore.listArticles(), []);
  });

  test("neueste zuerst, unbekannte Adresse → null", () => {
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(path.join(tmpDir, "alt.md"), head({ ...valid, date: "2026-01-01" }));
    fs.writeFileSync(path.join(tmpDir, "neu.md"), head({ ...valid, date: "2026-12-24" }));
    fs.writeFileSync(path.join(tmpDir, "notiz.txt"), "kein Artikel");
    assert.deepEqual(
      tmpCore.listArticles().map((a) => a.slug),
      ["neu", "alt"],
    );
    assert.equal(tmpCore.getArticle("neu").date, "2026-12-24");
    assert.equal(tmpCore.getArticle("fehlt"), null);
    assert.equal(tmpCore.getArticle("../alt"), null);
  });
});

describe("Renderer", () => {
  test("HTML im Markdown wird Text, unsichere Links verschwinden", () => {
    const { html } = renderArticle(
      '<script>alert(1)</script>\n\nA <img src=x onerror="alert(1)"> [x](javascript:alert(1)) [y](//evil.example)\n',
      LABELS,
    );
    assert.doesNotMatch(html, /<script|<img|href="javascript|href="\/\//);
    assert.match(html, /&lt;script&gt;/);
  });

  test("externe Links in neuem Tab, eigene nicht", () => {
    const { html } = renderArticle("[a](https://example.org) [b](/faq#tse)", LABELS);
    assert.match(html, /<a href="https:\/\/example.org" target="_blank" rel="noopener noreferrer">a<span class="sr-only"> \(öffnet in neuem Tab\)<\/span><\/a>/);
    assert.match(html, /<a href="\/faq#tse">b<\/a>/);
  });

  test("Aufgabenliste bekommt eine eigene Klasse, normale Liste nicht", () => {
    const { html } = renderArticle("- [ ] eins\n- [x] zwei\n\n1. drei\n", LABELS);
    assert.match(html, /<ul class="ratgeber-tasks">\n<li><input disabled="" type="checkbox"> eins<\/li>/);
    assert.match(html, /<ol>\n<li>drei<\/li>/);
  });

  test("Kurz-gesagt-Kasten, Tabelle, Inhaltsverzeichnis aus h2", () => {
    const { html, toc } = renderArticle(
      "# Eins\n\n> **Kurz gesagt**\n> - Punkt\n\n## Zwei\n\n## Zwei\n\n### Drei\n\n| A | B |\n|---|---|\n| 1 | 2 |\n",
      LABELS,
    );
    assert.doesNotMatch(html, /<h1/);
    assert.match(html, /<aside class="ratgeber-callout" aria-label="Kurz gesagt">\n<p class="ratgeber-callout__title">Kurz gesagt<\/p>\n<ul>/);
    assert.match(html, /<div class="ratgeber-table" role="region" tabindex="0" aria-label="Tabelle"><table>/);
    assert.deepEqual(toc, [
      { id: "eins", text: "Eins" },
      { id: "zwei", text: "Zwei" },
      { id: "zwei-2", text: "Zwei" },
    ]);
  });
});

describe("Häufige Fragen (FAQPage)", () => {
  test("nur der Abschnitt Häufige Fragen/FAQ, je ### eine Frage", () => {
    const md = [
      "## Einleitung",
      "### Keine Frage",
      "Text",
      "## Häufige Fragen",
      "### Brauchen wir eine **TSE**?",
      "Ja, wenn [die Kasse](/tse) Bargeld annimmt.",
      "",
      "- Punkt eins",
      "- Punkt zwei",
      "### Leer?",
      "",
      "| A | B |",
      "|---|---|",
      "| 1 | 2 |",
      "### Zweite Frage",
      "> **Hinweis**",
      "> Antwort zwei",
      "## Quellen",
      "### Nicht mehr",
      "Text",
    ].join("\n");
    assert.deepEqual(extractFaq(md), [
      { question: "Brauchen wir eine TSE?", answer: "Ja, wenn die Kasse Bargeld annimmt. Punkt eins. Punkt zwei." },
      { question: "Zweite Frage", answer: "Hinweis Antwort zwei" },
    ]);
  });

  test("ohne Abschnitt: leer", () => {
    assert.deepEqual(extractFaq("## Eins\n\n### Zwei\n\nText\n"), []);
  });
});

describe("Artikel im Repo", () => {
  test("alle lesbar, mit Inhaltsverzeichnis", () => {
    const articles = listArticles();
    assert.ok(articles.length > 0);
    for (const article of articles) {
      const { toc } = renderArticle(article.body, LABELS);
      assert.ok(toc.length > 0, `${article.slug}: keine Zwischenueberschriften (##)`);
    }
  });
});
