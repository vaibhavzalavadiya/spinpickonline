"use client";

export interface AnalyticsParams {
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Push a non-PII product interaction event to GA4 / GTM without blocking UI.
 */
export function trackEvent(eventName: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;

  const cleanParams: Record<string, string | number | boolean> = {
    page_path: window.location.pathname,
  };

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      cleanParams[key] = value;
    }
  }

  try {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, cleanParams);
      return;
    }

    // Standard gtag command shim using IArguments so gtag/js picks it up once initialized
    window.dataLayer = window.dataLayer || [];
    const pushGtagArgs = function (..._args: unknown[]) {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments as unknown as Record<string, unknown>);
    };
    window.gtag = pushGtagArgs;
    pushGtagArgs("event", eventName, cleanParams);
  } catch {
    // Analytics must never interrupt interactive tool flows.
  }
}
