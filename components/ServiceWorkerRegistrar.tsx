"use client";

import { useEffect } from "react";
import { isApprovedProductionHost } from "@/lib/analytics";

export default function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      isApprovedProductionHost(window.location.hostname)
    ) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  return null;
}
