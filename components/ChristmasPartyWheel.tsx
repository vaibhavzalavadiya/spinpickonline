"use client";

import { useState, useEffect, useMemo } from "react";
import Wheel from "@/components/Wheel";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import BulkAddModal from "@/components/BulkAddModal";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import {
  CHRISTMAS_PARTY_CHALLENGES,
  ChristmasPartyChallenge,
  PartyAudience,
  PartyChallengeType,
  pickRandomPartyChallenge,
} from "@/lib/seasonal-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import { generateEntryId } from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiPlus,
  FiList,
  FiRotateCcw,
  FiSkipForward,
  FiCheckCircle,
  FiClock,
  FiPlay,
  FiPause,
  FiEye,
  FiChevronDown,
} from "react-icons/fi";
import { IoSparkles } from "react-icons/io5";

interface SharedPartyPayload {
  challenge: ChristmasPartyChallenge;
  audience?: PartyAudience | "all";
  type?: PartyChallengeType | "all";
}

const STORAGE_KEY = "christmasPartyChallengeWheelV1";

const PARTY_SLICE_PALETTE = [
  "#DC2626",
  "#15803D",
  "#B45309",
  "#1D4ED8",
  "#9333EA",
  "#0F766E",
  "#BE123C",
  "#0369A1",
];

const TYPE_LABELS: Record<PartyChallengeType, string> = {
  trivia: "Christmas Trivia",
  charades: "Charades",
  funny: "Funny Challenge",
  icebreaker: "Icebreaker",
};

