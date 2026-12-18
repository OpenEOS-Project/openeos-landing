/** Kontoeinstellungen der App (Reiter „Konto“ mit den Newsletter-Themen). */
export function appSettingsUrl(): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL || 'https://app.openeos.de').replace(/\/+$/, '');
  return `${base}/settings?tab=account`;
}
