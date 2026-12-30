"use client";

import { usePathname } from "next/navigation";

const RAW_WHATSAPP =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919899557876";

const WA_DIGITS = RAW_WHATSAPP.replace(/[^0-9]/g, "") || "919899557876";

const WHATSAPP_HREF = `https://wa.me/${WA_DIGITS}?text=Hi%20there%2C%20I%20want%20to%20know%20about%20your%20services!`;

export function FloatingContactWidget() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <a
      href={WHATSAPP_HREF}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Flexettle on WhatsApp"
      title="Chat on WhatsApp"
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] flex items-center justify-center transition-colors duration-state-change ease-state-change"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        className="w-6 h-6 sm:w-7 sm:h-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.002 3.2C8.94 3.2 3.2 8.94 3.2 16.002c0 2.26.59 4.467 1.712 6.41L3.1 28.9l6.654-1.745a12.74 12.74 0 0 0 6.248 1.635h.005c7.06 0 12.801-5.74 12.801-12.801 0-3.42-1.333-6.635-3.752-9.054A12.72 12.72 0 0 0 16.002 3.2zm0 23.43h-.004a10.6 10.6 0 0 1-5.408-1.482l-.388-.23-3.949 1.036 1.054-3.85-.252-.402a10.58 10.58 0 0 1-1.622-5.66c0-5.857 4.765-10.622 10.625-10.622 2.837 0 5.504 1.106 7.51 3.112a10.56 10.56 0 0 1 3.112 7.515c-.002 5.858-4.767 10.622-10.678 10.622zm5.826-7.956c-.319-.16-1.89-.932-2.183-1.039-.292-.106-.505-.16-.718.16-.213.319-.824 1.039-1.01 1.252-.186.213-.372.24-.691.08-.32-.16-1.348-.497-2.568-1.585-.95-.847-1.591-1.893-1.778-2.212-.186-.32-.02-.493.14-.652.144-.143.32-.372.479-.558.16-.186.213-.319.319-.532.106-.213.053-.399-.027-.558-.08-.16-.718-1.73-.984-2.369-.259-.622-.522-.538-.718-.548l-.612-.01c-.213 0-.558.08-.851.399-.292.319-1.117 1.091-1.117 2.662s1.143 3.088 1.303 3.301c.16.213 2.25 3.435 5.451 4.817.761.329 1.356.525 1.819.672.765.243 1.461.209 2.011.127.614-.092 1.89-.773 2.156-1.519.266-.746.266-1.385.186-1.519-.08-.133-.292-.213-.612-.372z" />
      </svg>
    </a>
  );
}
