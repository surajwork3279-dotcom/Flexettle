import type { SchemaEntity } from "@/lib/cmsTypes";
import { resolveRenderableSchemas } from "@/lib/seo/schema-validator";

export function JsonLdScripts({
  schemas,
  autoSchemas = [],
}: {
  schemas?: SchemaEntity[] | null;
  autoSchemas?: SchemaEntity[];
}) {
  const payloads = resolveRenderableSchemas(schemas ?? [], autoSchemas);
  if (payloads.length === 0) return null;

  return (
    <>
      {payloads.map((json, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: json }}
        />
      ))}
    </>
  );
}
