"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/lib/analytics";

/**
 * Syncs client-side Next.js App Router route transitions on production hosts only
 * (without sending duplicate GA4 page_view events alongside Enhanced Measurement).
 */
export default function TelemetryRouteTracker() {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname;
      trackPageView(pathname);
    }
  }, [pathname]);

  return null;
}
