"use client";

export interface AnalyticsParams {
  [key: string]: string | number | boolean | undefined;
}

export const PRODUCTION_ANALYTICS_HOSTS = new Set<string>([
  "www.spinpickonline.com",
  "spinpickonline.com",
]);

export const CLARITY_PROJECT_ID = "vjueov1f6s";
export const GA4_MEASUREMENT_ID = "G-D4C2689CD1";

const FORBIDDEN_PII_KEYS = new Set<string>([
  "name",
  "names",
  "entry",
  "entries",
  "winner",
  "result",
  "results",
  "wheel_name",
  "wheelname",
  "title",
  "email",
  "url",
  "share_url",
  "shareurl",
  "token",
  "payload",
  "raw",
  "participant",
  "participants",
]);

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    __spinpickTelemetryInitialized?: boolean;
  }
}

/**
 * Determine whether a hostname is an approved production SpinPickOnline domain.
 * Explicitly rejects localhost, 127.0.0.1, [::1], LAN IPs, preview URLs, and *.local.
 */
export function isApprovedProductionHost(hostname?: string | null): boolean {
  if (!hostname) return false;
  const host = hostname.trim().toLowerCase().split(":")[0];
  if (!host) return false;
  return PRODUCTION_ANALYTICS_HOSTS.has(host);
}

/**
 * Determine whether client-side analytics (GA4 + Clarity) are allowed to initialize/send.
 */
export function isProductionTelemetryEnabled(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  hostname?: string | null
): boolean {
  if (nodeEnv !== "production") return false;
  if (typeof window === "undefined") {
    return isApprovedProductionHost(hostname);
  }
  const activeHost = hostname ?? window.location?.hostname;
  if (!isApprovedProductionHost(activeHost)) return false;

  // Reject file:// or staging/preview overrides if flagged explicitly
  if (window.location?.protocol !== "https:" && window.location?.protocol !== "http:") {
    return false;
  }
  return true;
}

/**
 * Privacy-safe entry count bucketing so analytics capture scale without item details.
 */
export function getEntryCountBucket(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "0";
  if (count === 1) return "1";
  if (count <= 5) return "2-5";
  if (count <= 15) return "6-15";
  if (count <= 50) return "16-50";
  return "51+";
}

export function sanitizeAnalyticsParams(params: AnalyticsParams = {}): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    const normalizedKey = key.trim().toLowerCase();
    if (FORBIDDEN_PII_KEYS.has(normalizedKey)) continue;
    if (typeof value === "string") {
      // Never leak URLs with query strings / encoded share payloads
      if (value.includes("?share=") || value.includes("?teams=")) continue;
      clean[key] = value.slice(0, 80);
    } else if (typeof value === "number") {
      if (Number.isFinite(value)) clean[key] = value;
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

/**
 * Push a privacy-safe, production-gated product event to GA4 and optional Clarity custom tags.
 */
export function trackEvent(eventName: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;
  if (!isProductionTelemetryEnabled()) return;

  const cleanParams: Record<string, string | number | boolean> = {
    page_path: window.location.pathname,
    ...sanitizeAnalyticsParams(params),
  };

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, cleanParams);
    } else {
      window.dataLayer = window.dataLayer || [];
      const pushGtagArgs = function () {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments as unknown as Record<string, unknown>);
      };
      window.gtag = pushGtagArgs as (...args: unknown[]) => void;
      window.gtag("event", eventName, cleanParams);
    }

    if (typeof window.clarity === "function") {
      window.clarity("event", eventName);
    }
  } catch {
    // Analytics must never interrupt interactive tool flows.
  }
}

/**
 * Syncs client-side Next.js App Router route transitions with Clarity custom tags
 * without duplicating GA4 page_view events (handled automatically by gtag config + Enhanced Measurement).
 */
export function trackPageView(pathname: string): void {
  if (typeof window === "undefined") return;
  if (!isProductionTelemetryEnabled()) return;

  try {
    if (typeof window.clarity === "function") {
      window.clarity("set", "page_path", pathname.slice(0, 80));
    }
  } catch {
    // Ignore telemetry failures
  }
}
