/*
 * Versionen von OpenEOS auf der Website (Changelog-Seite, Pille im Hero).
 *
 * Bis 2.0 (18.12.2026) gab es nummerierte Releases. Seitdem wird
 * fortlaufend veröffentlicht, jede Veröffentlichung heißt nach ihrem Tag
 * (Git-Tag v2026.12.21, Image-Tag :2026.12.21). Die API liefert dazu
 * `version` und `versionType` ('legacy' | 'date').
 *
 * Tolerant gegenüber der API vor der Umstellung: die kannte kein
 * `versionType` und lieferte nach 2.0 `null` als Version — dann zählt das
 * Datum des Eintrags. Tests: release.test.mjs.
 */

const DATUMS_KENNUNG = /^(\d{4})\.(\d{2})\.(\d{2})(?:\.\d+)?$/;
const DATUM = /^\d{4}-\d{2}-\d{2}$/;

/** '2026.12.21(.2)' -> '2026-12-21', sonst null. */
export function dateOfVersion(version) {
  const m = typeof version === "string" ? DATUMS_KENNUNG.exec(version) : null;
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

/**
 * Veröffentlichung eines Eintrags: { version, art: 'legacy' } oder
 * { version, art: 'date', datum }; ohne Version und Datum null.
 */
export function releaseOf(entry) {
  const { version, versionType, datum } = entry ?? {};
  const gueltigesDatum = typeof datum === "string" && DATUM.test(datum) ? datum : null;
  if (typeof version === "string" && version) {
    const art = versionType === "legacy" || versionType === "date"
      ? versionType
      : dateOfVersion(version) ? "date" : "legacy";
    if (art === "legacy") return { version, art };
    const tag = dateOfVersion(version) ?? gueltigesDatum;
    if (tag) return { version, art, datum: tag };
  }
  if (gueltigesDatum) {
    return { version: gueltigesDatum.replaceAll("-", "."), art: "date", datum: gueltigesDatum };
  }
  return null;
}

/** Neuester Stand aus der Antwort (`data` von /api/public/changelog). */
export function latestRelease(data) {
  if (!data) return null;
  return releaseOf({
    datum: data.latest,
    version: data.latestVersion,
    versionType: data.latestVersionType,
  });
}

/**
 * Kalendertag formatieren, unabhängig von der Zeitzone des Servers.
 * `jahr: false` lässt das Jahr weg ('19. Dezember').
 */
export function formatDay(datum, locale, { jahr = true } = {}) {
  const d = new Date(`${datum}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return datum;
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "de-DE", {
    day: "numeric",
    month: "long",
    ...(jahr ? { year: "numeric" } : {}),
    timeZone: "UTC",
  }).format(d);
}
