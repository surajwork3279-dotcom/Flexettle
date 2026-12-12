import { NextResponse } from "next/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED_SLOTS = new Set(["9:00 AM", "9:15 AM", "9:30 AM", "9:45 AM"]);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface BookingRecord {
  bookingId: string;
  email: string;
  timeSlot: string;
  source: string;
  createdAt: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: unknown;
      timeSlot?: unknown;
      source?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim() : "";
    const timeSlot =
      typeof body.timeSlot === "string" ? body.timeSlot.trim() : "";
    const source =
      typeof body.source === "string" && body.source.trim()
        ? body.source.trim().slice(0, 120)
        : "website";

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid corporate email address." },
        { status: 400 }
      );
    }

    if (!ALLOWED_SLOTS.has(timeSlot)) {
      return NextResponse.json(
        { ok: false, error: "Please select a valid 15-minute morning time slot." },
        { status: 400 }
      );
    }

    const bookingId = `FLX-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const record: BookingRecord = {
      bookingId,
      email,
      timeSlot,
      source,
      createdAt: new Date().toISOString(),
    };

    const dataDir = path.join(process.cwd(), "data");
    const filePath = path.join(dataDir, "bookings.json");
    try {
      await mkdir(dataDir, { recursive: true });
      let existing: BookingRecord[] = [];
      try {
        const raw = await readFile(filePath, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
      existing.push(record);
      await writeFile(filePath, JSON.stringify(existing, null, 2) + "\n", "utf8");
    } catch {
      // Serverless platforms (e.g. Vercel) have a read-only project filesystem;
      // fall back to /tmp and structured server logging so bookings succeed cleanly.
      try {
        const tmpPath = path.join("/tmp", "flexettle-bookings.json");
        let existing: BookingRecord[] = [];
        try {
          const raw = await readFile(tmpPath, "utf8");
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) existing = parsed;
        } catch {
          existing = [];
        }
        existing.push(record);
        await writeFile(tmpPath, JSON.stringify(existing, null, 2) + "\n", "utf8");
      } catch {
        // Ignore filesystem errors on strictly ephemeral runtimes
      }
      console.info("[flexettle-booking]", JSON.stringify(record));
    }

    return NextResponse.json(
      {
        ok: true,
        bookingId,
        email,
        timeSlot,
        message: `Request ${bookingId} received for ${timeSlot} IST — our advisory desk will send your calendar invite to ${email}.`,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Unable to process your booking request right now. Please try again or contact us on WhatsApp.",
      },
      { status: 500 }
    );
  }
}
