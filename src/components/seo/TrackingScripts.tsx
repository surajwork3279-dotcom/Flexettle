import type { TrackingSettings } from "@/lib/cmsTypes";
import { BodyHtmlSnippet, HeadHtmlSnippet } from "./HtmlSnippetRenderer";

export function TrackingHeadScripts({
  tracking,
}: {
  tracking: TrackingSettings;
}) {
  const gtmId = tracking.gtm.enabled ? tracking.gtm.containerId.trim() : "";
  const ga4Id = tracking.ga4.enabled ? tracking.ga4.measurementId.trim() : "";
  const adsId = tracking.googleAds.enabled
    ? tracking.googleAds.conversionId.trim()
    : "";
  const pixelId = tracking.metaPixel.enabled
    ? tracking.metaPixel.pixelId.trim()
    : "";
  const primaryGtagId = ga4Id || adsId;

  const headCustomTags = (tracking.customTags || []).filter(
    (t) => t.enabled && t.placement === "head" && t.code.trim()
  );

  return (
    <>
      {tracking.verification?.googleSiteVerification?.trim() && (
        <meta
          name="google-site-verification"
          content={tracking.verification.googleSiteVerification.trim()}
        />
      )}
      {tracking.verification?.bingSiteVerification?.trim() && (
        <meta
          name="msvalidate.01"
          content={tracking.verification.bingSiteVerification.trim()}
        />
      )}

      {gtmId && (
        <script
          id="flexettle-gtm-head"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
          }}
        />
      )}

      {primaryGtagId && (
        <>
          <script
            async
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(primaryGtagId)}`}
          />
          <script
            id="flexettle-gtag-init"
            dangerouslySetInnerHTML={{
              __html: [
                "window.dataLayer = window.dataLayer || [];",
                "function gtag(){dataLayer.push(arguments);}",
                "gtag('js', new Date());",
                ga4Id ? `gtag('config', '${ga4Id}');` : "",
                adsId ? `gtag('config', '${adsId}');` : "",
              ]
                .filter(Boolean)
                .join("\n"),
            }}
          />
        </>
      )}

      {pixelId && (
        <script
          id="flexettle-meta-pixel"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`,
          }}
        />
      )}

      {headCustomTags.map((tag) => (
        <HeadHtmlSnippet key={tag.id} html={tag.code} />
      ))}
    </>
  );
}

export function TrackingBodyStart({
  tracking,
}: {
  tracking: TrackingSettings;
}) {
  const gtmId = tracking.gtm.enabled ? tracking.gtm.containerId.trim() : "";
  const pixelId = tracking.metaPixel.enabled
    ? tracking.metaPixel.pixelId.trim()
    : "";
  const bodyStartTags = (tracking.customTags || []).filter(
    (t) => t.enabled && t.placement === "body_start" && t.code.trim()
  );

  return (
    <>
      {gtmId && (
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${encodeURIComponent(gtmId)}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
      )}
      {pixelId && (
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            height={1}
            width={1}
            style={{ display: "none" }}
            alt=""
            src={`https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`}
          />
        </noscript>
      )}
      {bodyStartTags.map((tag) => (
        <BodyHtmlSnippet key={tag.id} html={tag.code} />
      ))}
    </>
  );
}

export function TrackingBodyEnd({ tracking }: { tracking: TrackingSettings }) {
  const bodyEndTags = (tracking.customTags || []).filter(
    (t) => t.enabled && t.placement === "body_end" && t.code.trim()
  );
  if (bodyEndTags.length === 0) return null;

  return (
    <>
      {bodyEndTags.map((tag) => (
        <BodyHtmlSnippet key={tag.id} html={tag.code} />
      ))}
    </>
  );
}
