/*
 * Reine Logik hinter lib/tse-availability.ts — ohne process.env, damit sie
 * sich mit `pnpm test` (node --test) prüfen lässt. Die Werte der
 * NEXT_PUBLIC_*-Schalter reicht tse-availability.ts herein.
 */

/**
 * @param {{ tse?: string, kassenmeldung?: string }} raw Rohwerte von
 *   NEXT_PUBLIC_TSE_COMING_SOON und NEXT_PUBLIC_KASSENMELDUNG_COMING_SOON
 */
export function resolveTseAvailability({ tse, kassenmeldung } = {}) {
  const tseComingSoon = tse === "true";
  // Ohne eigene Angabe folgt die Kassenmeldung der Cloud-TSE.
  const kassenmeldungComingSoon = kassenmeldung ? kassenmeldung === "true" : tseComingSoon;
  return {
    tseComingSoon,
    kassenmeldungComingSoon,
    // Die Start-Aktion hängt nur an der Cloud-TSE; ihre Texte nennen die
    // Kassenmeldung je nach `kassenmeldungComingSoon` (siehe kmKey).
    tseLaunchSpotlight: !tseComingSoon,
    tsePageAvailable: !tseComingSoon,
  };
}

/** Unter diesem Schlüssel liegen in messages/*.json die Texte für „Kassenmeldung folgt“. */
export const KM_SOON = "kmSoon";

/**
 * Schlüssel für t()/t.raw(): Ist die Kassenmeldung noch „Bald verfügbar“
 * und gibt es im Namespace `kmSoon.<key>`, gilt dieser Text, sonst `key`.
 *
 * @param {string} key
 * @param {boolean} kmSoon
 * @param {(key: string) => boolean} has  z. B. `t.has`
 */
export function kmKey(key, kmSoon, has) {
  const alt = `${KM_SOON}.${key}`;
  return kmSoon && has(alt) ? alt : key;
}
