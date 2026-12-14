"use client";

import { useEffect, useState, type FormEvent } from "react";

export function PartnerInquiryTrigger({
  label = "Partner With Us (Owners & Developers)",
  className = "font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change text-left",
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const handleOpen = () => {
    setError(null);
    setSubmittedMessage(null);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/partner-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          note: note.trim(),
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(data.error || "Could not submit your inquiry. Please try again.");
        return;
      }

      setSubmittedMessage(
        data.message || "Thank you! Your partnership inquiry has been received."
      );
      setFullName("");
      setEmail("");
      setPhone("");
      setNote("");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <button type="button" onClick={handleOpen} className={className}>
        {label}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-modal-title"
          className="fixed inset-0 z-50 bg-light-on-surface/50 flex items-center justify-center p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
        >
          <div className="bg-light-surface border border-light-outline-variant rounded-lg max-w-lg w-full overflow-hidden shadow-ambient flex flex-col">
            <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
                  Associate With Us
                </span>
                <h2
                  id="partner-modal-title"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  Partner With Us
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close partner inquiry form"
                onClick={handleClose}
                className="inline-flex items-center justify-center w-10 h-10 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors duration-state-change shrink-0"
              >
                <span
                  className="material-symbols-outlined text-[20px]"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            {submittedMessage ? (
              <div className="p-6 flex flex-col gap-gutter-md">
                <div className="p-4 rounded-md bg-light-primary-container text-light-on-primary-container font-body text-body-md">
                  {submittedMessage}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center justify-center rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary px-6 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="partner-full-name"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Full Name <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="partner-full-name"
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="partner-email"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Email Address <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="partner-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="partner-phone"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Phone Number <span className="text-light-error">*</span>
                  </label>
                  <input
                    id="partner-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="partner-note"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    Additional Note
                  </label>
                  <textarea
                    id="partner-note"
                    name="note"
                    rows={3}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Share brief details about your property, portfolio, or partnership inquiry..."
                    className="w-full px-3.5 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-body text-body-md placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none transition-colors duration-state-change resize-y"
                  />
                </div>

                {error && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 rounded-md bg-light-error-container text-light-on-error-container font-body text-body-sm"
                  >
                    {error}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center justify-center rounded bg-light-surface hover:border-light-primary hover:text-light-primary text-light-on-surface border border-light-outline-variant px-4 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded bg-light-primary hover:bg-light-primary-hover text-light-on-primary disabled:opacity-60 px-6 py-2.5 min-h-11 font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span>{submitting ? "Submitting..." : "Submit Inquiry"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
