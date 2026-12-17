"use client";

import { useEffect, useRef, useState } from "react";
import { FiX, FiCopy, FiShare2, FiSave, FiDownload, FiPlay } from "react-icons/fi";
import { IoSparkles, IoTrophyOutline } from "react-icons/io5";
import { WHEEL_UI_LOCALES, SupportedLocale } from "@/lib/wheel-locales";
import { copyToClipboard } from "@/lib/wheel-utils";
import { downloadResultCardPng } from "@/lib/share-helpers";
import { trackEvent } from "@/lib/analytics";

interface ResultModalProps {
  result: string;
  onClose: () => void;
  onContinue: () => void;
  onRemove?: () => void;
  onEndDraw?: () => void;
  onSaveWheel?: () => void;
  onMakeCopy?: () => void;
  isOpen: boolean;
  locale?: SupportedLocale;
  winningColor?: string | null;
  shareWheelUrl?: string;
  isSharedView?: boolean;
  toolType?: string;
  // Multi-winner draw metadata (optional for backward compatibility)
  winnerStep?: number;
  totalWinners?: number;
  drawSitOutName?: string | null;
  isDrawComplete?: boolean;
  drawWinnersList?: string[];
}

export default function ResultModal({
  result,
  onClose,
  onContinue,
  onRemove,
  onEndDraw,
  onSaveWheel,
  onMakeCopy,
  isOpen,
  locale = "en",
  winningColor = null,
  shareWheelUrl,
  isSharedView = false,
  toolType = "wheel",
  winnerStep = 1,
  totalWinners = 1,
  drawSitOutName = null,
  isDrawComplete = false,
  drawWinnersList,
}: ResultModalProps) {
  const ui = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const [copied, setCopied] = useState(false);
  const [copiedHex, setCopiedHex] = useState(false);
  const [includeWheelLink, setIncludeWheelLink] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement>(null);

  const isMultiWinnerDraw = totalWinners > 1;
  const sharePayloadText =
    isMultiWinnerDraw && drawWinnersList && drawWinnersList.length > 1 && isDrawComplete
      ? drawWinnersList.map((w, i) => `${i + 1}. ${w}`).join("\n")
      : result;

  const shareMessage =
    includeWheelLink && shareWheelUrl
      ? `🎉 ${sharePayloadText}\n${shareWheelUrl}`
      : `🎉 ${sharePayloadText} — SpinPickOnline.com`;

  const copyResult = async () => {
    const ok = await copyToClipboard(includeWheelLink && shareWheelUrl ? shareMessage : sharePayloadText);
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
    const ok = downloadResultCardPng({
      fileName: "spinpick-winner.png",
      badge: isMultiWinnerDraw ? ui.winnerProgressLabel(winnerStep, totalWinners) : "Winner Result",
      title: result,
      lines: winningColor
        ? [`Color HEX: ${winningColor}`, "Picked with SpinPickOnline"]
        : ["Selected with SpinPickOnline.com"],
      accentColor: winningColor || "#245BFF",
    });
    if (ok) {
      trackEvent("result_shared", { tool_type: toolType, locale, share_method: "png_winner" });
    }
  };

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

  const progressDotCount = Math.min(totalWinners, 8);

  return (
    <>
      <div
        className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-xs z-[75] animate-fade-in"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-modal-title"
          className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] max-w-md w-full max-h-[92vh] overflow-y-auto pointer-events-auto animate-scale-in relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3 right-3 min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] rounded-xl transition-colors z-20 cursor-pointer"
            aria-label={ui.closeLabel}
          >
            <FiX className="text-xl" />
          </button>

          <div className="p-6 pt-8 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 text-center">
            {/* Trophy + Confetti sparkles */}
            <div className="relative inline-flex items-center justify-center mb-3">
              <IoSparkles className="text-[#245BFF] text-lg absolute -left-7 -top-1" aria-hidden="true" />
              <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center shadow-2xs">
                <IoTrophyOutline className="text-3xl text-amber-500" />
              </div>
              <IoSparkles className="text-[#8B2CFF] text-lg absolute -right-7 top-0" aria-hidden="true" />
            </div>

            {/* Step / Heading */}
            <h2 id="result-modal-title" className="text-sm font-semibold text-[#59627B]">
              {isMultiWinnerDraw
                ? isDrawComplete
                  ? `${ui.winnerProgressLabel(winnerStep, totalWinners)} · ${ui.drawCompleteHeading}`
                  : ui.winnerProgressLabel(winnerStep, totalWinners)
                : ui.winnerHeading.replace(/🎉/g, "").trim()}
            </h2>

            {/* Winner Display */}
            <div className="mt-2 mb-3 flex items-center justify-center gap-2.5 px-2">
              {winningColor && (
                <span
                  className="w-7 h-7 rounded-lg border border-[#E4E8F2] shrink-0 shadow-2xs"
                  style={{ backgroundColor: winningColor }}
                  aria-hidden="true"
                />
              )}
              <p className="text-3xl sm:text-4xl font-extrabold text-[#10132E] break-words tracking-tight">
                {result}
              </p>
            </div>

            {winningColor && (
              <div className="mb-3 flex items-center justify-center gap-2">
                <code className="text-xs font-mono bg-[#F7F8FC] border border-[#E4E8F2] px-2.5 py-1 rounded-lg text-[#10132E]">
                  {winningColor}
                </code>
                <button
                  type="button"
                  onClick={copyHex}
                  className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#245BFF]/10 hover:bg-[#245BFF]/15 text-[#245BFF] text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                >
                  <FiCopy className="w-3 h-3" />
                  <span>{copiedHex ? ui.copiedBtn : "HEX"}</span>
                </button>
              </div>
            )}

            {/* Multi-winner Step Dots & Sit-Out Notice */}
            {isMultiWinnerDraw && (
              <div className="mb-4 space-y-2">
                <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
                  {Array.from({ length: progressDotCount }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-2.5 rounded-full transition-all ${
                        idx + 1 < winnerStep
                          ? "w-2.5 bg-[#93C5FD]"
                          : idx + 1 === winnerStep
                            ? "w-2.5 bg-[#245BFF]"
                            : "w-2.5 bg-[#E4E8F2]"
                      }`}
                    />
                  ))}
                  {totalWinners > progressDotCount && (
                    <span className="text-[11px] font-semibold text-[#59627B] ml-1">
                      +{totalWinners - progressDotCount}
                    </span>
                  )}
                </div>
                {drawSitOutName && !isDrawComplete && (
                  <p className="text-xs text-[#59627B]">{ui.sittingOutNote(drawSitOutName)}</p>
                )}
                {isDrawComplete && drawWinnersList && drawWinnersList.length > 1 && (
                  <div className="mt-2 p-2.5 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2] text-left">
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {drawWinnersList.map((w, idx) => (
                        <span
                          key={`${idx}-${w}`}
                          className="text-xs font-semibold text-[#10132E] bg-white px-2.5 py-1 rounded-lg border border-[#E4E8F2]"
                        >
                          {idx + 1}. {w}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Primary & Secondary Draw Controls */}
            <div className="space-y-2.5 mt-4">
              <button
                ref={primaryBtnRef}
                type="button"
                onClick={onContinue}
                className="w-full min-h-[48px] cursor-pointer px-5 py-3 sp-btn-primary text-white text-sm sm:text-base font-bold rounded-xl shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <FiPlay className="w-4 h-4 fill-white" />
                <span>
                  {isMultiWinnerDraw && !isDrawComplete
                    ? ui.drawNextWinnerBtn
                    : ui.spinAgainBtn}
                </span>
              </button>

              {isMultiWinnerDraw && onEndDraw ? (
                <button
                  type="button"
                  onClick={onEndDraw}
                  className="w-full min-h-[46px] cursor-pointer px-4 py-2.5 bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 hover:bg-[#F7F8FC] text-[#10132E] font-semibold rounded-xl transition-all text-sm"
                >
                  {ui.endDrawBtn}
                </button>
              ) : (
                onRemove && (
                  <button
                    type="button"
                    onClick={onRemove}
                    className="w-full min-h-[46px] cursor-pointer px-4 py-2.5 bg-red-50/70 hover:bg-red-100/80 text-[#DC2626] font-semibold rounded-xl transition-all border border-red-200 flex items-center justify-center gap-2 text-sm"
                  >
                    <FiX className="text-base shrink-0" />
                    <span className="truncate">{ui.removeAndContinue(result)}</span>
                  </button>
                )
              )}

              {/* Utility Actions: Copy on top + Share & Save side by side */}
              <div className="pt-1.5 space-y-2">
                <button
                  type="button"
                  onClick={copyResult}
                  className="w-full min-h-[42px] cursor-pointer px-4 py-2 bg-white hover:bg-[#F7F8FC] text-[#10132E] border border-[#E4E8F2] font-medium rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  <FiCopy className="w-4 h-4 text-[#59627B]" />
                  <span>{copied ? ui.copiedBtn : ui.copyResultBtn}</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={shareResult}
                    className="min-h-[42px] cursor-pointer px-3 py-2 bg-white hover:bg-[#F7F8FC] text-[#10132E] border border-[#E4E8F2] font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                  >
                    <FiShare2 className="w-4 h-4 text-[#59627B] shrink-0" />
                    <span className="truncate">{ui.shareResultActionBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadResultImage}
                    className="min-h-[42px] cursor-pointer px-3 py-2 bg-white hover:bg-[#F7F8FC] text-[#10132E] border border-[#E4E8F2] font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                  >
                    <FiDownload className="w-4 h-4 text-[#59627B] shrink-0" />
                    <span className="truncate">{ui.saveImageActionBtn}</span>
                  </button>
                </div>
              </div>

              {shareWheelUrl && (
                <label className="flex items-center justify-center gap-2 text-xs text-[#59627B] cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={includeWheelLink}
                    onChange={(e) => setIncludeWheelLink(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#245BFF] border-[#CBD5E1]"
                  />
                  <span>{ui.includeWheelLinkLabel}</span>
                </label>
              )}

              {isSharedView && onMakeCopy && (
                <button
                  type="button"
                  onClick={onMakeCopy}
                  className="w-full min-h-[44px] cursor-pointer text-xs px-4 py-2 bg-[#F0F7FF] hover:bg-[#E0EEFF] text-[#245BFF] border border-[#C7D2FE] font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <FiCopy className="text-sm" />
                  <span>{ui.makeCopyBtn}</span>
                </button>
              )}

              {onSaveWheel && !isSharedView && (
                <button
                  type="button"
                  onClick={onSaveWheel}
                  className="w-full min-h-[44px] cursor-pointer text-xs px-4 py-2 bg-[#F7F8FC] hover:bg-[#E4E8F2]/60 text-[#10132E] border border-[#E4E8F2] font-semibold rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <FiSave className="text-sm text-[#245BFF]" />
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
          from { opacity: 0; transform: scale(0.96) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.18s ease-out; }
        .animate-scale-in { animation: scale-in 0.22s cubic-bezier(0.22, 1, 0.36, 1); }
      `}</style>
    </>
  );
}
