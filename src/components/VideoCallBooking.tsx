"use client";

import { useState, type FormEvent } from "react";

const TIME_SLOTS = ["9:00 AM", "9:15 AM", "9:30 AM", "9:45 AM"] as const;

export function VideoCallBooking({ id = "contact" }: { id?: string }) {
  const [email, setEmail] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string>("9:00 AM");
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);
    setConfirmation(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmed,
          timeSlot: selectedSlot,
          source: typeof window !== "undefined" ? window.location.pathname : "/",
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your booking request.");
        return;
      }

      setConfirmation(
        data.message ||
          `Request received for ${selectedSlot} IST — our advisory desk will send your invite to ${trimmed}.`
      );
      setEmail("");
    } catch {
      setError(
        "Network error while submitting request. Please try again or reach us on WhatsApp."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id={id} className="bg-light-surface">
      <div className="max-w-7xl mx-auto px-gutter-lg lg:px-page-margin py-section-sm lg:py-section-lg">
        <div className="border border-light-outline-variant rounded-xl p-gutter-xl lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary uppercase tracking-wider">
              15-Minute Advisory Video Call
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance">
              Book a 15-Minute Video Call
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Connect directly with our Japanese or Korean real estate desk.
              Select an available morning slot between 9:00 AM and 10:00 AM IST
              to review your workspace or expat housing requirements.
            </p>
            <div className="pt-gutter-sm flex items-center gap-2 text-body-sm text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-[18px] text-light-primary"
                aria-hidden="true"
              >
                videocam
              </span>
              <span>
                Google Meet or Zoom link sent immediately upon booking
              </span>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 flex flex-col gap-gutter-lg"
          >
            <div className="flex flex-col gap-2">
              <label
                htmlFor="booking-email"
                className="font-label text-label-lg text-light-on-surface"
              >
                Corporate Email Address
              </label>
              <input
                id="booking-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
              />
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-lg text-light-on-surface">
                Select a 15-Minute Time Slot (9:00 AM – 10:00 AM IST)
              </span>
              <div
                role="radiogroup"
                aria-label="15-minute morning time slots"
                className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm"
              >
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlot === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedSlot(slot)}
                      className={
                        active
                          ? "px-3 py-2.5 rounded border border-light-primary bg-light-primary text-light-on-primary font-label text-label-lg tabular-nums transition-colors duration-state-change"
                          : "px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary font-label text-label-lg tabular-nums transition-colors duration-state-change"
                      }
                    >
                      <span>{slot}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-hover disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary transition-colors duration-state-change ease-state-change"
                >
                  <span
                    className="material-symbols-outlined text-[18px]"
                    aria-hidden="true"
                  >
                    calendar_today
                  </span>
                  <span className="font-label text-label-lg">
                    {submitting
                      ? "Submitting Request..."
                      : "Book 15-Minute Video Call"}
                  </span>
                </button>
              </div>

              {confirmation && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-lg bg-light-primary-container text-light-on-primary-container font-body text-body-sm font-medium"
                >
                  {confirmation}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="px-4 py-3 rounded-lg bg-light-error-container text-light-on-error-container font-body text-body-sm font-medium"
                >
                  {error}
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
