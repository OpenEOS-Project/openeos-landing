import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { locales, defaultLocale } from './i18n/config';
import { isEncryptedRequest, secureLocaleCookie } from './lib/locale-cookie.mjs';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'as-needed',
});

export default function middleware(request: NextRequest) {
  const response = intlMiddleware(request);
  secureLocaleCookie(
    response.cookies,
    isEncryptedRequest(request.headers.get('x-forwarded-proto'), request.nextUrl.protocol),
  );
  return response;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
