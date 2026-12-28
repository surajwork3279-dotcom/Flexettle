import { NextResponse, type NextRequest } from "next/server";
import {
  findActiveRedirectByPath,
  incrementRedirectHit,
} from "@/lib/db/repositories";

const BYPASS_PREFIXES = ["/_next", "/api", "/admin", "/images"];
const STATIC_EXT_REGEX =
  /\.(ico|png|jpg|jpeg|webp|svg|gif|avif|css|js|map|woff2?|ttf|txt|xml|json)$/i;

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Forward pathname & metadata headers so Server Components (layout.tsx, not-found.tsx)
  // know the exact path without client-only hacks
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-flexettle-pathname", pathname);
  requestHeaders.set("x-flexettle-search", search || "");
  requestHeaders.set(
    "x-flexettle-referrer",
    request.headers.get("referer") || ""
  );
  requestHeaders.set(
    "x-flexettle-ua",
    request.headers.get("user-agent") || ""
  );

  const isBypass =
    BYPASS_PREFIXES.some((p) => pathname.startsWith(p)) ||
    STATIC_EXT_REGEX.test(pathname);

  if (!isBypass) {
    try {
      const match = await findActiveRedirectByPath(pathname);

      if (match) {
        // Fire-and-forget hit increment
        void incrementRedirectHit(match.id);

        const targetUrl = /^https?:\/\//i.test(match.targetUrl)
          ? match.targetUrl
          : new URL(
              match.targetUrl + (search || ""),
              request.url
            ).toString();

        return NextResponse.redirect(targetUrl, { status: match.statusCode });
      }
    } catch {
      // Never block request rendering if DB temporarily unavailable
    }
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
