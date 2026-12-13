"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import {
  FiX,
  FiCopy,
  FiCheck,
  FiShare2,
  FiLink,
  FiCode,
  FiMonitor,
  FiMail,
  FiSend,
  FiDownload,
  FiExternalLink,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { trackEvent } from "@/lib/analytics";
import { WHEEL_UI_LOCALES, SupportedLocale } from "@/lib/wheel-locales";
import { buildWhatsAppShareUrl } from "@/lib/share-helpers";
import { copyToClipboard } from "@/lib/wheel-utils";
import {
  generateQrCodeMatrix,
  drawQrToCanvas,
  downloadQrPngFromMatrix,
} from "@/lib/qr-code";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl: string;
  embedUrl?: string;
  obsUrl?: string;
  wheelName?: string;
  locale?: SupportedLocale;
  isSharedView?: boolean;
  toolType?: string;
}

export default function ShareModal({
  isOpen,
  onClose,
  shareUrl,
  embedUrl,
  obsUrl,
  wheelName,
  locale = "en",
  isSharedView = false,
  toolType = "wheel",
}: ShareModalProps) {
  const ui = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const [activeTab, setActiveTab] = useState<"link" | "embed" | "obs">("link");
  const [embedDark, setEmbedDark] = useState(false);
  const [embedHeight, setEmbedHeight] = useState<number>(560);
  const [copied, setCopied] = useState(false);
  const [manualCopyNeeded, setManualCopyNeeded] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
  const [showQr, setShowQr] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus?.();
      previousFocusRef.current = null;
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setCopied(false);
      setManualCopyNeeded(false);
      setActiveTab("link");
    }
  }, [isOpen]);

  const qrMatrix = useMemo(() => {
    if (!isOpen || activeTab !== "link" || !shareUrl || !showQr) return null;
    return generateQrCodeMatrix(shareUrl);
  }, [isOpen, activeTab, shareUrl, showQr]);

  useEffect(() => {
    if (qrMatrix && qrCanvasRef.current) {
      drawQrToCanvas(qrCanvasRef.current, qrMatrix, 184);
    }
  }, [qrMatrix]);

  if (!isOpen) return null;

  const resolvedEmbedUrl = embedUrl
    ? embedDark
      ? `${embedUrl}${embedUrl.includes("?") ? "&" : "?"}theme=dark`
      : embedUrl
    : shareUrl;

  const iframeSnippet = `<iframe src="${resolvedEmbedUrl}" width="100%" height="${embedHeight}" style="border:none;border-radius:16px;max-width:720px;width:100%;" title="${(wheelName || "SpinPickOnline Interactive Wheel").replace(/"/g, "&quot;")}" loading="lazy"></iframe>`;

  const currentPayload =
    activeTab === "link"
      ? shareUrl
      : activeTab === "embed"
        ? iframeSnippet
        : obsUrl || resolvedEmbedUrl;

  const handleCopy = async () => {
    setManualCopyNeeded(false);
    const ok = await copyToClipboard(currentPayload);
    if (ok) {
      setCopied(true);
      if (activeTab === "link") {
        trackEvent("share_link_copied", { tool_type: toolType, locale, action: isSharedView ? "recipient_re_share" : "creator_copy" });
        if (isSharedView) {
          trackEvent("shared_wheel_re_shared", { tool_type: toolType, locale, share_method: "copy_link" });
        }
      } else {
        trackEvent("share_embed_copied", { tool_type: toolType, locale, share_method: activeTab });
      }
      setTimeout(() => setCopied(false), 2200);
    } else {
      inputRef.current?.focus();
      inputRef.current?.select();
      setManualCopyNeeded(true);
      trackEvent("share_failed", { tool_type: toolType, locale, error_category: "clipboard_blocked" });
    }
  };

  const handleNativeShare = async () => {
    trackEvent("share_native_opened", { tool_type: toolType, locale });
    try {
      await navigator.share({
        title: wheelName ? `Spin: ${wheelName}` : "Check out my spin wheel!",
        text: "Spin this wheel and try your luck!",
        url: shareUrl,
      });
      if (isSharedView) {
        trackEvent("shared_wheel_re_shared", { tool_type: toolType, locale, share_method: "web_share" });
      }
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      if (name !== "AbortError") {
        await handleCopy();
      }
    }
  };

  const handleDownloadQr = () => {
    if (!qrMatrix) return;
    const ok = downloadQrPngFromMatrix(qrMatrix, "spinpick-wheel-qr.png");
    if (ok) {
      trackEvent("share_qr_downloaded", { tool_type: toolType, locale });
    } else {
      trackEvent("share_failed", { tool_type: toolType, locale, error_category: "qr_download_failed" });
    }
  };

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(
    wheelName ? `${wheelName} — Spin this wheel!` : "Spin this wheel on SpinPickOnline!"
  )}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(
    wheelName ? `Spin wheel: ${wheelName}` : "Interactive Spin Wheel on SpinPickOnline"
  )}&body=${encodeURIComponent(`Open and spin this custom wheel:\n${shareUrl}`)}`;

  const handleInputClick = () => {
    inputRef.current?.select();
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto pointer-events-auto share-modal-enter"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 lg:px-6 lg:py-5 p-4 text-white">
            <div className="flex items-center gap-3 pr-12">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <FiShare2 className="text-xl" />
              </div>
              <div className="min-w-0">
                <h2 id="share-modal-title" className="text-lg font-bold truncate">{ui.shareModalTitle}</h2>
                <p className="text-xs sm:text-sm text-blue-100 truncate">
                  {wheelName ? `"${wheelName}"` : ui.shareModalSubtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-3 end-3 min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors cursor-pointer"
              aria-label={ui.closeLabel}
            >
              <FiX className="text-lg" />
            </button>
          </div>

          {/* Mode Tabs */}
          {(embedUrl || obsUrl) && (
            <div className="flex border-b border-gray-200 bg-gray-50 px-2 pt-1.5 sm:pt-2 gap-1" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "link"}
                onClick={() => { setActiveTab("link"); setCopied(false); setManualCopyNeeded(false); }}
                className={`flex-1 min-h-[36px] sm:min-h-[44px] py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-t-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer border-t border-x focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-[background-color,color] ${activeTab === "link" ? "bg-white text-blue-700 border-gray-200" : "border-transparent text-gray-600 hover:text-gray-900"
                  }`}
              >
                <FiLink className="text-xs shrink-0" /> {ui.shareTabLink}
              </button>
              {embedUrl && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "embed"}
                  onClick={() => { setActiveTab("embed"); setCopied(false); setManualCopyNeeded(false); }}
                  className={`flex-1 min-h-[36px] sm:min-h-[44px] py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-t-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer border-t border-x focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-[background-color,color] ${activeTab === "embed" ? "bg-white text-blue-700 border-gray-200" : "border-transparent text-gray-600 hover:text-gray-900"
                    }`}
                >
                  <FiCode className="text-xs shrink-0" /> {ui.shareTabEmbed}
                </button>
              )}
              {obsUrl && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "obs"}
                  onClick={() => { setActiveTab("obs"); setCopied(false); setManualCopyNeeded(false); }}
                  className={`flex-1 min-h-[36px] sm:min-h-[44px] py-1.5 sm:py-2 px-1.5 sm:px-2 rounded-t-lg text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer border-t border-x focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-[background-color,color] ${activeTab === "obs" ? "bg-white text-blue-700 border-gray-200" : "border-transparent text-gray-600 hover:text-gray-900"
                    }`}
                >
                  <FiMonitor className="text-xs shrink-0" /> {ui.shareTabObs}
                </button>
              )}
            </div>
          )}

          {/* Body */}
          <div className="lg:p-6 p-3.5 sm:p-4 space-y-3 sm:space-y-4">
            {activeTab === "embed" && (
              <div className="space-y-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer min-h-[36px]">
                    <input
                      type="checkbox"
                      checked={embedDark}
                      onChange={(e) => { setEmbedDark(e.target.checked); setCopied(false); }}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600"
                    />
                    {ui.embedDarkLabel}
                  </label>
                  <a
                    href={resolvedEmbedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1"
                  >
                    <span>Preview</span>
                    <FiExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-gray-700">{ui.embedHeightLabel}:</span>
                  <div className="flex gap-1">
                    {[480, 560, 680].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => { setEmbedHeight(h); setCopied(false); }}
                        className={`px-2.5 py-1 rounded-md font-semibold border cursor-pointer transition-colors ${embedHeight === h
                            ? "bg-blue-600 text-white border-blue-600"
                            : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                          }`}
                      >
                        {h}px
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="share-payload-input"
                className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2 flex items-center gap-1.5"
              >
                {activeTab === "link" && <FiLink className="text-sm" />}
                {activeTab === "embed" && <FiCode className="text-sm" />}
                {activeTab === "obs" && <FiMonitor className="text-sm" />}
                {activeTab === "link"
                  ? ui.shareLinkLabel
                  : activeTab === "embed"
                    ? ui.embedCodeLabel
                    : ui.obsUrlLabel}
              </label>
              <input
                id="share-payload-input"
                ref={inputRef}
                type="text"
                readOnly
                value={currentPayload}
                onClick={handleInputClick}
                className="w-full px-3 py-2.5 text-xs sm:text-sm text-gray-800 bg-gray-50 border-2 border-gray-200 rounded-lg focus:border-blue-400 cursor-text select-all font-mono"
              />
              {manualCopyNeeded && (
                <p className="mt-1.5 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5" role="alert">
                  {ui.manualCopyFallback}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className={`w-full min-h-[44px] flex items-center justify-center gap-2.5 py-3 px-5 rounded-xl font-semibold text-sm transition-all cursor-pointer ${copied
                    ? "bg-green-600 text-white shadow-lg shadow-green-200"
                    : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl"
                  } active:scale-[0.98]`}
              >
                {copied ? (
                  <>
                    <FiCheck className="text-lg" />
                    <span>{ui.copiedClipboardBtn}</span>
                  </>
                ) : (
                  <>
                    <FiCopy className="text-lg" />
                    <span>
                      {activeTab === "link"
                        ? ui.copyShareLinkBtn
                        : activeTab === "embed"
                          ? ui.copyEmbedBtn
                          : ui.copyObsBtn}
                    </span>
                  </>
                )}
              </button>

              {activeTab === "link" && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <a
                      href={buildWhatsAppShareUrl(`${wheelName ? `${wheelName} — ` : ""}${shareUrl}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("share_whatsapp_clicked", { tool_type: toolType, locale, share_method: "whatsapp" })}
                      className="min-h-[40px] sm:min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl font-semibold text-xs sm:text-sm bg-emerald-600 hover:bg-emerald-700 text-white transition-all"
                    >
                      <FaWhatsapp className="text-base shrink-0" />
                      <span className="truncate">WhatsApp</span>
                    </a>
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent("share_link_copied", { tool_type: toolType, locale, share_method: "telegram" })}
                      className="min-h-[40px] sm:min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl font-semibold text-xs sm:text-sm bg-sky-600 hover:bg-sky-700 text-white transition-all"
                    >
                      <FiSend className="text-sm shrink-0" />
                      <span className="truncate">{ui.shareTelegramBtn}</span>
                    </a>
                    <a
                      href={emailHref}
                      onClick={() => trackEvent("share_link_copied", { tool_type: toolType, locale, share_method: "email" })}
                      className={`min-h-[40px] sm:min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 px-2.5 sm:px-3 rounded-xl font-semibold text-xs sm:text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 border border-gray-200 transition-all ${!canNativeShare ? "col-span-2 sm:col-span-1" : ""
                        }`}
                    >
                      <FiMail className="text-sm shrink-0" />
                      <span className="truncate">{ui.shareEmailBtn}</span>
                    </a>
                    {canNativeShare && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="sm:col-span-3 min-h-[40px] sm:min-h-[44px] flex items-center justify-center gap-1.5 sm:gap-2.5 py-2 sm:py-2.5 px-2.5 sm:px-5 rounded-xl font-semibold text-xs sm:text-sm bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all cursor-pointer"
                      >
                        <FiShare2 className="text-base sm:text-lg shrink-0" />
                        <span className="truncate">{ui.shareViaBtn}</span>
                      </button>
                    )}
                  </div>

                  {/* Local 100% Private QR Code */}
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-gray-700">{ui.qrCodeHeading}</span>
                      <button
                        type="button"
                        onClick={() => setShowQr((v) => !v)}
                        className="text-xs font-semibold text-blue-700 hover:underline cursor-pointer"
                      >
                        {showQr ? ui.closeLabel : "QR"}
                      </button>
                    </div>
                    {showQr && (
                      qrMatrix ? (
                        <div className="flex flex-col sm:flex-row items-center gap-3 bg-gray-50 rounded-xl p-3 border border-gray-200">
                          <canvas
                            ref={qrCanvasRef}
                            className="rounded-lg border border-gray-200 bg-white shrink-0"
                            aria-label="QR code for shared wheel link"
                          />
                          <div className="flex flex-col items-center sm:items-start gap-2 text-center sm:text-left">
                            <p className="text-xs text-gray-600">{ui.shareModalFooterLink}</p>
                            <button
                              type="button"
                              onClick={handleDownloadQr}
                              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-gray-300 hover:border-blue-400 hover:text-blue-700 text-xs font-semibold text-gray-800 shadow-xs cursor-pointer transition-colors"
                            >
                              <FiDownload className="w-3.5 h-3.5" />
                              <span>{ui.downloadQrBtn}</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg border border-gray-200">
                          {ui.qrTooLongHint}
                        </p>
                      )
                    )}
                  </div>
                </>
              )}
            </div>

            {activeTab !== "link" && (
              <p className="text-xs text-gray-600 text-center">
                {activeTab === "obs" ? ui.shareModalFooterObs : ui.shareModalFooterLink}
              </p>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .share-modal-enter {
          animation: modalSlideIn 0.24s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: scale(0.95) translateY(12px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </>
  );
}
