export type CurrencyCode = "INR" | "JPY" | "KRW" | "USD" | "AED";

export type FxRatesMap = Record<CurrencyCode, number>;

export interface FxRatesPayload {
  rates: FxRatesMap;
  updatedAt: string;
  source: "live" | "fallback";
}

export const FALLBACK_FX_RATES: FxRatesMap = {
  INR: 1,
  JPY: 1.815,
  KRW: 16.65,
  USD: 0.012,
  AED: 0.044,
};

interface OpenErApiResponse {
  result?: string;
  time_last_update_utc?: string;
  rates?: Record<string, number>;
}

function isValidRate(val: unknown): val is number {
  return typeof val === "number" && Number.isFinite(val) && val > 0;
}

export async function getDailyFxRates(): Promise<FxRatesPayload> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/INR", {
      next: { revalidate: 86400 },
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`FX API status ${res.status}`);
    }

    const data = (await res.json()) as OpenErApiResponse;
    const r = data.rates;

    if (
      !r ||
      !isValidRate(r.JPY) ||
      !isValidRate(r.KRW) ||
      !isValidRate(r.USD) ||
      !isValidRate(r.AED)
    ) {
      throw new Error("Incomplete FX payload");
    }

    return {
      rates: {
        INR: 1,
        JPY: r.JPY,
        KRW: r.KRW,
        USD: r.USD,
        AED: r.AED,
      },
      updatedAt: data.time_last_update_utc || new Date().toUTCString(),
      source: "live",
    };
  } catch {
    return {
      rates: FALLBACK_FX_RATES,
      updatedAt: "Cached reference rate",
      source: "fallback",
    };
  } finally {
    clearTimeout(timeout);
  }
}
