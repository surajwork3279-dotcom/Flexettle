"use client";

import {
  createContext,
  useContext,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { AvailabilityMode, PropertyItem } from "@/data/flexettle";

export type CurrencyCode = "INR" | "JPY" | "KRW" | "USD" | "AED";

export const CURRENCIES: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee (INR)" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen (JPY)" },
  { code: "KRW", symbol: "₩", label: "Korean Won (KRW)" },
  { code: "USD", symbol: "$", label: "US Dollar (USD)" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham (AED)" },
];

const FX_RATES: Record<CurrencyCode, number> = {
  INR: 1,
  JPY: 1.815,
  KRW: 16.65,
  USD: 0.012,
  AED: 0.044,
};

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "INR",
  setCurrency: () => {},
});

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

function formatCompactPurchase(amountInr: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    if (amountInr >= 10_000_000) {
      const cr = amountInr / 10_000_000;
      const formatted = Number.isInteger(cr) ? String(cr) : cr.toFixed(2).replace(/\.?0+$/, "");
      return `₹${formatted} Cr`;
    }
    return `₹${amountInr.toLocaleString("en-IN")}`;
  }

  const converted = amountInr * FX_RATES[currency];
  const sym = CURRENCIES.find((c) => c.code === currency)?.symbol ?? "";

  if (converted >= 1_000_000_000) {
    return `${sym}${(converted / 1_000_000_000).toFixed(2).replace(/\.?0+$/, "")}B`;
  }
  if (converted >= 1_000_000) {
    return `${sym}${(converted / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
  }
  if (converted >= 1_000) {
    return `${sym}${Math.round(converted / 1_000).toLocaleString("en-US")}K`;
  }
  return `${sym}${Math.round(converted).toLocaleString("en-US")}`;
}

function formatMonthlyAmount(amountInr: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    return `₹${amountInr.toLocaleString("en-IN")}`;
  }
  const raw = amountInr * FX_RATES[currency];
  const sym = CURRENCIES.find((c) => c.code === currency)?.symbol ?? "";
  // Clean executive rounding
  const rounded =
    raw >= 100_000
      ? Math.round(raw / 1_000) * 1_000
      : raw >= 10_000
        ? Math.round(raw / 500) * 500
        : Math.round(raw / 10) * 10;
  return `${sym}${rounded.toLocaleString("en-US")}`;
}

export function getFormattedPropertyPrice(
  property: PropertyItem,
  currency: CurrencyCode,
  mode: AvailabilityMode = "rent"
): { display: string; convertible: boolean } {
  const hasFromPrefix = property.priceDisplay.startsWith("From ");
  const prefix = hasFromPrefix ? "From " : "";

  if (mode === "buy") {
    const buyAmount = property.modePrices.buy;
    if (!buyAmount) {
      return { display: "Price on Request", convertible: false };
    }
    return {
      display: `${prefix}${formatCompactPurchase(buyAmount, currency)}`,
      convertible: true,
    };
  }

  if (mode === "managed") {
    const managedAmount = property.modePrices.managed;
    if (!managedAmount) {
      return { display: "Price on Request", convertible: false };
    }
    return {
      display: `${prefix}${formatMonthlyAmount(managedAmount, currency)} / mo`,
      convertible: true,
    };
  }

  // Rent mode: preserve exact curated multiCurrency strings when available
  if (!property.multiCurrency || property.startingPriceInr === "On Request") {
    const rentAmount = property.modePrices.rent;
    if (!rentAmount) {
      return { display: property.priceDisplay, convertible: false };
    }
    return {
      display: `${prefix}${formatMonthlyAmount(rentAmount, currency)} / mo`,
      convertible: true,
    };
  }

  if (currency === "INR") {
    return { display: property.priceDisplay, convertible: true };
  }

  const parts = property.multiCurrency.split(" · ");
  const map: Record<Exclude<CurrencyCode, "INR">, string | undefined> = {
    JPY: parts[0],
    KRW: parts[1],
    USD: parts[2],
    AED: parts[3],
  };

  const converted = map[currency];
  if (!converted) {
    return { display: property.priceDisplay, convertible: true };
  }
  const suffix = property.priceDisplay.endsWith(" / mo") ? " / mo" : "";
  return { display: `${prefix}${converted}${suffix}`, convertible: true };
}

interface PropertyPriceProps {
  property: PropertyItem;
  mode?: AvailabilityMode;
  priceClassName?: string;
  align?: "left" | "right";
}

export function PropertyPrice({
  property,
  mode = "rent",
  priceClassName = "font-headline text-title-lg text-light-on-surface tabular-nums",
  align = "left",
}: PropertyPriceProps) {
  const { currency, setCurrency } = useCurrency();
  const { display, convertible } = getFormattedPropertyPrice(
    property,
    currency,
    mode
  );

  const handleSelect = (
    event: MouseEvent<HTMLButtonElement>,
    code: CurrencyCode
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setCurrency(code);
  };

  return (
    <div
      className={`flex flex-col gap-1 ${
        align === "right" ? "sm:items-end" : "items-start"
      }`}
    >
      <span className={priceClassName}>{display}</span>
      {convertible ? (
        <div
          role="group"
          aria-label="Select display currency"
          className="inline-flex items-center gap-1"
        >
          {CURRENCIES.map((item) => {
            const active = currency === item.code;
            return (
              <button
                key={item.code}
                type="button"
                title={item.label}
                aria-label={item.label}
                aria-pressed={active}
                onClick={(e) => handleSelect(e, item.code)}
                className={
                  active
                    ? "px-1.5 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-label-md leading-none transition-colors duration-state-change"
                    : "px-1.5 py-0.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md leading-none transition-colors duration-state-change"
                }
              >
                {item.symbol}
              </button>
            );
          })}
        </div>
      ) : (
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {mode === "buy" ? "Outright Purchase · On Request" : "Custom Institutional Quote"}
        </span>
      )}
    </div>
  );
}
