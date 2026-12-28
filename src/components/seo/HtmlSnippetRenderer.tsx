import React from "react";

interface ParsedTag {
  tag: string;
  attrs: Record<string, string | boolean>;
  inner: string;
}

const ATTR_MAP: Record<string, string> = {
  charset: "charSet",
  "http-equiv": "httpEquiv",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  fetchpriority: "fetchPriority",
  class: "className",
  nomodule: "noModule",
};

function parseAttributes(attrStr: string): Record<string, string | boolean> {
  const attrs: Record<string, string | boolean> = {};
  const regex =
    /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(attrStr)) !== null) {
    const rawName = m[1];
    if (!rawName || /^on/i.test(rawName)) continue; // block inline event attributes
    const propName = ATTR_MAP[rawName.toLowerCase()] || rawName;
    const val = m[2] ?? m[3] ?? m[4];
    attrs[propName] = val === undefined ? true : val;
  }
  return attrs;
}

function parseSnippetTags(html: string): ParsedTag[] {
  const out: ParsedTag[] = [];
  const regex =
    /<(script|style|noscript)\b([^>]*)>([\s\S]*?)<\/\1>|<(meta|link)\b([^>]*?)\/?>/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    if (match[1]) {
      out.push({
        tag: match[1].toLowerCase(),
        attrs: parseAttributes(match[2] || ""),
        inner: match[3] || "",
      });
    } else if (match[4]) {
      out.push({
        tag: match[4].toLowerCase(),
        attrs: parseAttributes(match[5] || ""),
        inner: "",
      });
    }
  }
  return out;
}

/**
 * Renders validated custom head tags (<meta>, <link>, <script>, <style>, <noscript>)
 * directly as native React elements inside SSR <head> (zero invalid wrapper divs!).
 */
export function HeadHtmlSnippet({ html }: { html?: string | null }) {
  const trimmed = (html || "").trim();
  if (!trimmed) return null;
  const tags = parseSnippetTags(trimmed);
  if (tags.length === 0) return null;

  return (
    <>
      {tags.map((item, idx) => {
        if (item.tag === "meta") {
          return <meta key={`hm_${idx}`} {...item.attrs} />;
        }
        if (item.tag === "link") {
          return <link key={`hl_${idx}`} {...item.attrs} />;
        }
        if (item.tag === "script") {
          return item.inner ? (
            <script
              key={`hs_${idx}`}
              {...item.attrs}
              dangerouslySetInnerHTML={{ __html: item.inner }}
            />
          ) : (
            <script key={`hs_${idx}`} {...item.attrs} />
          );
        }
        if (item.tag === "style") {
          return (
            <style
              key={`hst_${idx}`}
              {...item.attrs}
              dangerouslySetInnerHTML={{ __html: item.inner }}
            />
          );
        }
        if (item.tag === "noscript") {
          return (
            <noscript
              key={`hns_${idx}`}
              dangerouslySetInnerHTML={{ __html: item.inner }}
            />
          );
        }
        return null;
      })}
    </>
  );
}

/**
 * Renders validated custom footer/body tags inside <body> (public routes only).
 */
export function BodyHtmlSnippet({ html }: { html?: string | null }) {
  const trimmed = (html || "").trim();
  if (!trimmed) return null;
  const tags = parseSnippetTags(trimmed);
  if (tags.length > 0) {
    return <HeadHtmlSnippet html={trimmed} />;
  }
  return <div dangerouslySetInnerHTML={{ __html: trimmed }} />;
}
