import type { TrackingSettings } from "@/lib/cmsTypes";

export interface HtmlValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

const VOID_TAGS = new Set(["meta", "link", "base", "br", "hr", "img", "input"]);
const ALLOWED_HEAD_TAGS = new Set([
  "meta",
  "link",
  "script",
  "noscript",
  "style",
]);
const ALLOWED_FOOTER_TAGS = new Set([
  "script",
  "noscript",
  "style",
  "div",
  "span",
  "img",
  "iframe",
]);

export function validateCustomHtmlSnippet(
  snippet: string,
  placement: "head" | "footer" | "body_start" | "body_end"
): HtmlValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const trimmed = (snippet || "").trim();
  if (!trimmed) return { valid: true, errors, warnings };

  // Check balanced <script> ... </script> and <style> ... </style>
  const scriptOpens = (trimmed.match(/<script\b[^>]*>/gi) || []).length;
  const scriptCloses = (trimmed.match(/<\/script>/gi) || []).length;
  if (scriptOpens !== scriptCloses) {
    errors.push(
      `Unbalanced <script> tags (${scriptOpens} opening vs ${scriptCloses} closing).`
    );
  }

  const noscriptOpens = (trimmed.match(/<noscript\b[^>]*>/gi) || []).length;
  const noscriptCloses = (trimmed.match(/<\/noscript>/gi) || []).length;
  if (noscriptOpens !== noscriptCloses) {
    errors.push(
      `Unbalanced <noscript> tags (${noscriptOpens} opening vs ${noscriptCloses} closing).`
    );
  }

  const styleOpens = (trimmed.match(/<style\b[^>]*>/gi) || []).length;
  const styleCloses = (trimmed.match(/<\/style>/gi) || []).length;
  if (styleOpens !== styleCloses) {
    errors.push(
      `Unbalanced <style> tags (${styleOpens} opening vs ${styleCloses} closing).`
    );
  }

  // Strip script/style inner text before checking tag syntax
  const stripped = trimmed
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "<script></script>")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "<style></style>");

  const allowedSet =
    placement === "head" ? ALLOWED_HEAD_TAGS : ALLOWED_FOOTER_TAGS;
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g;
  const stack: string[] = [];
  let match: RegExpExecArray | null;
  let foundAnyTag = false;

  while ((match = tagRegex.exec(stripped)) !== null) {
    foundAnyTag = true;
    const full = match[0];
    const tag = match[1].toLowerCase();
    const isClosing = full.startsWith("</");
    const isSelfClosing = full.endsWith("/>") || VOID_TAGS.has(tag);

    if (!allowedSet.has(tag)) {
      warnings.push(
        `<${tag}> is unusual for ${placement} placement; verify it won't break document structure.`
      );
    }

    if (/\son[a-z]+\s*=/i.test(full)) {
      warnings.push(
        `Inline event handler detected on <${tag}>. Prefer clean scripts over inline handlers.`
      );
    }

    if (isClosing) {
      if (VOID_TAGS.has(tag)) continue;
      const last = stack.pop();
      if (last !== tag) {
        errors.push(
          `Mismatched closing tag </${tag}> (expected ${last ? `</${last}>` : "none"}).`
        );
      }
    } else if (!isSelfClosing) {
      stack.push(tag);
    }
  }

  if (!foundAnyTag) {
    errors.push(
      "Snippet must contain valid HTML tags (e.g., <meta>, <link>, or <script>)."
    );
  }

  if (stack.length > 0) {
    errors.push(`Unclosed HTML tag(s): ${stack.map((t) => `<${t}>`).join(", ")}.`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

export function validateTrackingConfig(tracking: TrackingSettings): {
  valid: boolean;
  errors: string[];
  warnings: string[];
} {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (tracking.gtm.enabled || tracking.gtm.containerId.trim()) {
    if (!/^GTM-[A-Z0-9]+$/i.test(tracking.gtm.containerId.trim())) {
      errors.push('Invalid GTM Container ID. Expected format "GTM-XXXXXXX".');
    }
  }

  if (tracking.ga4.enabled || tracking.ga4.measurementId.trim()) {
    if (!/^G-[A-Z0-9]+$/i.test(tracking.ga4.measurementId.trim())) {
      errors.push('Invalid GA4 Measurement ID. Expected format "G-XXXXXXXXXX".');
    }
  }

  if (tracking.gtm.enabled && tracking.ga4.enabled) {
    warnings.push(
      "Both GTM and direct GA4 are enabled. Make sure GA4 is not also firing inside GTM to avoid double-counting pageviews."
    );
  }

  if (tracking.googleAds.enabled || tracking.googleAds.conversionId.trim()) {
    if (!/^AW-[0-9]+$/i.test(tracking.googleAds.conversionId.trim())) {
      errors.push('Invalid Google Ads Conversion ID. Expected format "AW-123456789".');
    }
  }

  if (tracking.metaPixel.enabled || tracking.metaPixel.pixelId.trim()) {
    if (!/^[0-9]{10,20}$/.test(tracking.metaPixel.pixelId.trim())) {
      errors.push("Invalid Meta Pixel ID. Expected a 10–20 digit numeric ID.");
    }
  }

  for (const tag of tracking.customTags || []) {
    if (tag.code.trim()) {
      const check = validateCustomHtmlSnippet(tag.code, tag.placement);
      if (!check.valid) {
        errors.push(`Custom Tag "${tag.name}": ${check.errors.join(" ")}`);
      }
      for (const w of check.warnings) {
        warnings.push(`Custom Tag "${tag.name}": ${w}`);
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}
