"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FiShare2,
  FiCopy,
  FiCheck,
  FiDownload,
  FiRefreshCw,
  FiSliders,
  FiUsers,
  FiLink,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { copyToClipboard } from "@/lib/wheel-utils";
import { buildWhatsAppShareUrl, downloadResultCardPng } from "@/lib/share-helpers";
import { SITE_CONFIG } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";

interface ToolShareBarProps {
  toolType: string;
  shareUrl: string;
  shareTitle: string;
  resultText: string;
  cardBadge?: string;
  cardTitle?: string;
  cardLines?: string[];
  cardFileName?: string;
  cardAccentColor?: string;
  showDownloadCard?: boolean;
  challengeFriendUrl?: string;
  challengeFriendText?: string;
  replayLabel?: string;
  onReplay?: () => void;
  createOwnHref?: string;
  createOwnLabel?: string;
  privacyNotice?: string;
  onFeedback?: (msg: string, type?: "success" | "error" | "info") => void;
}

export default function ToolShareBar({
  toolType,
  shareUrl,
  shareTitle,
  resultText,
  cardBadge,
  cardTitle,
  cardLines,
  cardFileName = "spinpick-result.png",
  cardAccentColor = "#2563EB",
  showDownloadCard = false,
  challengeFriendUrl,
  challengeFriendText,
  replayLabel = "Replay",
  onReplay,
  createOwnHref = "/wheel",
  createOwnLabel = "Custom Wheel",
  privacyNotice,
  onFeedback,
}: ToolShareBarProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [runtimeOrigin, setRuntimeOrigin] = useState<string>(SITE_CONFIG.url);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.origin) {
      setRuntimeOrigin(window.location.origin);
    }
  }, []);

  const resolveLocalUrl = (canonicalUrl: string) => {
    if (runtimeOrigin === SITE_CONFIG.url) return canonicalUrl;
    return canonicalUrl.startsWith(SITE_CONFIG.url)
      ? `${runtimeOrigin}${canonicalUrl.slice(SITE_CONFIG.url.length)}`
      : canonicalUrl;
  };

  const liveShareUrl = resolveLocalUrl(shareUrl);
  const liveChallengeUrl = resolveLocalUrl(challengeFriendUrl || shareUrl);

  const markCopied = (key: string, msg: string) => {
    setCopiedKey(key);
    onFeedback?.(msg, "success");
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const handleNativeShare = async () => {
    trackEvent("share_click", { tool_type: toolType, share_method: "web_share" });
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: resultText, url: liveShareUrl });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    const ok = await copyToClipboard(`${resultText}\n${liveShareUrl}`);
    if (ok) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "web_share_fallback" });
      markCopied("native", "Result & link copied!");
    }
  };

  const handleCopyLink = async () => {
    trackEvent("share_click", { tool_type: toolType, share_method: "copy_link" });
    const ok = await copyToClipboard(liveShareUrl);
    if (ok) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_link" });
      markCopied("link", "Share link copied!");
    }
  };

  const handleCopyResult = async () => {
    trackEvent("share_click", { tool_type: toolType, share_method: "copy_result" });
    const ok = await copyToClipboard(resultText);
    if (ok) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_result" });
      markCopied("result", "Result copied!");
    }
  };

  const handleChallengeFriend = async () => {
    const textToShare = challengeFriendText || `${resultText}\n${liveChallengeUrl}`;
    trackEvent("share_click", { tool_type: toolType, share_method: "challenge_friend" });

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: challengeFriendText || resultText,
          url: liveChallengeUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    const ok = await copyToClipboard(textToShare);
    if (ok) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "challenge_friend" });
      markCopied("challenge", "Challenge link copied!");
    }
  };

  const handleDownloadCard = () => {
    const ok = downloadResultCardPng({
      fileName: cardFileName,
      badge: cardBadge || "SpinPickOnline",
      title: cardTitle || shareTitle,
      lines: cardLines || resultText.split("\n").slice(0, 6),
      accentColor: cardAccentColor,
    });
    if (ok) {
      trackEvent("result_download", { tool_type: toolType, share_method: "png_card" });
      onFeedback?.("Result image downloaded!", "success");
    } else {
      onFeedback?.("Download unavailable in this browser.", "error");
    }
  };

  const whatsappHref = buildWhatsAppShareUrl(`${resultText}\n${liveShareUrl}`);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-2.5 sm:p-3 shadow-xs space-y-2">
      {privacyNotice && (
        <p className="text-[11px] leading-snug text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
          {privacyNotice}
        </p>
      )}

      {/* Primary compact row (fits cleanly inside mobile width without multi-line bloat) */}
      <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center">
        {challengeFriendUrl ? (
          <button
            type="button"
            onClick={handleChallengeFriend}
            className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {copiedKey === "challenge" ? <FiCheck className="w-3.5 h-3.5" /> : <FiUsers className="w-3.5 h-3.5" />}
            <span className="truncate">{copiedKey === "challenge" ? "Copied" : "Challenge"}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {copiedKey === "native" ? <FiCheck className="w-3.5 h-3.5" /> : <FiShare2 className="w-3.5 h-3.5" />}
            <span>{copiedKey === "native" ? "Copied" : "Share"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCopyResult}
          className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold transition-colors cursor-pointer"
        >
          {copiedKey === "result" ? <FiCheck className="w-3.5 h-3.5 text-emerald-600" /> : <FiCopy className="w-3.5 h-3.5" />}
          <span className="truncate">{copiedKey === "result" ? "Copied" : "Copy Text"}</span>
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("share_click", { tool_type: toolType, share_method: "whatsapp" })}
          className="inline-flex items-center justify-center gap-1 px-2 sm:px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
        >
          <FaWhatsapp className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </a>
      </div>

      {/* Compact secondary utility strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-gray-100 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-blue-700 cursor-pointer"
          >
            {copiedKey === "link" ? <FiCheck className="w-3.5 h-3.5 text-emerald-600" /> : <FiLink className="w-3.5 h-3.5" />}
            <span>{copiedKey === "link" ? "Link Copied" : "Copy Link"}</span>
          </button>

          {showDownloadCard && (
            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-blue-700 cursor-pointer"
            >
              <FiDownload className="w-3.5 h-3.5" />
              <span>Save PNG</span>
            </button>
          )}

          {onReplay && (
            <button
              type="button"
              onClick={() => {
                trackEvent("challenge_replay", { tool_type: toolType });
                onReplay();
              }}
              className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900 cursor-pointer"
            >
              <FiRefreshCw className="w-3 h-3" />
              <span>{replayLabel}</span>
            </button>
          )}
        </div>

        <Link
          href={createOwnHref}
          onClick={() => trackEvent("create_own_wheel", { tool_type: toolType })}
          className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-800"
        >
          <FiSliders className="w-3 h-3" />
          <span>{createOwnLabel}</span>
        </Link>
      </div>
    </div>
  );
}
