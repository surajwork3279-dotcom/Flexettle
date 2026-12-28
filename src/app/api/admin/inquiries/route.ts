import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/adminAuth";
import type { InquiryRecord } from "@/lib/cmsTypes";
import { listInquiries, updateInquiryStatus } from "@/lib/db/repositories";

export async function GET() {
  const auth = await requirePermission("settings.read");
  if (!auth.ok) return auth.response;

  const inquiries = await listInquiries();
  return NextResponse.json({ ok: true, inquiries });
}

export async function PATCH(request: Request) {
  const auth = await requirePermission("settings.write_content");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    id?: string;
    status?: InquiryRecord["status"];
  };
  if (
    !body.id ||
    !body.status ||
    !["new", "reviewed", "contacted", "archived"].includes(body.status)
  ) {
    return NextResponse.json(
      { ok: false, error: "Valid inquiry id and status are required." },
      { status: 400 }
    );
  }
  const ok = await updateInquiryStatus(body.id, body.status);
  if (!ok) {
    return NextResponse.json(
      { ok: false, error: "Inquiry not found." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
