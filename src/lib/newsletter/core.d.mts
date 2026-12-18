export type NewsletterTopic = "releases" | "tips" | "seasonal";

export const NEWSLETTER_TOPICS: readonly ["releases", "tips", "seasonal"];

export interface TopicState {
  topic: NewsletterTopic;
  subscribed: boolean;
}

export type NewsletterError = "network" | "rateLimit" | "invalidToken" | "validation" | "generic";

export function isTopic(value: unknown): value is NewsletterTopic;
export function normalizeTopics(list: unknown): NewsletterTopic[];
export function validateSignup(input: { email: string; topics: string[] }): {
  email?: "required" | "invalid";
  topics?: "required";
};
export function buildSubscribePayload(input: {
  email: string;
  topics: string[];
  locale: string;
  website?: string;
  startedAt: number;
}): {
  email: string;
  topics: NewsletterTopic[];
  locale: "de" | "en";
  consent: true;
  website: string;
  startedAt: number;
};
export function readToken(value: unknown): string | null;
export function readTopicParam(value: unknown): NewsletterTopic | null;
export function manageHref(token: string, topic?: string | null): string;
export function topicStates(list: unknown): TopicState[];
export function anySubscribed(states: { subscribed: boolean }[]): boolean;
export function interpretResponse<T = unknown>(
  status: number,
  json: unknown,
): { ok: true; data: T } | { ok: false; error: NewsletterError };
