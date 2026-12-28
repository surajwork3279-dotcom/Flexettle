import { NextResponse } from "next/server";
import { createInquiry } from "@/lib/db/repositories";

interface PartnerInquiryPayload {
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  note?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PartnerInquiryPayload;
    const fullName =
      typeof body.fullName === "string" ? body.fullName.trim() : "";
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

    const record = await createInquiry({
      inquiryType: "partner",
      fullName,
      email,
      phone,
      note,
    });

    console.info("[flexettle:partner-inquiry]", JSON.stringify(record));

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
      {
        ok: false,
        error: "Invalid request. Please check your details and try again.",
      },
      { status: 400 }
    );
  }
}
