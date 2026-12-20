import type { NextResponse } from "next/server";

export declare const LOCALE_COOKIE_NAME: "NEXT_LOCALE";
export declare function isEncryptedRequest(forwardedProto: string | null, protocol: string): boolean;
export declare function secureLocaleCookie(cookies: NextResponse["cookies"], encrypted: boolean): void;
export declare function localeCookieSecureInBrowser(): boolean;
