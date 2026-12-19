"use client";

import { useState, useMemo, useCallback, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import Wheel from "@/components/Wheel";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import ResultModal from "@/components/ResultModal";
import Confetti from "@/components/Confetti";
import dynamic from "next/dynamic";
import Toast from "@/components/Toast";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { WheelEntry } from "@/lib/types";
import { trackEvent } from "@/lib/analytics";
import {
  generateShareUrl,
  generateEmbedUrl,
  decodeWheelFromShare,
  copyToClipboard,
} from "@/lib/wheel-utils";
import {
  FiRotateCcw,
  FiShare2,
  FiVolume2,
  FiVolumeX,
  FiMaximize2,
  FiMinimize2,
  FiX,
} from "react-icons/fi";
import { MdOutlineCasino } from "react-icons/md";
import { IoTrophyOutline } from "react-icons/io5";

const ShareModal = dynamic(
  () =>
    import("@/components/ShareModal").catch(
      () =>
        new Promise<typeof import("@/components/ShareModal")>((res) =>
          setTimeout(res, 300)
        ).then(() => import("@/components/ShareModal"))
    ),
  { ssr: false }
);

type Mode = "yes-no" | "yes-no-maybe";
type SeriesTarget = 1 | 2 | 3; // 1 = Single Spin, 2 = Best of 3, 3 = Best of 5

interface YesNoWheelProps {
  titleSlot?: ReactNode;
}

const YES_COLOR = "#10B981";
const NO_COLOR = "#EF4444";
const MAYBE_COLOR = "#F59E0B";
const MAX_HISTORY = 10;

export default function YesNoWheel({ titleSlot }: YesNoWheelProps) {
  const [mode, setMode] = useState<Mode>("yes-no");
  const [sets, setSets] = useState<number>(2);
  const [seriesTarget, setSeriesTarget] = useState<SeriesTarget>(1);
  const [question, setQuestion] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [seriesWinner, setSeriesWinner] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [yesCount, setYesCount] = useState(0);
  const [noCount, setNoCount] = useState(0);
  const [maybeCount, setMaybeCount] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const confettiTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } =
    useSoundEffects();

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const params = new URLSearchParams(window.location.search);
      const shareToken = params.get("share");
      if (shareToken) {
        const decoded = decodeWheelFromShare(shareToken);
        if (decoded && Array.isArray(decoded.entries) && decoded.entries.length >= 2) {
          const labels = decoded.entries.map((e) => e.label.trim().toUpperCase());
          const hasMaybe = labels.includes("MAYBE");
          const yesSlices = labels.filter((l) => l === "YES").length;
          if (hasMaybe) setMode("yes-no-maybe");
          if (yesSlices >= 1 && yesSlices <= 5) setSets(yesSlices);
          if (decoded.wheelName && decoded.wheelName !== "Yes or No Wheel") {
            setQuestion(decoded.wheelName.slice(0, 90));
          }
          return;
        }
      }
      const q = params.get("q");
      if (q) setQuestion(q.slice(0, 90));
    } catch {
      // Ignore malformed query parameters safely.
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    };
  }, []);

  const entries = useMemo(() => {
    const newEntries: WheelEntry[] = [];
    for (let i = 0; i < sets; i++) {
      newEntries.push({ id: `yes-${i}`, label: "YES", color: YES_COLOR });
      newEntries.push({ id: `no-${i}`, label: "NO", color: NO_COLOR });
      if (mode === "yes-no-maybe") {
        newEntries.push({ id: `maybe-${i}`, label: "MAYBE", color: MAYBE_COLOR });
      }
    }
    return newEntries;
  }, [mode, sets]);

  const totalSpins = yesCount + noCount + (mode === "yes-no-maybe" ? maybeCount : 0);
  const yesPct = totalSpins > 0 ? Math.round((yesCount / totalSpins) * 100) : 0;
  const noPct = totalSpins > 0 ? Math.round((noCount / totalSpins) * 100) : 0;
  const maybePct =
    totalSpins > 0 && mode === "yes-no-maybe"
      ? Math.max(0, 100 - yesPct - noPct)
      : 0;

  const handleSpin = useCallback(() => {
    if (isSpinning) return;
    playClick();
    if (seriesWinner) {
      setYesCount(0);
      setNoCount(0);
      setMaybeCount(0);
      setHistory([]);
      setSeriesWinner(null);
    }
    setResult(null);
    setShowConfetti(false);
    setIsSpinning(true);
    setLiveAnnouncement("Spinning the wheel.");
  }, [isSpinning, playClick, seriesWinner]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showModal || showShareModal) return;
      if (e.code !== "Space" && e.key !== " ") return;
      const target = e.target;
      if (
        target instanceof Element &&
        (target.closest("input, textarea, select, button, a, [contenteditable='true']") ||
          target.getAttribute("role") === "textbox")
      ) {
        return;
      }
      e.preventDefault();
      handleSpin();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSpin, showModal, showShareModal]);

  const handleSegmentTick = useCallback(() => {
    playTick();
  }, [playTick]);

  const handleResult = (val: string) => {
    setResult(val);
    setIsSpinning(false);
    setShowConfetti(true);
    setShowModal(true);
    playWinFanfare();

    const nextYes = yesCount + (val === "YES" ? 1 : 0);
    const nextNo = noCount + (val === "NO" ? 1 : 0);
    const nextMaybe = maybeCount + (val === "MAYBE" ? 1 : 0);
    const nextTotal = nextYes + nextNo + (mode === "yes-no-maybe" ? nextMaybe : 0);

    setYesCount(nextYes);
    setNoCount(nextNo);
    setMaybeCount(nextMaybe);
    setHistory((prev) => [val, ...prev].slice(0, MAX_HISTORY));

    let nextWinner: string | null = null;
    if (seriesTarget > 1) {
      if (nextYes >= seriesTarget) nextWinner = "YES";
      else if (nextNo >= seriesTarget) nextWinner = "NO";
      else if (mode === "yes-no-maybe" && nextMaybe >= seriesTarget) {
        nextWinner = "MAYBE";
      }
      if (nextWinner) setSeriesWinner(nextWinner);
    }

    setLiveAnnouncement(
      nextWinner
        ? `Result: ${val}. ${nextWinner} wins the series. Score: Yes ${nextYes}, No ${nextNo}${
            mode === "yes-no-maybe" ? `, Maybe ${nextMaybe}` : ""
          }.`
        : `Result: ${val}. Total spins: ${nextTotal}. Yes ${nextYes}, No ${nextNo}${
            mode === "yes-no-maybe" ? `, Maybe ${nextMaybe}` : ""
          }.`
    );

    trackEvent("tool_action", {
      tool_type: "yes_no_wheel",
      mode,
      series_target: seriesTarget,
      outcome: val,
    });

    if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
    confettiTimerRef.current = setTimeout(() => setShowConfetti(false), 4000);
  };

  const resetCounts = () => {
    if (totalSpins === 0 && !seriesWinner && history.length === 0) return;
    playClick();
    setYesCount(0);
    setNoCount(0);
    setMaybeCount(0);
    setHistory([]);
    setSeriesWinner(null);
    setLiveAnnouncement("Results reset to zero.");
  };

  const toggleFullscreen = async () => {
    playClick();
    try {
      if (!document.fullscreenElement && stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      setToast({ message: "Fullscreen is not available here", type: "info" });
    }
  };

  const shareWheel = async () => {
    playClick();
    const url = generateShareUrl(
      entries,
      question.trim() || "Yes or No Wheel",
      result ? [result] : [],
      "/yes-no-wheel"
    );
    if (!url) {
      setToast({ message: "Failed to generate share link", type: "error" });
      return;
    }
    setShareUrl(url);
    setEmbedUrl(
      generateEmbedUrl(entries, {
        wheelName: question.trim() || "Yes or No Wheel",
      })
    );
    setShowShareModal(true);
    const copied = await copyToClipboard(url);
    if (copied) {
      setToast({ message: "Share link copied!", type: "success" });
    }
  };

  const seriesLabel =
    seriesTarget === 2
      ? "Best of 3 · First to 2"
      : seriesTarget === 3
        ? "Best of 5 · First to 3"
        : null;

  const spinLabel = isSpinning
    ? "Spinning..."
    : seriesWinner
      ? "Start New Series"
      : "Spin the wheel";

  const canReset = totalSpins > 0 || Boolean(seriesWinner);

  return (
    <div className="w-full mx-auto" data-spinpick-wheel-workspace="true">
      <Confetti isActive={showConfetti} />

      {/* Screen-reader live region for spin results & state changes */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Top Workspace Header Bar: Title Slot on left + Mobile [Sound/FS] or Desktop [Share] on right */}
      <div className="flex items-center justify-between gap-2 mb-2.5 sm:mb-4 lg:mb-5">
        <div className="min-w-0 flex-1">{titleSlot}</div>

        {/* Mobile Quick Stage Audio / Fullscreen Icons (44px accessible touch targets) */}
        <div className="lg:hidden flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-pressed={!isMuted}
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
            className="min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center text-[#10132E] hover:bg-white border border-transparent hover:border-[#E4E8F2] cursor-pointer transition-colors"
          >
            {isMuted ? (
              <FiVolumeX className="w-5 h-5" />
            ) : (
              <FiVolume2 className="w-5 h-5 text-[#245BFF]" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-pressed={isFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="min-w-[44px] min-h-[44px] rounded-xl inline-flex items-center justify-center text-[#10132E] hover:bg-white border border-transparent hover:border-[#E4E8F2] cursor-pointer transition-colors"
          >
            {isFullscreen ? (
              <FiMinimize2 className="w-5 h-5" />
            ) : (
              <FiMaximize2 className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Desktop Header Share Action */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={shareWheel}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] font-semibold text-sm inline-flex items-center gap-2 shadow-2xs cursor-pointer transition-all"
          >
            <FiShare2 className="w-4 h-4 text-[#59627B]" />
            <span>Share Link</span>
          </button>
        </div>
      </div>

      {/* Two-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] xl:grid-cols-[1.16fr_1fr] gap-3 sm:gap-5 lg:gap-6 items-start">
        {/* LEFT CARD: Wheel Stage (+ inline live score & quick Reset/Share bar on mobile!) */}
        <div className="flex flex-col items-center">
          <div
            ref={stageRef}
            className={`w-full rounded-2xl border border-[#E4E8F2] bg-white text-[#10132E] shadow-[0_2px_14px_rgba(16,19,46,0.05)] p-2.5 sm:p-5 ${
              isFullscreen ? "flex flex-col items-center justify-center min-h-screen" : ""
            }`}
          >
            {/* Desktop Top Utility Row inside Wheel Card */}
            <div className="hidden lg:flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                {seriesLabel && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#245BFF]/10 text-[#245BFF] text-xs font-semibold">
                    <IoTrophyOutline className="w-3.5 h-3.5 shrink-0" />
                    <span>{seriesLabel}</span>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-pressed={!isMuted}
                  aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
                  title={isMuted ? "Unmute sounds" : "Mute sounds"}
                  className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer transition-colors"
                >
                  {isMuted ? (
                    <FiVolumeX className="w-4 h-4" />
                  ) : (
                    <FiVolume2 className="w-4 h-4 text-[#245BFF]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-pressed={isFullscreen}
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                  title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
                  className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer transition-colors"
                >
                  {isFullscreen ? (
                    <FiMinimize2 className="w-4 h-4" />
                  ) : (
                    <FiMaximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {question.trim() && (
              <p className="mx-auto mb-2 px-3.5 py-1 rounded-full bg-[#F0F7FF] border border-[#DCE8FA] text-xs sm:text-sm font-semibold text-[#245BFF] text-center max-w-md truncate">
                “{question.trim()}”
              </p>
            )}

            {/* Mobile Series Badge */}
            {seriesLabel && !isFullscreen && (
              <div className="lg:hidden flex justify-center mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#245BFF]/10 text-[#245BFF] text-[11px] font-semibold">
                  <IoTrophyOutline className="w-3.5 h-3.5 shrink-0" />
                  <span>{seriesLabel}</span>
                </span>
              </div>
            )}

            {/* Wheel Canvas (compact max-w on mobile so score + controls peek above the fold) */}
            <div className="relative w-full max-w-[300px] sm:max-w-[400px] lg:max-w-[450px] mx-auto">
              <Wheel
                entries={entries}
                onResult={handleResult}
                isSpinning={isSpinning}
                result={result}
                showButton={false}
                onSpinRequest={handleSpin}
                onSegmentTick={handleSegmentTick}
              />
            </div>

            {/* Mobile Compact Live Score Strip + Thumb-Friendly Reset/Share Row */}
            {!isFullscreen && (
              <div className="lg:hidden mt-2.5 border-t border-[#E4E8F2]">
                {/* Live Score Row */}
                <div
                  role="region"
                  aria-label="Live results scoreboard"
                  className={`grid ${
                    mode === "yes-no-maybe" ? "grid-cols-3" : "grid-cols-2"
                  } divide-x divide-[#E4E8F2] py-2`}
                >
                  <div className="flex items-center justify-center gap-1.5 px-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-[#059669] uppercase tracking-wide">
                      YES
                    </span>
                    <span className="text-base font-extrabold text-[#10132E] tabular-nums">
                      {yesCount}
                    </span>
                    {totalSpins > 0 && (
                      <span className="text-[10px] font-semibold text-[#59627B] tabular-nums">
                        {yesPct}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-1.5 px-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] shrink-0" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-[#DC2626] uppercase tracking-wide">
                      NO
                    </span>
                    <span className="text-base font-extrabold text-[#10132E] tabular-nums">
                      {noCount}
                    </span>
                    {totalSpins > 0 && (
                      <span className="text-[10px] font-semibold text-[#59627B] tabular-nums">
                        {noPct}%
                      </span>
                    )}
                  </div>

                  {mode === "yes-no-maybe" && (
                    <div className="flex items-center justify-center gap-1.5 px-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0" aria-hidden="true" />
                      <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">
                        MBY
                      </span>
                      <span className="text-base font-extrabold text-[#10132E] tabular-nums">
                        {maybeCount}
                      </span>
                      {totalSpins > 0 && (
                        <span className="text-[10px] font-semibold text-[#59627B] tabular-nums">
                          {maybePct}%
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Utility Row: Reset | Share Link */}
                <div className="grid grid-cols-2 divide-x divide-[#E4E8F2] border-t border-[#E4E8F2]">
                  <button
                    type="button"
                    onClick={resetCounts}
                    disabled={!canReset}
                    title={canReset ? "Reset scoreboard" : "No spins to reset yet"}
                    className="min-h-[38px] py-1 px-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#10132E] hover:text-[#245BFF] cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <FiRotateCcw className="w-3.5 h-3.5 text-[#59627B]" />
                    <span>Reset{totalSpins > 0 ? ` (${totalSpins})` : ""}</span>
                  </button>

                  <button
                    type="button"
                    onClick={shareWheel}
                    className="min-h-[38px] py-1 px-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#10132E] hover:text-[#245BFF] cursor-pointer transition-colors"
                  >
                    <FiShare2 className="w-3.5 h-3.5 text-[#59627B]" />
                    <span>Share Link</span>
                  </button>
                </div>
              </div>
            )}

            {/* Fullscreen Action Controls */}
            {isFullscreen && (
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={isSpinning}
                  className="min-h-[48px] px-7 py-3 sp-btn-primary text-white text-base font-bold rounded-xl shadow-lg cursor-pointer disabled:opacity-70"
                >
                  {spinLabel}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="min-h-[48px] px-5 py-3 bg-white border border-[#E4E8F2] text-[#10132E] font-semibold rounded-xl hover:bg-[#F7F8FC] cursor-pointer text-sm"
                >
                  Exit fullscreen
                </button>
              </div>
            )}

            {/* Desktop Primary Spin Action */}
            {!isFullscreen && (
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="hidden lg:flex mt-3.5 w-full min-h-[42px] px-5 py-2.5 sp-btn-primary text-white font-bold text-base rounded-xl shadow-md hover:shadow-lg active:scale-[0.99] transition-all items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                <MdOutlineCasino
                  className={`text-xl ${isSpinning ? "animate-spin" : ""}`}
                />
                <span>{spinLabel}</span>
              </button>
            )}
          </div>

          {/* Bounded Display Ad below wheel (Desktop only — hidden on mobile) */}
          <div className="hidden lg:block w-full max-w-xl mt-5">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* RIGHT CARD: Scoreboard (Desktop) + Accessible Quick Controls (All Viewports) + Bottom Spin CTA (Mobile) */}
        <div className="rounded-2xl border border-[#E4E8F2] bg-white shadow-[0_2px_14px_rgba(16,19,46,0.05)] overflow-hidden">
          {/* Desktop Scoreboard Header (mobile already displays live score directly under wheel) */}
          <div className="hidden lg:flex px-5 py-3 border-b border-[#E4E8F2] items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-bold text-[#10132E] truncate">
                {seriesTarget > 1
                  ? `Best of ${seriesTarget === 2 ? "3" : "5"} Scoreboard`
                  : "Results"}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F1F5FF] text-[#245BFF] text-xs font-semibold tabular-nums shrink-0">
                {totalSpins} {totalSpins === 1 ? "spin" : "spins"}
              </span>
            </div>
            <button
              type="button"
              onClick={resetCounts}
              disabled={!canReset}
              title={canReset ? "Reset scoreboard" : "No spins to reset yet"}
              className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="p-3 sm:p-5 space-y-3 sm:space-y-4">
            {/* Series Winner Banner (Mobile + Desktop) */}
            {seriesWinner && (
              <div
                role="status"
                className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2"
              >
                <span className="text-xs sm:text-sm font-bold text-emerald-900 flex items-center gap-1.5">
                  <IoTrophyOutline className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>
                    Series winner: {seriesWinner} (first to {seriesTarget})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={resetCounts}
                  className="text-xs font-semibold text-[#245BFF] hover:underline whitespace-nowrap cursor-pointer min-h-[32px] px-1"
                >
                  New series
                </button>
              </div>
            )}

            {/* Desktop Score Tiles */}
            <div
              className={`hidden lg:grid ${
                mode === "yes-no-maybe" ? "grid-cols-3" : "grid-cols-2"
              } gap-3`}
            >
              <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-3 text-center border-b-[3px] border-b-[#10B981]">
                <div className="text-3xl font-extrabold text-[#10132E] tabular-nums leading-tight">
                  {yesCount}
                </div>
                <div className="text-[11px] font-bold text-[#059669] uppercase tracking-wider mt-0.5">
                  YES{totalSpins > 0 ? ` · ${yesPct}%` : ""}
                </div>
              </div>

              <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-3 text-center border-b-[3px] border-b-[#EF4444]">
                <div className="text-3xl font-extrabold text-[#10132E] tabular-nums leading-tight">
                  {noCount}
                </div>
                <div className="text-[11px] font-bold text-[#DC2626] uppercase tracking-wider mt-0.5">
                  NO{totalSpins > 0 ? ` · ${noPct}%` : ""}
                </div>
              </div>

              {mode === "yes-no-maybe" && (
                <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-3 text-center border-b-[3px] border-b-[#F59E0B]">
                  <div className="text-3xl font-extrabold text-[#10132E] tabular-nums leading-tight">
                    {maybeCount}
                  </div>
                  <div className="text-[11px] font-bold text-amber-700 uppercase tracking-wider mt-0.5">
                    MAYBE{totalSpins > 0 ? ` · ${maybePct}%` : ""}
                  </div>
                </div>
              )}
            </div>

            {/* Recent Spin History Strip (Mobile + Desktop once spun) */}
            {history.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <span className="text-[11px] font-semibold text-[#59627B] uppercase tracking-wider shrink-0 mr-0.5">
                  Recent
                </span>
                {history.map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      item === "YES"
                        ? "bg-emerald-50 text-[#059669] border border-emerald-200"
                        : item === "NO"
                          ? "bg-red-50 text-[#DC2626] border border-red-200"
                          : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}

            {/* Quick Accessible Controls (1-tap choices FIRST, optional question BELOW) */}
            <div className="lg:border-t lg:border-[#E4E8F2] lg:pt-4 space-y-2.5 sm:space-y-4">
              {/* Answer Format */}
              <div>
                <span
                  id="yesno-format-label"
                  className="block text-xs font-semibold text-[#59627B] mb-1 sm:mb-1.5"
                >
                  Answer format
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="yesno-format-label"
                  className="grid grid-cols-2 gap-1 sm:gap-1.5 p-0.5 sm:p-1 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2]"
                >
                  {(
                    [
                      { id: "yes-no", label: "YES / NO" },
                      { id: "yes-no-maybe", label: "YES / NO / MAYBE" },
                    ] as const
                  ).map((item) => {
                    const selected = mode === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setMode(item.id);
                          setSeriesWinner(null);
                          playClick();
                          setLiveAnnouncement(`Switched to ${item.label}.`);
                        }}
                        className={`min-h-[38px] sm:min-h-[42px] px-2 py-1 sm:py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                          selected
                            ? "bg-white text-[#245BFF] border border-[#E4E8F2] shadow-2xs"
                            : "text-[#59627B] hover:text-[#10132E] border border-transparent"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Decision Mode */}
              <div>
                <span
                  id="yesno-mode-label"
                  className="block text-xs font-semibold text-[#59627B] mb-1 sm:mb-1.5"
                >
                  Decision mode
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="yesno-mode-label"
                  className="grid grid-cols-3 gap-1 sm:gap-1.5 p-0.5 sm:p-1 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2]"
                >
                  {(
                    [
                      { val: 1, label: "Single" },
                      { val: 2, label: "Best of 3" },
                      { val: 3, label: "Best of 5" },
                    ] as const
                  ).map((item) => {
                    const selected = seriesTarget === item.val;
                    return (
                      <button
                        key={item.val}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setSeriesTarget(item.val);
                          setSeriesWinner(null);
                          playClick();
                          setLiveAnnouncement(`Decision mode set to ${item.label}.`);
                        }}
                        className={`min-h-[38px] sm:min-h-[42px] px-2 py-1 sm:py-1.5 rounded-lg text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                          selected
                            ? "bg-white text-[#245BFF] border border-[#E4E8F2] shadow-2xs"
                            : "text-[#59627B] hover:text-[#10132E] border border-transparent"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wheel Segments Multiplier */}
              <div>
                <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                  <span
                    id="yesno-segments-label"
                    className="text-xs font-semibold text-[#59627B]"
                  >
                    Wheel segments
                  </span>
                  <span className="text-[11px] font-medium text-[#59627B] tabular-nums">
                    {entries.length} slices
                  </span>
                </div>
                <div
                  role="radiogroup"
                  aria-labelledby="yesno-segments-label"
                  className="grid grid-cols-5 gap-1.5"
                >
                  {[1, 2, 3, 4, 5].map((num) => {
                    const selected = sets === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={`${num} sets (${num * (mode === "yes-no-maybe" ? 3 : 2)} slices)`}
                        onClick={() => {
                          setSets(num);
                          playClick();
                        }}
                        className={`min-h-[38px] sm:min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer tabular-nums ${
                          selected
                            ? "bg-[#245BFF] text-white border-[#245BFF] shadow-2xs"
                            : "bg-white text-[#10132E] border-[#E4E8F2] hover:border-[#245BFF]/40"
                        }`}
                      >
                        {num}x
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Question Input */}
              <div>
                <label
                  htmlFor="yesno-question"
                  className="block text-xs font-semibold text-[#59627B] mb-1 sm:mb-1.5"
                >
                  Your question (optional)
                </label>
                <div className="relative">
                  <input
                    id="yesno-question"
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., Should we order pizza tonight?"
                    maxLength={90}
                    className="w-full min-h-[38px] sm:min-h-[42px] px-3 sm:px-3.5 pr-9 sm:pr-10 py-1.5 sm:py-2 text-base sm:text-sm text-[#10132E] bg-white border border-[#E4E8F2] rounded-xl focus:border-[#245BFF] transition-colors"
                  />
                  {question && (
                    <button
                      type="button"
                      onClick={() => setQuestion("")}
                      aria-label="Clear question"
                      className="absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-lg inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
                    >
                      <FiX className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Mobile Bottom Spin Button (thumb-friendly primary action at bottom of card) */}
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning}
                className="lg:hidden w-full min-h-[38px] px-5 py-2 sp-btn-primary text-white font-bold text-sm rounded-xl shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                <MdOutlineCasino
                  className={`text-xl ${isSpinning ? "animate-spin" : ""}`}
                />
                <span>{spinLabel}</span>
              </button>
            </div>
          </div>

          {/* Quick Alternative Tools Footer */}
          <div className="px-3 sm:px-5 py-2.5 sm:py-3 bg-[#F7F8FC]/70 border-t border-[#E4E8F2] flex items-center justify-between gap-2 text-xs text-[#59627B]">
            <span className="font-medium">More quick pickers</span>
            <div className="flex items-center gap-2">
              <Link
                href="/flip-a-coin"
                className="min-h-[36px] px-3 inline-flex items-center bg-white hover:border-[#245BFF]/40 hover:text-[#245BFF] text-[#10132E] rounded-lg border border-[#E4E8F2] transition-colors font-semibold whitespace-nowrap"
              >
                Flip a Coin
              </Link>
              <Link
                href="/dice-roller"
                className="min-h-[36px] px-3 inline-flex items-center bg-white hover:border-[#245BFF]/40 hover:text-[#245BFF] text-[#10132E] rounded-lg border border-[#E4E8F2] transition-colors font-semibold whitespace-nowrap"
              >
                Dice Roller
              </Link>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {result && (
        <ResultModal
          result={question.trim() ? `${result} (${question.trim()})` : result}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onContinue={() => {
            setShowModal(false);
            handleSpin();
          }}
          shareWheelUrl={shareUrl || undefined}
          toolType="yes_no_wheel"
        />
      )}

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareUrl={shareUrl}
        embedUrl={embedUrl}
        wheelName={question.trim() || "Yes or No Wheel"}
      />
    </div>
  );
}
