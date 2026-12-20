import { defineRouting } from 'next-intl/routing';
import { locales, defaultLocale } from './config';
import { localeCookieSecureInBrowser } from '../lib/locale-cookie.mjs';

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
  // Secure over https; the middleware decides per request. Only ever pass
  // `secure: true`: next-intl writes any boolean attribute as a flag.
  localeCookie: localeCookieSecureInBrowser() ? { secure: true } : {},
});