export default function ChristmasPartyWheel() {
  const [customChallenges, setCustomChallenges] = useState<ChristmasPartyChallenge[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [audienceFilter, setAudienceFilter] = useState<PartyAudience | "all">("all");
  const [typeFilter, setTypeFilter] = useState<PartyChallengeType | "all">("all");
  const [removeCompletedOnSpin, setRemoveCompletedOnSpin] = useState(true);
  const [activeChallenge, setActiveChallenge] = useState<ChristmasPartyChallenge | null>(null);
  const [showTriviaAnswer, setShowTriviaAnswer] = useState(false);

  const [timerPreset, setTimerPreset] = useState<0 | 30 | 60 | 90>(60);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newPrompt, setNewPrompt] = useState("");
  const [newType, setNewType] = useState<PartyChallengeType>("funny");
  const [isSpinning, setIsSpinning] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const allChallenges = useMemo(
    () => [...customChallenges, ...CHRISTMAS_PARTY_CHALLENGES],
    [customChallenges]
  );

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);

  const activePool = useMemo(() => {
    return allChallenges.filter((item) => {
      if (completedSet.has(item.id)) return false;
      if (audienceFilter !== "all" && !item.audiences.includes(audienceFilter)) return false;
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      return true;
    });
  }, [allChallenges, completedSet, audienceFilter, typeFilter]);

  const wheelEntries = useMemo(() => {
    return activePool.slice(0, 18).map((item, idx) => ({
      id: item.id,
      label: item.label,
      color: PARTY_SLICE_PALETTE[idx % PARTY_SLICE_PALETTE.length],
    }));
  }, [activePool]);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "christmas_party_challenge" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = new URLSearchParams(window.location.search).get("cp");
    if (token) {
      const payload = decodeToolState<SharedPartyPayload>(token);
      if (payload?.challenge?.id && payload.challenge.prompt) {
        setActiveChallenge(payload.challenge);
        if (payload.audience) setAudienceFilter(payload.audience);
        if (payload.type) setTypeFilter(payload.type);
        trackEvent("shared_link_open", {
          tool_type: "christmas_party_challenge",
          category: payload.challenge.type,
        });
        setToast({ message: `Loaded challenge: ${payload.challenge.label}!`, type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          customChallenges?: ChristmasPartyChallenge[];
          completedIds?: string[];
        };
        if (Array.isArray(parsed.customChallenges)) setCustomChallenges(parsed.customChallenges);
        if (Array.isArray(parsed.completedIds)) setCompletedIds(parsed.completedIds);
      }
    } catch {
      // ignore storage errors
    }

    setActiveChallenge(CHRISTMAS_PARTY_CHALLENGES[0]);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ customChallenges, completedIds }));
    } catch {
      // ignore quota errors
    }
  }, [customChallenges, completedIds]);

  useEffect(() => {
    if (!timerRunning || timerPreset === 0) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      playWinFanfare();
      setToast({ message: "Time's up!", type: "info" });
      return;
    }
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerPreset, secondsLeft, playWinFanfare]);

  const selectTimerPreset = (sec: 0 | 30 | 60 | 90) => {
    setTimerPreset(sec);
    setSecondsLeft(sec);
    setTimerRunning(false);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setSecondsLeft(timerPreset);
  };

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (activePool.length < 2) {
      setToast({
        message: "Restore completed challenges or broaden filter to spin!",
        type: "info",
      });
      return;
    }
    playClick();
    setShowConfetti(false);
    setShowTriviaAnswer(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "christmas_party_challenge",
      category: `${audienceFilter}_${typeFilter}`,
      entry_count: activePool.length,
    });
  };

  const handleWheelResult = (label: string) => {
    setIsSpinning(false);
    const matched =
      activePool.find((c) => c.label === label) ||
      pickRandomPartyChallenge(activePool) ||
      CHRISTMAS_PARTY_CHALLENGES[0];
    setActiveChallenge(matched);
    setShowTriviaAnswer(false);
    resetTimer();
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);

    if (removeCompletedOnSpin && matched) {
      setCompletedIds((prev) => (prev.includes(matched.id) ? prev : [...prev, matched.id]));
    }
  };

  const handleSkipChallenge = () => {
    const candidatePool = activePool.filter((c) => c.id !== activeChallenge?.id);
    const next = pickRandomPartyChallenge(candidatePool.length > 0 ? candidatePool : activePool);
    if (!next) {
      setToast({ message: "No more unplayed challenges in this filter!", type: "info" });
      return;
    }
    playClick();
    setActiveChallenge(next);
    setShowTriviaAnswer(false);
    resetTimer();
    trackEvent("challenge_generate", {
      tool_type: "christmas_party_challenge",
      category: next.type,
    });
  };

  const markCompletedAndNext = () => {
    if (activeChallenge) {
      setCompletedIds((prev) =>
        prev.includes(activeChallenge.id) ? prev : [...prev, activeChallenge.id]
      );
    }
    handleSkipChallenge();
  };

  const addCustomChallenge = () => {
    const title = newTitle.trim();
    const prompt = newPrompt.trim() || title;
    if (!title) return;
    const item: ChristmasPartyChallenge = {
      id: generateEntryId(),
      label: title,
      prompt,
      type: newType,
      audiences: ["family", "friends", "office", "kids"],
      color: "#DC2626",
    };
    setCustomChallenges((prev) => [item, ...prev]);
    setNewTitle("");
    setNewPrompt("");
    setToast({ message: `Added "${title}"!`, type: "success" });
  };

  const handleBulkAdd = (lines: string[]) => {
    const cleaned = lines.map((l) => l.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const items: ChristmasPartyChallenge[] = cleaned.map((text, idx) => ({
      id: generateEntryId(),
      label: text.slice(0, 32),
      prompt: text,
      type: newType,
      audiences: ["family", "friends", "office", "kids"],
      color: idx % 2 === 0 ? "#DC2626" : "#15803D",
    }));
    setCustomChallenges((prev) => [...items, ...prev]);
    setToast({ message: `Added ${items.length} party challenges!`, type: "success" });
  };

  const resetProgress = () => {
    setCompletedIds([]);
    setActiveChallenge(CHRISTMAS_PARTY_CHALLENGES[0]);
    resetTimer();
    setToast({ message: `Restored all ${allChallenges.length} prompts!`, type: "info" });
  };

  const shareUrl = useMemo(() => {
    const target = activeChallenge || CHRISTMAS_PARTY_CHALLENGES[0];
    const token = encodeToolState<SharedPartyPayload>({
      challenge: target,
      audience: audienceFilter,
      type: typeFilter,
    });
    return buildToolShareUrl("/christmas-party-challenge-wheel", { cp: token });
  }, [activeChallenge, audienceFilter, typeFilter]);

  const shareText = activeChallenge
    ? `I got this Christmas challenge: "${activeChallenge.label}" — ${activeChallenge.prompt} Spin to get yours!`
    : "Spin the Christmas Party Challenge Wheel!";

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      {/* Compact Responsive Filter Bar */}
      <div className="mb-3 sm:mb-5 rounded-xl border border-red-200 bg-white p-2.5 sm:p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
        {/* Mobile dropdowns */}
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 w-full md:hidden">
          <select
            value={audienceFilter}
            aria-label="Filter by group type"
            onChange={(e) => {
              const aud = e.target.value as PartyAudience | "all";
              setAudienceFilter(aud);
              trackEvent("preset_select", { tool_type: "christmas_party_challenge", preset_id: aud });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Group: All</option>
            <option value="family">Family</option>
            <option value="friends">Friends</option>
            <option value="office">Office</option>
            <option value="kids">Kids</option>
          </select>

          <select
            value={typeFilter}
            aria-label="Filter by challenge style"
            onChange={(e) => {
              const t = e.target.value as PartyChallengeType | "all";
              setTypeFilter(t);
              trackEvent("preset_select", { tool_type: "christmas_party_challenge", category: t });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Mode: All ({allChallenges.length})</option>
            <option value="trivia">Trivia</option>
            <option value="charades">Charades</option>
            <option value="funny">Funny</option>
            <option value="icebreaker">Icebreakers</option>
          </select>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-emerald-700" />}
          </button>
        </div>

        {/* Desktop pills */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex items-center gap-1.5">
            {(["all", "family", "friends", "office", "kids"] as const).map((aud) => (
              <button
                key={aud}
                type="button"
                onClick={() => {
                  setAudienceFilter(aud);
                  trackEvent("preset_select", { tool_type: "christmas_party_challenge", preset_id: aud });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer border ${
                  audienceFilter === aud
                    ? "bg-red-600 text-white border-red-600"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {aud === "all" ? "All Groups" : aud}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "trivia", "charades", "funny", "icebreaker"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setTypeFilter(t);
                  trackEvent("preset_select", { tool_type: "christmas_party_challenge", category: t });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                  typeFilter === t
                    ? "bg-emerald-700 text-white border-emerald-700"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {t === "all" ? `All (${allChallenges.length})` : t}
              </button>
            ))}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute sound" : "Mute sound"}
              className="p-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 cursor-pointer"
            >
              {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-emerald-700" />}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {wheelEntries.length >= 2 ? (
            <div className="w-full max-w-xl">
              <Wheel
                entries={wheelEntries}
                onResult={handleWheelResult}
                isSpinning={isSpinning}
                result={activeChallenge ? activeChallenge.label : null}
                onSpinRequest={handleSpinRequest}
                onSegmentTick={playTick}
              />
            </div>
          ) : (
            <div className="w-full max-w-xl p-6 rounded-xl border-2 border-dashed border-red-300 bg-red-50/40 text-center space-y-2">
              <p className="text-sm font-bold text-gray-900">
                Completed every prompt in this filter!
              </p>
              <button
                type="button"
                onClick={resetProgress}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
              >
                Restore Completed Challenges
              </button>
            </div>
          )}

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Active Challenge + Timer + Share right below wheel on mobile */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-red-100 p-3.5 sm:p-5 space-y-3.5">
            {activeChallenge && (
              <div className="rounded-xl border-2 border-emerald-200 bg-gradient-to-br from-red-50/50 via-white to-emerald-50/50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase">
                    {TYPE_LABELS[activeChallenge.type]}
                  </span>
                  <span className="text-xs font-semibold text-gray-500">
                    {activePool.length} left
                  </span>
                </div>

                <h2 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-1.5">
                  <IoSparkles className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{activeChallenge.label}</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {activeChallenge.prompt}
                </p>

                {activeChallenge.triviaAnswer && (
                  <div>
                    {showTriviaAnswer ? (
                      <p className="text-xs font-semibold text-emerald-900 bg-emerald-100 border border-emerald-300 rounded-lg p-2">
                        Answer: {activeChallenge.triviaAnswer}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowTriviaAnswer(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                      >
                        <FiEye className="w-3.5 h-3.5" />
                        Show Trivia Answer
                      </button>
                    )}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={markCompletedAndNext}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <FiCheckCircle className="w-3.5 h-3.5" />
                    <span>Done &amp; Next</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSkipChallenge}
                    className="inline-flex items-center justify-center gap-1 px-3.5 py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold cursor-pointer"
                  >
                    <FiSkipForward className="w-3.5 h-3.5" />
                    <span>Skip</span>
                  </button>
                </div>
              </div>
            )}

            {/* Compact Countdown Timer */}
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-gray-800 flex items-center gap-1">
                  <FiClock className="w-3.5 h-3.5 text-red-600" />
                  Timer
                </span>
                <div className="flex gap-1">
                  {([0, 30, 60, 90] as const).map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => selectTimerPreset(sec)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                        timerPreset === sec
                          ? "bg-red-600 text-white border-red-600"
                          : "bg-white text-gray-700 border-gray-200"
                      }`}
                    >
                      {sec === 0 ? "Off" : `${sec}s`}
                    </button>
                  ))}
                </div>
              </div>

              {timerPreset > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xl font-black text-gray-900 tabular-nums">
                    {secondsLeft}s
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setTimerRunning((r) => !r)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                    >
                      {timerRunning ? <FiPause className="w-3 h-3" /> : <FiPlay className="w-3 h-3" />}
                      <span>{timerRunning ? "Pause" : "Start"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={resetTimer}
                      className="px-2.5 py-1 rounded-lg border border-gray-300 bg-white text-gray-700 text-xs font-semibold cursor-pointer"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <label className="flex items-center gap-1.5 font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeCompletedOnSpin}
                  onChange={(e) => setRemoveCompletedOnSpin(e.target.checked)}
                  className="w-4 h-4 accent-emerald-700 cursor-pointer"
                />
                <span>Remove played</span>
              </label>
              {completedIds.length > 0 && (
                <button
                  type="button"
                  onClick={resetProgress}
                  className="inline-flex items-center gap-1 font-bold text-red-600 hover:underline cursor-pointer"
                >
                  <FiRotateCcw className="w-3 h-3" />
                  Restore ({completedIds.length})
                </button>
              )}
            </div>

            {/* Collapsible Add Custom Challenge drawer */}
            <details className="group border-t border-gray-100 pt-2">
              <summary className="flex items-center justify-between text-xs font-bold text-gray-700 cursor-pointer list-none py-1">
                <span className="flex items-center gap-1">
                  <FiPlus className="text-red-600" />
                  Add Custom Party Challenges
                </span>
                <FiChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="pt-2 space-y-1.5">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setShowBulkModal(true)}
                    className="text-xs font-semibold text-red-700 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <FiList className="w-3 h-3" />
                    Bulk Add
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Title..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-white"
                  />
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as PartyChallengeType)}
                    aria-label="Challenge category"
                    className="px-2 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white"
                  >
                    <option value="funny">Funny</option>
                    <option value="charades">Charades</option>
                    <option value="trivia">Trivia</option>
                    <option value="icebreaker">Icebreaker</option>
                  </select>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={newPrompt}
                    onChange={(e) => setNewPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addCustomChallenge()}
                    placeholder="Full rule (optional)..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-gray-300 bg-white"
                  />
                  <button
                    type="button"
                    onClick={addCustomChallenge}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </details>
          </div>

          <ToolShareBar
            toolType="christmas_party_challenge"
            shareUrl={shareUrl}
            shareTitle="Christmas Party Challenge Wheel"
            resultText={shareText}
            cardBadge={activeChallenge ? TYPE_LABELS[activeChallenge.type] : "Christmas Challenge"}
            cardTitle={activeChallenge?.label || "Holiday Party Challenge"}
            cardLines={activeChallenge ? [activeChallenge.prompt] : []}
            cardFileName="christmas-party-challenge.png"
            cardAccentColor="#15803D"
            showDownloadCard
            challengeFriendUrl={shareUrl}
            challengeFriendText={shareText}
            onReplay={handleSpinRequest}
            replayLabel="Spin Again"
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <BulkAddModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onAdd={handleBulkAdd}
      />
    </div>
  );
}
