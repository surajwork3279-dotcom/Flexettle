import Link from "next/link";
import { headers } from "next/headers";
import { recordNotFoundHit } from "@/lib/db/repositories";

export default async function NotFound() {
  const h = await headers();
  const pathname = h.get("x-flexettle-pathname") || "";
  const referrer = h.get("x-flexettle-referrer") || h.get("referer") || "";
  const userAgent = h.get("x-flexettle-ua") || h.get("user-agent") || "";

  if (pathname && !pathname.startsWith("/admin")) {
    await recordNotFoundHit({ path: pathname, referrer, userAgent });
  }

  return (
    <main
      id="top"
      className="flex-1 bg-light-surface flex items-center justify-center"
    >
      <div className="max-w-2xl mx-auto px-5 md:px-page-margin py-section-lg text-center flex flex-col items-center gap-gutter-md">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-primary-container text-light-on-primary-container font-mono text-label-md">
          404 · PAGE NOT FOUND
        </span>
        <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
          We couldn&rsquo;t find that page
        </h1>
        <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
          The URL you requested may have moved or is no longer available.
          Explore our verified Gurugram properties, corporate advisory services,
          or connect directly with our advisory desk.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Return Home</span>
          </Link>
          <Link
            href="/properties"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:bg-light-primary-container text-light-primary border border-light-primary px-6 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>Verified Properties</span>
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-5 py-3 min-h-11 font-label text-label-lg transition-colors duration-state-change"
          >
            <span>All Services</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
