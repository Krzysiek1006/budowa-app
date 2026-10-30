import { NextResponse, type NextRequest } from "next/server";

/**
 * Szybkie sprawdzenie przed wejściem do panelu: bez ciasteczka sesji od razu do logowania.
 * Właściwa weryfikacja sesji jest w requireUser() przy każdej stronie i akcji.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("budowa_session")) {
    return NextResponse.redirect(new URL("/logowanie", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/panel", "/panel/:path*"],
};
