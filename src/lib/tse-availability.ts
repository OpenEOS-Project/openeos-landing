import { kmKey as kmKeyFor, resolveTseAvailability } from "./tse-flags.mjs";

/*
 * Cloud-TSE (Bargeld in Deutschland) und Kassenmeldung ans Finanzamt:
 * schon verfügbar oder „Bald verfügbar“?
 *
 * Beide Schalter kommen beim Bauen ins Image (NEXT_PUBLIC_*), wie SITE_ENV
 * in site.ts — gesetzt in .github/workflows/build-deploy.yaml. Die Logik
 * steht in tse-flags.mjs (mit Tests).
 *
 * NEXT_PUBLIC_TSE_COMING_SOON: Seit dem Start am 18.12.2026 bauen
 * Produktion und Staging mit "false". Nur "true" schaltet zurück auf „Bald
 * verfügbar“; fehlt die Angabe (lokal, CI), gilt die Cloud-TSE als
 * verfügbar. Betroffen sind Preise, die Kachel „Cloud-TSE“, die FAQ (#tse),
 * die Seite /tse, Menüpunkt, Hero-Hinweis und Band.
 *
 * NEXT_PUBLIC_KASSENMELDUNG_COMING_SOON: automatische Mitteilung nach
 * § 146a Abs. 4 AO über ELSTER. Die CI setzt ihn aus der Repository-Variable
 * KASSENMELDUNG_COMING_SOON (Standard "true"). Fehlt er ganz (lokal), folgt
 * er der Cloud-TSE. Ist er "true", bleibt die Cloud-TSE-Aktion sichtbar,
 * aber jeder Satz über die Kassenmeldung sagt „folgt in Kürze“: Die Texte
 * dafür stehen in messages/*.json unter `kmSoon` im jeweiligen Namespace
 * (siehe `kmKey`), in der FAQ unter `kmSoon` der einzelnen Frage.
 *
 * Die Rechtstexte bleiben, wie sie sind.
 */
const flags = resolveTseAvailability({
  tse: process.env.NEXT_PUBLIC_TSE_COMING_SOON,
  kassenmeldung: process.env.NEXT_PUBLIC_KASSENMELDUNG_COMING_SOON,
});

export const tseComingSoon = flags.tseComingSoon;
export const kassenmeldungComingSoon = flags.kassenmeldungComingSoon;

/*
 * Start-Aktion für die Cloud-TSE: Hinweis im Hero und Band auf der
 * Startseite. Hängt nur an der Cloud-TSE — wer sie auf „Bald verfügbar“
 * zurückschaltet, blendet damit auch die Aktion aus. Das Band und den
 * Hero-Hinweis nach ein paar Wochen hier abschalten; die Seite /tse bleibt.
 */
/** Hero-Hinweis und Band auf der Startseite (zeitlich begrenzt). */
export const tseLaunchSpotlight = flags.tseLaunchSpotlight;

/** Seite /tse, Menüpunkt, Footer-Link (dauerhaft, solange verfügbar). */
export const tsePageAvailable = flags.tsePageAvailable;

/**
 * Text-Schlüssel mit Rücksicht auf die Kassenmeldung:
 * `t(kmKey("copy", t.has))` liest `kmSoon.copy`, solange die Kassenmeldung
 * „Bald verfügbar“ ist und es den Text gibt, sonst `copy`.
 */
export function kmKey(key: string, has: (key: string) => boolean) {
  return kmKeyFor(key, kassenmeldungComingSoon, has);
}
