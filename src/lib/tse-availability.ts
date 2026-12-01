/*
 * Cloud-TSE (Bargeld in Deutschland): schon buchbar oder „Bald verfügbar“?
 *
 * Kommt beim Bauen ins Image (NEXT_PUBLIC_*), wie SITE_ENV in site.ts:
 * Produktion (main) und derzeit auch Staging (dev) bauen mit "true" — gesetzt
 * in .github/workflows/build-deploy.yaml. Nur "true" schaltet auf „Bald
 * verfügbar“; fehlt die Angabe (lokal, CI), gilt die Cloud-TSE als
 * verfügbar.
 *
 * Betroffen sind Preise, die Kachel „Cloud-TSE“ und die FAQ (#tse). Die
 * Rechtstexte bleiben, wie sie sind.
 */
export const tseComingSoon = process.env.NEXT_PUBLIC_TSE_COMING_SOON === "true";

/*
 * Kassenmeldung ans Finanzamt (Mitteilung nach § 146a Abs. 4 AO über ELSTER):
 * schon automatisch oder „Bald verfügbar“?
 *
 * Folgt der Cloud-TSE — wird `tseComingSoon` false, gilt auch die automatische
 * Kassenmeldung als verfügbar (eine Änderung). Nur falls die Meldung später
 * als die TSE live geht, lässt sie sich mit NEXT_PUBLIC_KASSENMELDUNG_COMING_SOON
 * ("true"/"false", beim Bauen) getrennt schalten.
 *
 * Betroffen sind die Kachel „Cloud-TSE“ (Zeile Kassenmeldung) und die FAQ
 * (#kassenmeldung).
 */
const kassenmeldungOverride = process.env.NEXT_PUBLIC_KASSENMELDUNG_COMING_SOON;
export const kassenmeldungComingSoon = kassenmeldungOverride
  ? kassenmeldungOverride === "true"
  : tseComingSoon;
