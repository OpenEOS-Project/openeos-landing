export type ContactType =
  | "demo"
  | "contact"
  | "feedback"
  | "feature";

export interface ContactPayload {
  type: ContactType;
  name: string;
  email: string;
  organization?: string;
  message: string;
  website: string;
  startedAt: number;
}

export interface ContactSuccess {
  ok: true;
  message?: string;
}

export interface ContactFailure {
  ok: false;
  status: number;
  message?: string;
  details?: string[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3010";

/**
 * Where the form was sent from — context for the support team (the request
 * becomes a ticket). Only origin and path: query strings may carry tokens.
 */
function pageContext(): { pageUrl?: string; locale?: string } {
  if (typeof window === "undefined") return {};
  const { origin, pathname } = window.location;
  const locale = document.documentElement.lang || undefined;
  return {
    pageUrl: `${origin}${pathname}`.slice(0, 500),
    locale: locale?.slice(0, 10),
  };
}

export async function submitContact(
  payload: ContactPayload,
): Promise<ContactSuccess | ContactFailure> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/public/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, ...pageContext() }),
    });
  } catch {
    return { ok: false, status: 0 };
  }

  const json = await res.json().catch(() => null);

  if (res.ok) {
    return { ok: true, message: json?.data?.message };
  }

  const details = Array.isArray(json?.error?.details)
    ? json.error.details
        .map((d: { message?: string }) => d?.message)
        .filter((m: string | undefined): m is string => Boolean(m))
    : undefined;

  return {
    ok: false,
    status: res.status,
    message: json?.error?.message,
    details,
  };
}
