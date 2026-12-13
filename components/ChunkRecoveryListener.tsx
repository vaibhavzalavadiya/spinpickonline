"use client";

import { useEffect, useState } from "react";
import { FiRefreshCw, FiX } from "react-icons/fi";

const RELOAD_GUARD_KEY = "spinpick_chunk_reload_v1";

function isChunkLoadErrorMessage(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("chunkloaderror") ||
    lower.includes("loading chunk") ||
    lower.includes("failed to fetch dynamically imported module") ||
    lower.includes("importing a module script failed")
  );
}

/**
 * Recovers gracefully when a visitor hits a stale deployment chunk hash,
 * preventing infinite reload loops while preserving localStorage wheel state.
 */
export default function ChunkRecoveryListener() {
  const [showRecoveryBanner, setShowRecoveryBanner] = useState(false);

  useEffect(() => {
    const attemptRecovery = () => {
      try {
        const alreadyRetried = sessionStorage.getItem(RELOAD_GUARD_KEY) === "1";
        if (!alreadyRetried) {
          sessionStorage.setItem(RELOAD_GUARD_KEY, "1");
          window.location.reload();
          return;
        }
      } catch {
        // sessionStorage blocked (e.g. strict privacy mode) — show manual banner
      }
      setShowRecoveryBanner(true);
    };

    const handleError = (event: ErrorEvent) => {
      const msg = String(event?.message || event?.error?.message || "");
      if (isChunkLoadErrorMessage(msg)) {
        attemptRecovery();
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event?.reason;
      const msg = String(reason?.message || reason || "");
      if (isChunkLoadErrorMessage(msg)) {
        attemptRecovery();
      }
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);
    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  if (!showRecoveryBanner) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] w-[calc(100%-2rem)] max-w-md bg-slate-900 text-white rounded-xl shadow-2xl border border-slate-700 px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="text-xs sm:text-sm">
        <p className="font-semibold">A newer version is ready</p>
        <p className="text-slate-300 text-xs">Reload to finish loading interactive wheel controls.</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <FiRefreshCw className="w-3.5 h-3.5" />
          Reload
        </button>
        <button
          type="button"
          onClick={() => setShowRecoveryBanner(false)}
          aria-label="Dismiss update notice"
          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
        >
          <FiX className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
