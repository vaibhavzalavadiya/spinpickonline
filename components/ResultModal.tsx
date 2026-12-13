"use client";

import { useEffect, useRef, useState } from "react";
import { FiX, FiCopy, FiShare2, FiSave, FiDownload } from "react-icons/fi";
import { IoSparkles, IoTrophyOutline } from "react-icons/io5";
import { MdOutlineCasino } from "react-icons/md";
import { WHEEL_UI_LOCALES, SupportedLocale } from "@/lib/wheel-locales";
import { copyToClipboard } from "@/lib/wheel-utils";
import { downloadResultCardPng } from "@/lib/share-helpers";
import { trackEvent } from "@/lib/analytics";

interface ResultModalProps {
  result: string;
  onClose: () => void;
  onContinue: () => void;
  onRemove?: () => void;
  onSaveWheel?: () => void;
  onMakeCopy?: () => void;
  isOpen: boolean;
  locale?: SupportedLocale;
  winningColor?: string | null;
  shareWheelUrl?: string;
  isSharedView?: boolean;
  toolType?: string;
}

export default function ResultModal({
  result,
  onClose,
  onContinue,
  onRemove,
  onSaveWheel,
  onMakeCopy,
  isOpen,
  locale = "en",
  winningColor = null,
  shareWheelUrl,
  isSharedView = false,
  toolType = "wheel",
}: ResultModalProps) {
  const ui = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const [copied, setCopied] = useState(false);
  const [copiedHex, setCopiedHex] = useState(false);
  const [includeWheelLink, setIncludeWheelLink] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement>(null);

  const shareMessage =
    includeWheelLink && shareWheelUrl
      ? `🎉 Winner: ${result}\n${shareWheelUrl}`
      : `🎉 Winner: ${result} — SpinPickOnline.com`;

  const copyResult = async () => {
    const ok = await copyToClipboard(includeWheelLink && shareWheelUrl ? shareMessage : result);
    if (ok) {
      setCopied(true);
      trackEvent("result_shared", { tool_type: toolType, locale, share_method: "copy_winner" });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const copyHex = async () => {
    if (!winningColor) return;
    const ok = await copyToClipboard(winningColor);
    if (ok) {
      setCopiedHex(true);
      setTimeout(() => setCopiedHex(false), 2000);
    }
  };

  const shareResult = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "SpinPickOnline Result",
          text: shareMessage,
          ...(includeWheelLink && shareWheelUrl ? { url: shareWheelUrl } : {}),
        });
        trackEvent("result_shared", { tool_type: toolType, locale, share_method: "web_share" });
        return;
      } catch (err) {
        const name = err instanceof Error ? err.name : "";
        if (name === "AbortError") return;
      }
    }
    await copyResult();
  };

  const handleDownloadResultImage = () => {
    // Only displays winner — never includes full participant list for privacy
    const ok = downloadResultCardPng({
      fileName: "spinpick-winner.png",
      badge: "Winner Result",
      title: result,
      lines: winningColor ? [`Color HEX: ${winningColor}`, "Picked with SpinPickOnline"] : ["Selected with SpinPickOnline.com"],
      accentColor: winningColor || "#2563EB",
    });
    if (ok) {
      trackEvent("result_shared", { tool_type: toolType, locale, share_method: "png_winner" });
    }
  };

  // Escape key & focus restoration for WCAG 2.2 AA compliance
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => primaryBtnRef.current?.focus());
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 animate-fade-in"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-modal-title"
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[92vh] overflow-y-auto pointer-events-auto animate-scale-in relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button (44px touch target) */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-2.5 right-2.5 min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 text-white hover:text-white bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full transition-all z-20 cursor-pointer shadow-lg"
            aria-label={ui.closeLabel}
          >
            <FiX className="text-xl" />
          </button>

          {/* Success Header */}
          <div className="relative bg-linear-to-r from-green-500 via-emerald-500 to-green-500 p-4 text-center overflow-hidden">
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full mb-2">
                <IoTrophyOutline className="text-3xl text-white drop-shadow-lg" />
              </div>
              <h2 id="result-modal-title" className="text-lg font-bold text-white drop-shadow-md">
                {ui.winnerHeading}
              </h2>
            </div>
          </div>

          {/* Result Display */}
          <div className="md:p-6 p-4 text-center">
            <div className="mb-4">
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-2">
                {ui.resultSubheading}
              </p>
              <div className="inline-block max-w-full">
                <div className="relative bg-linear-to-r from-pink-100 via-purple-100 to-pink-100 md:px-6 px-4 md:py-3 py-2.5 rounded-xl border-2 border-pink-200 shadow-lg overflow-hidden">
                  <div className="flex items-center justify-center gap-2.5 relative z-10">
                    {winningColor && (
                      <span
                        className="w-6 h-6 rounded-md border border-gray-300 shrink-0 shadow-xs"
                        style={{ backgroundColor: winningColor }}
                        aria-hidden="true"
                      />
                    )}
                    <p className="text-xl sm:text-2xl md:text-3xl font-bold bg-linear-to-r from-pink-600 via-purple-600 to-pink-600 bg-clip-text text-transparent break-words">
                      {result}
                    </p>
                  </div>
                </div>
              </div>

              {winningColor && (
                <div className="mt-2.5 flex items-center justify-center gap-2">
                  <code className="text-xs font-mono bg-gray-100 border border-gray-200 px-2.5 py-1 rounded text-gray-800">
                    {winningColor}
                  </code>
                  <button
                    type="button"
                    onClick={copyHex}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                  >
                    <FiCopy className="w-3 h-3" />
                    <span>{copiedHex ? ui.copiedBtn : "HEX"}</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-center gap-2 mb-3">
              <IoSparkles className="text-yellow-400 text-xl" />
              <IoSparkles className="text-pink-400 text-lg" />
              <IoSparkles className="text-purple-400 text-xl" />
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                ref={primaryBtnRef}
                type="button"
                onClick={onContinue}
                className="w-full min-h-[44px] cursor-pointer md:text-sm text-xs md:px-5 px-4 py-2.5 bg-linear-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-2 text-sm"
              >
                <MdOutlineCasino className="text-lg" />
                <span>{ui.spinAgainBtn}</span>
              </button>

              {onRemove && (
                <button
                  type="button"
                  onClick={onRemove}
                  className="w-full min-h-[44px] cursor-pointer md:text-sm text-xs md:px-5 px-4 py-2.5 bg-linear-to-r from-red-50 to-pink-50 text-red-600 font-semibold rounded-xl hover:from-red-100 hover:to-pink-100 transition-all border-2 border-red-200 hover:border-red-300 flex items-center justify-center gap-2 text-sm"
                >
                  <FiX className="text-base shrink-0" />
                  <span className="truncate">{ui.removeAndContinue(result)}</span>
                </button>
              )}

              {/* Privacy-Safe Winner Sharing Row */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={copyResult}
                  className="w-full min-h-[44px] cursor-pointer px-2 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm active:scale-95"
                >
                  <FiCopy className="text-sm shrink-0" />
                  <span className="truncate">{copied ? ui.copiedBtn : ui.copyBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={shareResult}
                  className="w-full min-h-[44px] cursor-pointer px-2 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm active:scale-95"
                >
                  <FiShare2 className="text-sm shrink-0" />
                  <span className="truncate">{ui.shareResultBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadResultImage}
                  className="w-full min-h-[44px] cursor-pointer px-2 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm active:scale-95"
                >
                  <FiDownload className="text-sm shrink-0" />
                  <span className="truncate">{ui.downloadResultImgBtn}</span>
                </button>
              </div>

              {shareWheelUrl && (
                <label className="flex items-center justify-center gap-2 text-xs text-gray-600 cursor-pointer select-none py-1">
                  <input
                    type="checkbox"
                    checked={includeWheelLink}
                    onChange={(e) => setIncludeWheelLink(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300"
                  />
                  <span>{ui.includeWheelLinkLabel}</span>
                </label>
              )}

              {isSharedView && onMakeCopy && (
                <button
                  type="button"
                  onClick={onMakeCopy}
                  className="w-full min-h-[44px] cursor-pointer text-xs px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <FiCopy className="text-sm" />
                  <span>{ui.makeCopyBtn}</span>
                </button>
              )}

              {onSaveWheel && !isSharedView && (
                <button
                  type="button"
                  onClick={onSaveWheel}
                  className="w-full min-h-[44px] cursor-pointer text-xs px-4 py-2 bg-blue-50/70 hover:bg-blue-100 text-blue-700 border border-blue-200 font-semibold rounded-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <FiSave className="text-sm" />
                  <span>{ui.saveListLocalBtn}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.95) translateY(12px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.2s ease-out; }
        .animate-scale-in { animation: scale-in 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
      `}</style>
    </>
  );
}
