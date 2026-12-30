import { CalBookingEmbed } from "@/components/CalBookingEmbed";

export function VideoCallBooking({
  id = "contact",
  className = "bg-light-surface",
}: {
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} className={className}>
      <div className="max-w-7xl mx-auto px-5 md:px-page-margin py-section-sm lg:py-section-lg">
        <div className="bg-light-surface border border-light-outline-variant rounded-lg p-gutter-xl lg:p-12 flex flex-col gap-gutter-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-lg">
            <div className="max-w-2xl flex flex-col gap-gutter-sm">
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
            </div>
            <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant shrink-0">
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

          <CalBookingEmbed />
        </div>
      </div>
    </section>
  );
}
