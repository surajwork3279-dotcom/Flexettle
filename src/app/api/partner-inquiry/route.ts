import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

interface PartnerInquiryPayload {
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  note?: unknown;
}

interface PartnerInquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  note: string;
  submittedAt: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function persistInquiry(record: PartnerInquiryRecord): Promise<void> {
  const candidates = [
    path.join(process.cwd(), "data", "partner-inquiries.json"),
    path.join("/tmp", "flexettle-partner-inquiries.json"),
  ];

  for (const filePath of candidates) {
    try {
      await mkdir(path.dirname(filePath), { recursive: true });
      let existing: PartnerInquiryRecord[] = [];
      try {
        const raw = await readFile(filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        // File does not exist yet
      }
      existing.unshift(record);
      await writeFile(filePath, JSON.stringify(existing, null, 2) + "\n", "utf8");
      return;
    } catch {
      // Try next writable location
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PartnerInquiryPayload;
    const fullName = typeof body.fullName === "string" ? body.fullName.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim() : "";

    if (!fullName) {
      return NextResponse.json(
        { ok: false, error: "Please enter your full name." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!phone || phone.length < 7) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }

    const record: PartnerInquiryRecord = {
      id: `prt_${Date.now()}`,
      fullName,
      email,
      phone,
      note,
      submittedAt: new Date().toISOString(),
    };

    console.info("[flexettle:partner-inquiry]", JSON.stringify(record));
    await persistInquiry(record);

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        message:
          "Thank you for reaching out. Our partnerships team has received your details and will connect with you shortly.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request. Please check your details and try again." },
      { status: 400 }
    );
  }
}
