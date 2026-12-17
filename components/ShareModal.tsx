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
  FiMoreHorizontal,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { trackEvent } from "@/lib/analytics";
import { WHEEL_UI_LOCALES, SupportedLocale } from "@/lib/wheel-locales";
import { buildWhatsAppShareUrl } from "@/lib/share-helpers";
import { copyToClipboard } from "@/lib/wheel-utils";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import {
  generateQrCodeMatrix,
  drawQrToCanvas,
  downloadQrPngFromMatrix,
} from "@/lib/qr-code";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl: string;
  shareUrlWithResults?: string;
  embedUrl?: string;
  obsUrl?: string;
  wheelName?: string;
  entryCount?: number;
  previewColors?: string[];
  locale?: SupportedLocale;
  isSharedView?: boolean;
  toolType?: string;
}

export default function ShareModal({
  isOpen,
  onClose,
  shareUrl,
  shareUrlWithResults,
  embedUrl,
  obsUrl,
  wheelName,
  entryCount,
  previewColors,
  locale = "en",
  isSharedView = false,
  toolType = "wheel",
}: ShareModalProps) {
  const ui = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const [activeTab, setActiveTab] = useState<"link" | "embed" | "obs">("link");
  const [includeResults, setIncludeResults] = useState(false);
  const [showMoreChannels, setShowMoreChannels] = useState(false);
  const [embedDark, setEmbedDark] = useState(false);
  const [embedHeight, setEmbedHeight] = useState<number>(560);
  const [copied, setCopied] = useState(false);
  const [manualCopyNeeded, setManualCopyNeeded] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);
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
      setShowMoreChannels(false);
      setActiveTab("link");
    }
  }, [isOpen]);

  const activeShareUrl =
    includeResults && shareUrlWithResults ? shareUrlWithResults : shareUrl;

  const qrMatrix = useMemo(() => {
    if (!isOpen || activeTab !== "link" || !activeShareUrl) return null;
    return generateQrCodeMatrix(activeShareUrl);
  }, [isOpen, activeTab, activeShareUrl]);

  useEffect(() => {
    if (qrMatrix && qrCanvasRef.current) {
      drawQrToCanvas(qrCanvasRef.current, qrMatrix, 168);
    }
  }, [qrMatrix]);

  if (!isOpen) return null;

  const resolvedEmbedUrl = embedUrl
    ? embedDark
      ? `${embedUrl}${embedUrl.includes("?") ? "&" : "?"}theme=dark`
      : embedUrl
    : activeShareUrl;

  const iframeSnippet = `<iframe src="${resolvedEmbedUrl}" width="100%" height="${embedHeight}" style="border:none;border-radius:16px;max-width:720px;width:100%;" title="${(wheelName || "SpinPickOnline Interactive Wheel").replace(/"/g, "&quot;")}" loading="lazy"></iframe>`;

  const currentPayload =
    activeTab === "link"
      ? activeShareUrl
      : activeTab === "embed"
        ? iframeSnippet
        : obsUrl || resolvedEmbedUrl;

  const handleCopy = async () => {
    setManualCopyNeeded(false);
    const ok = await copyToClipboard(currentPayload);
    if (ok) {
      setCopied(true);
      if (activeTab === "link") {
        trackEvent("share_link_copied", {
          tool_type: toolType,
          locale,
          action: isSharedView ? "recipient_re_share" : "creator_copy",
        });
        if (isSharedView) {
          trackEvent("shared_wheel_re_shared", {
            tool_type: toolType,
            locale,
            share_method: "copy_link",
          });
        }
      } else {
        trackEvent("share_embed_copied", { tool_type: toolType, locale, share_method: activeTab });
      }
      setTimeout(() => setCopied(false), 2200);
    } else {
      inputRef.current?.focus();
      inputRef.current?.select();
      setManualCopyNeeded(true);
      trackEvent("share_failed", {
        tool_type: toolType,
        locale,
        error_category: "clipboard_blocked",
      });
    }
  };

  const handleNativeShare = async () => {
    trackEvent("share_native_opened", { tool_type: toolType, locale });
    try {
      await navigator.share({
        title: wheelName ? `Spin: ${wheelName}` : "Check out my spin wheel!",
        text: "Spin this wheel and try your luck!",
        url: activeShareUrl,
      });
      if (isSharedView) {
        trackEvent("shared_wheel_re_shared", {
          tool_type: toolType,
          locale,
          share_method: "web_share",
        });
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
      trackEvent("share_failed", {
        tool_type: toolType,
        locale,
        error_category: "qr_download_failed",
      });
    }
  };

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(activeShareUrl)}&text=${encodeURIComponent(
    wheelName ? `${wheelName} — Spin this wheel!` : "Spin this wheel on SpinPickOnline!"
  )}`;
  const emailHref = `mailto:?subject=${encodeURIComponent(
    wheelName ? `Spin wheel: ${wheelName}` : "Interactive Spin Wheel on SpinPickOnline"
  )}&body=${encodeURIComponent(`Open and spin this custom wheel:\n${activeShareUrl}`)}`;

  return (
    <>
      <div
        className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-xs z-[75]"
        onClick={onClose}
      />

      <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
          className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] w-full max-w-[440px] max-h-[92vh] overflow-y-auto pointer-events-auto share-modal-enter"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Clean Compact Top Sheet Header */}
          <div className="px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between border-b border-[#E4E8F2]">
            <h2 id="share-modal-title" className="text-base sm:text-lg font-bold text-[#10132E]">
              {ui.shareWheelTitle}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[36px] min-h-[36px] -mr-1 inline-flex items-center justify-center rounded-xl text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] transition-colors cursor-pointer"
              aria-label={ui.closeLabel}
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <div className="p-3.5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-5 space-y-2.5 sm:space-y-3.5">
            {/* Segmented Mode Tabs */}
            {(embedUrl || obsUrl) && (
              <div
                className="grid grid-cols-3 rounded-xl border border-[#E4E8F2] bg-[#F7F8FC] p-1 gap-1"
                role="tablist"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "link"}
                  onClick={() => {
                    setActiveTab("link");
                    setCopied(false);
                    setManualCopyNeeded(false);
                  }}
                  className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${activeTab === "link"
                      ? "bg-[#245BFF] text-white shadow-xs"
                      : "text-[#59627B] hover:text-[#10132E]"
                    }`}
                >
                  <FiLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span>{ui.shareTabLink}</span>
                </button>
                {embedUrl && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "embed"}
                    onClick={() => {
                      setActiveTab("embed");
                      setCopied(false);
                      setManualCopyNeeded(false);
                    }}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${activeTab === "embed"
                        ? "bg-[#245BFF] text-white shadow-xs"
                        : "text-[#59627B] hover:text-[#10132E]"
                      }`}
                  >
                    <FiCode className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span>{ui.shareTabEmbed}</span>
                  </button>
                )}
                {obsUrl && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "obs"}
                    onClick={() => {
                      setActiveTab("obs");
                      setCopied(false);
                      setManualCopyNeeded(false);
                    }}
                    className={`min-h-[34px] px-1.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-all whitespace-nowrap ${activeTab === "obs"
                        ? "bg-[#245BFF] text-white shadow-xs"
                        : "text-[#59627B] hover:text-[#10132E]"
                      }`}
                  >
                    <FiMonitor className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span>{ui.shareTabObs}</span>
                  </button>
                )}
              </div>
            )}

            {/* Preview Card */}
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-[#59627B] mb-1">{ui.previewLabel}</p>
              <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-2.5 flex items-center gap-2.5">
                <WheelThumbnailSvg colors={previewColors} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-bold text-[#10132E] truncate">
                    {wheelName || ui.wheelNamePlaceholder}
                    {typeof entryCount === "number" ? ` · ${ui.entriesBadge(entryCount)}` : ""}
                  </p>
                </div>
              </div>
            </div>

            {activeTab === "link" && (
              <>
                {/* Include results switch */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs sm:text-sm font-semibold text-[#10132E]">{ui.includeResultsLabel}</p>
                    <p className="text-[11px] sm:text-xs text-[#59627B]">{ui.privacyAnyoneLinkHint}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={includeResults}
                    aria-label={ui.includeResultsLabel}
                    onClick={() => {
                      setIncludeResults((v) => !v);
                      setCopied(false);
                    }}
                    className={`mt-0.5 w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${includeResults ? "bg-[#245BFF]" : "bg-[#CBD5E1]"
                      }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${includeResults ? "translate-x-[22px]" : "translate-x-[2px]"
                        }`}
                    />
                  </button>
                </div>

                {/* URL Box + Side-by-side Copy Link */}
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0 relative">
                    <FiLink className="w-3.5 h-3.5 text-[#59627B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="share-payload-input"
                      ref={inputRef}
                      type="text"
                      readOnly
                      value={currentPayload}
                      onClick={() => inputRef.current?.select()}
                      aria-label={ui.shareLinkLabel}
                      className="w-full min-h-[40px] pl-8 pr-3 py-1.5 text-xs text-[#10132E] bg-[#F7F8FC] border border-[#E4E8F2] rounded-xl font-mono focus:border-[#245BFF] cursor-text select-all"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-xl font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${copied
                        ? "bg-[#059669] text-white"
                        : "bg-[#245BFF] hover:brightness-95 text-white"
                      }`}
                  >
                    {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                    <span>{copied ? ui.copiedBtn : ui.copyLinkShortBtn}</span>
                  </button>
                </div>

                {manualCopyNeeded && (
                  <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2" role="alert">
                    {ui.manualCopyFallback}
                  </p>
                )}

                {/* Quick Channels Row */}
                <div className="grid grid-cols-3 gap-2">
                  <a
                    href={buildWhatsAppShareUrl(`${wheelName ? `${wheelName} — ` : ""}${activeShareUrl}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("share_whatsapp_clicked", {
                        tool_type: toolType,
                        locale,
                        share_method: "whatsapp",
                      })
                    }
                    className="min-h-[38px] px-2 py-1.5 rounded-xl border border-[#E4E8F2] bg-white hover:bg-[#F7F8FC] text-xs font-semibold text-[#10132E] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FaWhatsapp className="w-4 h-4 text-[#059669] shrink-0" />
                    <span className="truncate">WhatsApp</span>
                  </a>
                  <a
                    href={emailHref}
                    onClick={() =>
                      trackEvent("share_link_copied", {
                        tool_type: toolType,
                        locale,
                        share_method: "email",
                      })
                    }
                    className="min-h-[38px] px-2 py-1.5 rounded-xl border border-[#E4E8F2] bg-white hover:bg-[#F7F8FC] text-xs font-semibold text-[#10132E] inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FiMail className="w-4 h-4 text-[#59627B] shrink-0" />
                    <span className="truncate">{ui.shareEmailBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      if (canNativeShare) {
                        handleNativeShare();
                      } else {
                        setShowMoreChannels((v) => !v);
                      }
                    }}
                    className="min-h-[38px] px-2 py-1.5 rounded-xl border border-[#E4E8F2] bg-white hover:bg-[#F7F8FC] text-xs font-semibold text-[#10132E] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <FiMoreHorizontal className="w-4 h-4 text-[#59627B] shrink-0" />
                    <span className="truncate">{ui.moreShortBtn}</span>
                  </button>
                </div>

                {showMoreChannels && (
                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <a
                      href={telegramHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent("share_link_copied", {
                          tool_type: toolType,
                          locale,
                          share_method: "telegram",
                        })
                      }
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <FiSend className="w-3.5 h-3.5" />
                      <span>{ui.shareTelegramBtn}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2] text-[#10132E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FiShare2 className="w-3.5 h-3.5" />
                      <span>{ui.copyLinkShortBtn}</span>
                    </button>
                  </div>
                )}

                {/* Centered QR Code + Download QR */}
                <div className="pt-1 flex flex-col items-center">
                  {qrMatrix ? (
                    <>
                      <div className="p-2 bg-white rounded-2xl border border-[#E4E8F2] shadow-xs">
                        <canvas
                          ref={qrCanvasRef}
                          className="rounded-lg block max-w-[144px] h-auto"
                          aria-label="QR code for shared wheel link"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleDownloadQr}
                        className="mt-2.5 w-full max-w-[220px] min-h-[38px] px-4 py-1.5 rounded-xl bg-white border border-[#245BFF]/35 hover:border-[#245BFF] hover:bg-[#245BFF]/5 text-xs sm:text-sm font-semibold text-[#245BFF] inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                      >
                        <FiDownload className="w-4 h-4" />
                        <span>{ui.downloadQrBtn}</span>
                      </button>
                    </>
                  ) : (
                    <p className="text-xs text-[#59627B] bg-[#F7F8FC] p-3 rounded-xl border border-[#E4E8F2] w-full text-center">
                      {ui.qrTooLongHint}
                    </p>
                  )}
                </div>
              </>
            )}

            {activeTab !== "link" && (
              <div className="space-y-3">
                {activeTab === "embed" && (
                  <div className="space-y-3 bg-[#F7F8FC] p-3.5 rounded-xl border border-[#E4E8F2]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-[#10132E] cursor-pointer min-h-[36px]">
                        <input
                          type="checkbox"
                          checked={embedDark}
                          onChange={(e) => {
                            setEmbedDark(e.target.checked);
                            setCopied(false);
                          }}
                          className="w-4 h-4 rounded border-[#CBD5E1] accent-[#245BFF]"
                        />
                        {ui.embedDarkLabel}
                      </label>
                      <a
                        href={resolvedEmbedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#245BFF] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Preview</span>
                        <FiExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#10132E]">{ui.embedHeightLabel}:</span>
                      <div className="flex gap-1">
                        {[480, 560, 680].map((h) => (
                          <button
                            key={h}
                            type="button"
                            onClick={() => {
                              setEmbedHeight(h);
                              setCopied(false);
                            }}
                            className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer transition-colors ${embedHeight === h
                                ? "bg-[#245BFF] text-white border-[#245BFF]"
                                : "bg-white text-[#59627B] border-[#E4E8F2] hover:text-[#10132E]"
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
                    htmlFor="share-embed-input"
                    className="block text-xs font-semibold text-[#59627B] uppercase tracking-wider mb-1.5"
                  >
                    {activeTab === "embed" ? ui.embedCodeLabel : ui.obsUrlLabel}
                  </label>
                  <input
                    id="share-embed-input"
                    ref={inputRef}
                    type="text"
                    readOnly
                    value={currentPayload}
                    onClick={() => inputRef.current?.select()}
                    className="w-full min-h-[44px] px-3 py-2 text-xs text-[#10132E] bg-[#F7F8FC] border border-[#E4E8F2] rounded-xl font-mono focus:border-[#245BFF] cursor-text select-all"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className={`w-full min-h-[46px] flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-semibold text-sm cursor-pointer transition-all ${copied
                      ? "bg-[#059669] text-white"
                      : "sp-btn-primary text-white shadow-md"
                    }`}
                >
                  {copied ? <FiCheck className="w-4 h-4" /> : <FiCopy className="w-4 h-4" />}
                  <span>
                    {copied
                      ? ui.copiedClipboardBtn
                      : activeTab === "embed"
                        ? ui.copyEmbedBtn
                        : ui.copyObsBtn}
                  </span>
                </button>

                <p className="text-xs text-[#59627B] text-center">
                  {activeTab === "obs" ? ui.shareModalFooterObs : ui.shareModalFooterLink}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .share-modal-enter {
          animation: modalSlideIn 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @keyframes modalSlideIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(10px);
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
