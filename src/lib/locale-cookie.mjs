/*
 * Sprach-Cookie (NEXT_LOCALE) nur ueber TLS als `Secure` markieren.
 * Lokal (`pnpm dev` auf http://localhost) bliebe ein Secure-Cookie sonst
 * wirkungslos. Tests: locale-cookie.test.mjs (`pnpm test`).
 */

/** Name des Cookies, in dem next-intl die gewaehlte Sprache merkt. */
export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

/** Kam die Anfrage verschluesselt an? Beruecksichtigt einen TLS-terminierenden Proxy. */
export function isEncryptedRequest(forwardedProto, protocol) {
  if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
  return protocol === "https:";
}

/** Setzt `Secure` auf das von der Middleware gesetzte Sprach-Cookie. */
export function secureLocaleCookie(cookies, encrypted) {
  if (!encrypted) return;
  const cookie = cookies.get(LOCALE_COOKIE_NAME);
  if (!cookie || cookie.secure) return;
  cookies.set({ ...cookie, secure: true });
}

/**
 * Gleiche Regel im Browser: next-intl schreibt das Cookie beim
 * Sprachwechsel clientseitig mit den Attributen aus der Routing-Konfiguration.
 */
export function localeCookieSecureInBrowser() {
  return typeof window !== "undefined" && window.location.protocol === "https:";
}
