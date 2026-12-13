"use client";

import {
  createContext,
  useContext,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import type { AvailabilityMode, PropertyItem } from "@/data/flexettle";
import {
  FALLBACK_FX_RATES,
  type CurrencyCode,
  type FxRatesMap,
  type FxRatesPayload,
} from "@/lib/fxRates";

export type { CurrencyCode };

export const CURRENCIES: { code: CurrencyCode; symbol: string; label: string }[] = [
  { code: "INR", symbol: "₹", label: "Indian Rupee (INR)" },
  { code: "JPY", symbol: "¥", label: "Japanese Yen (JPY)" },
  { code: "KRW", symbol: "₩", label: "Korean Won (KRW)" },
  { code: "USD", symbol: "$", label: "US Dollar (USD)" },
  { code: "AED", symbol: "د.إ", label: "UAE Dirham (AED)" },
];

interface CurrencyContextValue {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  rates: FxRatesMap;
  updatedAt: string;
  source: "live" | "fallback";
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "INR",
  setCurrency: () => {},
  rates: FALLBACK_FX_RATES,
  updatedAt: "Cached reference rate",
  source: "fallback",
});

export function CurrencyProvider({
  children,
  initialFx,
}: {
  children: ReactNode;
  initialFx?: FxRatesPayload;
}) {
  const [currency, setCurrency] = useState<CurrencyCode>("INR");

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        rates: initialFx?.rates ?? FALLBACK_FX_RATES,
        updatedAt: initialFx?.updatedAt ?? "Cached reference rate",
        source: initialFx?.source ?? "fallback",
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}

function getSymbol(currency: CurrencyCode): string {
  return CURRENCIES.find((c) => c.code === currency)?.symbol ?? "";
}

function formatCompactPurchase(
  amountInr: number,
  currency: CurrencyCode,
  rates: FxRatesMap
): string {
  if (currency === "INR") {
    if (amountInr >= 10_000_000) {
      const cr = amountInr / 10_000_000;
      const formatted = Number.isInteger(cr)
        ? String(cr)
        : cr.toFixed(2).replace(/\.?0+$/, "");
      return `₹${formatted} Cr`;
    }
    return `₹${amountInr.toLocaleString("en-IN")}`;
  }

  const rate = rates[currency] || FALLBACK_FX_RATES[currency];
  const converted = amountInr * rate;
  const sym = getSymbol(currency);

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

function formatMonthlyAmount(
  amountInr: number,
  currency: CurrencyCode,
  rates: FxRatesMap
): string {
  if (currency === "INR") {
    return `₹${amountInr.toLocaleString("en-IN")}`;
  }

  const rate = rates[currency] || FALLBACK_FX_RATES[currency];
  const raw = amountInr * rate;
  const sym = getSymbol(currency);

  // Clean real-estate rounding per currency
  let step = 10;
  if (currency === "JPY") step = 1_000;
  else if (currency === "KRW") step = 10_000;
  else if (currency === "AED") step = 50;
  else if (currency === "USD") step = 10;

  const rounded = Math.max(step, Math.round(raw / step) * step);
  return `${sym}${rounded.toLocaleString("en-US")}`;
}

export function getFormattedPropertyPrice(
  property: PropertyItem,
  currency: CurrencyCode,
  mode: AvailabilityMode = "rent",
  rates: FxRatesMap = FALLBACK_FX_RATES
): { display: string; convertible: boolean } {
  const hasFromPrefix = property.priceDisplay.startsWith("From ");
  const prefix = hasFromPrefix ? "From " : "";

  if (mode === "buy") {
    const buyAmount = property.modePrices.buy;
    if (!buyAmount) {
      return { display: "Price on Request", convertible: false };
    }
    return {
      display: `${prefix}${formatCompactPurchase(buyAmount, currency, rates)}`,
      convertible: true,
    };
  }

  if (mode === "managed") {
    const managedAmount = property.modePrices.managed;
    if (!managedAmount) {
      return { display: "Price on Request", convertible: false };
    }
    return {
      display: `${prefix}${formatMonthlyAmount(managedAmount, currency, rates)} / mo`,
      convertible: true,
    };
  }

  // Rent mode: always compute dynamically from INR single source of truth
  const rentAmount = property.modePrices.rent;
  if (!rentAmount) {
    return { display: property.priceDisplay, convertible: false };
  }
  return {
    display: `${prefix}${formatMonthlyAmount(rentAmount, currency, rates)} / mo`,
    convertible: true,
  };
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
  const { currency, setCurrency, rates } = useCurrency();
  const { display, convertible } = getFormattedPropertyPrice(
    property,
    currency,
    mode,
    rates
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
        <>
          <div
            role="group"
            aria-label="Select display currency"
            className="inline-flex items-center gap-1.5"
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
                      ? "min-w-8 min-h-8 px-2 py-1 inline-flex items-center justify-center rounded bg-light-primary text-light-on-primary font-label text-label-md leading-none transition-colors duration-state-change"
                      : "min-w-8 min-h-8 px-2 py-1 inline-flex items-center justify-center rounded border border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary hover:text-light-primary font-label text-label-md leading-none transition-colors duration-state-change"
                  }
                >
                  {item.symbol}
                </button>
              );
            })}
          </div>
          {currency !== "INR" && (
            <span className="font-body text-[11px] leading-4 text-light-on-surface-variant">
              Indicative daily conversion · {mode === "buy" ? "Priced in INR" : "Leases billed in INR"}
            </span>
          )}
        </>
      ) : (
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {mode === "buy"
            ? "Outright Purchase · On Request"
            : "Custom Institutional Quote"}
        </span>
      )}
    </div>
  );
}
