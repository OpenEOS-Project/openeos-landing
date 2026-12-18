import {
  buildSubscribePayload,
  interpretResponse,
  type NewsletterError,
  type NewsletterTopic,
  type TopicState,
} from "./core.mjs";

export * from "./core.mjs";

/*
 * Aufrufe an /api/public/newsletter (openeos-api). Die Einordnung der
 * Antworten steht in core.mjs, damit sie getestet ist.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010";
const BASE = `${API_URL}/api/public/newsletter`;

export type Result<T> = { ok: true; data: T } | { ok: false; error: NewsletterError };

async function call<T>(path: string, init?: RequestInit): Promise<Result<T>> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "network" };
  }
  const json = await res.json().catch(() => null);
  return interpretResponse<T>(res.status, json);
}

export function subscribe(input: Parameters<typeof buildSubscribePayload>[0]) {
  return call<{ ok: true }>("/subscribe", {
    method: "POST",
    body: JSON.stringify(buildSubscribePayload(input)),
  });
}

export function confirm(token: string) {
  return call<{ topics: NewsletterTopic[]; manageToken: string }>("/confirm", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
}

export function getSubscription(token: string) {
  return call<{ kind: "account" | "subscriber"; topics: TopicState[] }>(
    `/subscription?token=${encodeURIComponent(token)}`,
  );
}

/** Ohne `topics` meldet die API von allen Themen ab. */
export function unsubscribe(token: string, topics?: NewsletterTopic[]) {
  return call<{ unsubscribed: true; topics: TopicState[] }>("/unsubscribe", {
    method: "POST",
    body: JSON.stringify(topics ? { token, topics } : { token }),
  });
}
