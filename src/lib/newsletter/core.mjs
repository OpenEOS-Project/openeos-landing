/*
 * Reine Logik hinter dem Newsletter auf der Website (Anmeldung mit
 * Double-Opt-in, Bestaetigen, Abbestellen) — ohne fetch und process.env,
 * damit sie sich mit `pnpm test` (node --test) pruefen laesst. Die Aufrufe
 * selbst stehen in lib/newsletter/api.ts.
 *
 * Vertrag mit der API (openeos-api, /api/public/newsletter/…):
 * - subscribe: { email, topics, locale, consent, website, startedAt } →
 *   immer dieselbe Antwort, egal ob die Adresse neu, offen oder schon
 *   angemeldet ist (verraet nichts ueber die Adresse).
 * - confirm: { token } → { topics, manageToken }
 * - subscription?token= → { kind, topics: [{ topic, subscribed }] }
 * - unsubscribe: { token, topics? } (ohne topics = alle)
 */

/** Themen in der Reihenfolge, in der sie ueberall stehen. */
export const NEWSLETTER_TOPICS = /** @type {const} */ (["releases", "tips", "seasonal"]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN_MAX = 500;

/** @param {unknown} value */
export function isTopic(value) {
  return typeof value === "string" && NEWSLETTER_TOPICS.includes(/** @type {never} */ (value));
}

/**
 * Bekannte Themen ohne Doppelte, in fester Reihenfolge.
 * @param {unknown} list
 */
export function normalizeTopics(list) {
  if (!Array.isArray(list)) return [];
  return NEWSLETTER_TOPICS.filter((topic) => list.includes(topic));
}

/**
 * Pruefung im Browser, bevor etwas rausgeht. Fehlerschluessel statt
 * Texten: die Uebersetzung macht die Komponente.
 * @param {{ email: string, topics: string[] }} input
 * @returns {{ email?: "required" | "invalid", topics?: "required" }}
 */
export function validateSignup({ email, topics }) {
  /** @type {{ email?: "required" | "invalid", topics?: "required" }} */
  const errors = {};
  const trimmed = (email ?? "").trim();
  if (!trimmed) errors.email = "required";
  else if (trimmed.length > 254 || !EMAIL_RE.test(trimmed)) errors.email = "invalid";
  if (normalizeTopics(topics).length === 0) errors.topics = "required";
  return errors;
}

/**
 * Was an /subscribe geht. `consent: true`, weil das Absenden selbst die
 * Einwilligung ist: angehakte Themen (nichts vorausgewaehlt) plus der
 * Einwilligungstext direkt ueber dem Knopf.
 * @param {{ email: string, topics: string[], locale: string, website?: string, startedAt: number }} input
 */
export function buildSubscribePayload({ email, topics, locale, website, startedAt }) {
  return {
    email: email.trim(),
    topics: normalizeTopics(topics),
    locale: locale === "en" ? "en" : "de",
    consent: true,
    website: website ?? "",
    startedAt,
  };
}

/**
 * Token aus der Adresse; Listen (?token=a&token=b) und Ueberlanges
 * gelten als kein Token.
 * @param {unknown} value
 */
export function readToken(value) {
  if (typeof value !== "string") return null;
  const token = value.trim();
  if (!token || token.length > TOKEN_MAX) return null;
  return token;
}

/** `?topic=` aus dem Abmeldelink; nur ein bekanntes Thema. @param {unknown} value */
export function readTopicParam(value) {
  return isTopic(value) ? /** @type {string} */ (value) : null;
}

/**
 * Pfad zur Verwaltung (ohne Sprache — die setzt der Link von next-intl).
 * @param {string} token
 * @param {string | null} [topic]
 */
export function manageHref(token, topic) {
  const params = new URLSearchParams({ token });
  if (topic && isTopic(topic)) params.set("topic", topic);
  return `/newsletter/abmelden?${params.toString()}`;
}

/**
 * Stand je Thema aus der Antwort, immer alle drei in fester Reihenfolge.
 * @param {unknown} list
 * @returns {{ topic: string, subscribed: boolean }[]}
 */
export function topicStates(list) {
  const rows = Array.isArray(list) ? list : [];
  return NEWSLETTER_TOPICS.map((topic) => {
    const row = rows.find((r) => r && typeof r === "object" && r.topic === topic);
    return { topic, subscribed: !!(row && row.subscribed === true) };
  });
}

/** Ist noch irgendein Thema abonniert? @param {{ subscribed: boolean }[]} states */
export function anySubscribed(states) {
  return states.some((s) => s.subscribed);
}

/**
 * Antwort der API einordnen.
 * @param {number} status HTTP-Status (0 = keine Verbindung)
 * @param {any} json
 * @returns {{ ok: true, data: any } | { ok: false, error: "network" | "rateLimit" | "invalidToken" | "validation" | "generic" }}
 */
export function interpretResponse(status, json) {
  if (status >= 200 && status < 300) return { ok: true, data: json?.data ?? null };
  if (status === 0) return { ok: false, error: "network" };
  if (status === 429) return { ok: false, error: "rateLimit" };
  const reason = json?.error?.reason;
  if (reason === "NEWSLETTER_CONFIRM_INVALID" || reason === "NEWSLETTER_TOKEN_INVALID") {
    return { ok: false, error: "invalidToken" };
  }
  if (status === 400) return { ok: false, error: "validation" };
  return { ok: false, error: "generic" };
}
