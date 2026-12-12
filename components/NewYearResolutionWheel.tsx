"use client";

import { useState, useEffect, useMemo } from "react";
import Wheel from "@/components/Wheel";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import {
  NEW_YEAR_RESOLUTIONS,
  NewYearResolution,
  ResolutionCategory,
  ResolutionDifficulty,
  SavedResolutionEntry,
  TARGET_RESOLUTION_YEAR,
} from "@/lib/seasonal-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import { getSecureRandomInt } from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiBookmark,
  FiCheckCircle,
  FiCircle,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";
import { IoSparkles } from "react-icons/io5";

interface SharedResolutionPayload {
  resolutionId: string;
  challengeMode: "7-day" | "30-day";
}

const STORAGE_KEY = "newYearResolutionsSavedV1";

const RESOLUTION_SLICE_PALETTE = [
  "#4F46E5",
  "#059669",
  "#D97706",
  "#E11D48",
  "#0891B2",
  "#7C3AED",
  "#2563EB",
  "#16A34A",
];

export default function NewYearResolutionWheel() {
  const [categoryFilter, setCategoryFilter] = useState<ResolutionCategory | "all">("all");
  const [difficultyFilter, setDifficultyFilter] = useState<ResolutionDifficulty | "all">("all");
  const [challengeMode, setChallengeMode] = useState<"7-day" | "30-day">("7-day");
  const [selectedResolution, setSelectedResolution] = useState<NewYearResolution>(
    NEW_YEAR_RESOLUTIONS[0]
  );
  const [savedResolutions, setSavedResolutions] = useState<SavedResolutionEntry[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const filteredResolutions = useMemo(() => {
    return NEW_YEAR_RESOLUTIONS.filter(
      (item) =>
        (categoryFilter === "all" || item.category === categoryFilter) &&
        (difficultyFilter === "all" || item.difficulty === difficultyFilter)
    );
  }, [categoryFilter, difficultyFilter]);

  const wheelEntries = useMemo(() => {
    const source = filteredResolutions.length >= 2 ? filteredResolutions : NEW_YEAR_RESOLUTIONS;
    return source.slice(0, 18).map((res, idx) => ({
      id: res.id,
      label: res.title,
      color: RESOLUTION_SLICE_PALETTE[idx % RESOLUTION_SLICE_PALETTE.length],
    }));
  }, [filteredResolutions]);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "new_year_resolution_wheel" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const parsed = JSON.parse(savedRaw) as SavedResolutionEntry[];
        if (Array.isArray(parsed)) setSavedResolutions(parsed);
      }
    } catch {
      // ignore storage errors
    }

    const token = new URLSearchParams(window.location.search).get("res");
    if (token) {
      const payload = decodeToolState<SharedResolutionPayload>(token);
      if (payload?.resolutionId) {
        const found = NEW_YEAR_RESOLUTIONS.find((r) => r.id === payload.resolutionId);
        if (found) {
          setSelectedResolution(found);
          if (payload.challengeMode) setChallengeMode(payload.challengeMode);
          trackEvent("shared_link_open", {
            tool_type: "new_year_resolution_wheel",
            category: found.category,
            difficulty: found.difficulty,
          });
          setToast({ message: `Loaded shared goal: ${found.title}!`, type: "success" });
        }
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedResolutions));
    } catch {
      // ignore quota errors
    }
  }, [savedResolutions]);

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (wheelEntries.length < 2) {
      setToast({ message: "Select a broader category or difficulty to spin!", type: "info" });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "new_year_resolution_wheel",
      category: categoryFilter,
      difficulty: difficultyFilter,
      entry_count: wheelEntries.length,
    });
  };

  const handleWheelResult = (label: string) => {
    setIsSpinning(false);
    const matched =
      filteredResolutions.find((r) => r.title === label) ||
      NEW_YEAR_RESOLUTIONS.find((r) => r.title === label) ||
      filteredResolutions[0] ||
      NEW_YEAR_RESOLUTIONS[0];
    setSelectedResolution(matched);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);
  };

  const generateAnotherInstant = () => {
    const pool =
      filteredResolutions.length > 1
        ? filteredResolutions.filter((r) => r.id !== selectedResolution.id)
        : filteredResolutions.length > 0
          ? filteredResolutions
          : NEW_YEAR_RESOLUTIONS;
    const picked = pool[getSecureRandomInt(pool.length)];
    if (!picked) return;
    playClick();
    setSelectedResolution(picked);
    trackEvent("challenge_generate", {
      tool_type: "new_year_resolution_wheel",
      category: picked.category,
      difficulty: picked.difficulty,
    });
  };

  const isAlreadySaved = useMemo(
    () => savedResolutions.some((item) => item.id === selectedResolution.id),
    [savedResolutions, selectedResolution.id]
  );

  const handleSaveResolution = () => {
    if (isAlreadySaved) {
      setToast({ message: "Already saved to your local tracker!", type: "info" });
      return;
    }
    const newEntry: SavedResolutionEntry = {
      id: selectedResolution.id,
      title: selectedResolution.title,
      category: selectedResolution.category,
      difficulty: selectedResolution.difficulty,
      firstStep: selectedResolution.firstStep,
      sevenDayChallenge: selectedResolution.sevenDayChallenge,
      thirtyDayChallenge: selectedResolution.thirtyDayChallenge,
      mode: challengeMode,
      completed: false,
      savedAt: new Date().toISOString(),
    };
    setSavedResolutions((prev) => [newEntry, ...prev]);
    trackEvent("resolution_save", {
      tool_type: "new_year_resolution_wheel",
      category: selectedResolution.category,
      difficulty: selectedResolution.difficulty,
    });
    setToast({ message: `Saved "${selectedResolution.title}" (${challengeMode})!`, type: "success" });
  };

  const toggleCompleted = (id: string) => {
    setSavedResolutions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const removeSaved = (id: string) => {
    setSavedResolutions((prev) => prev.filter((item) => item.id !== id));
  };

  const completedCount = savedResolutions.filter((r) => r.completed).length;

  const shareUrl = useMemo(() => {
    const token = encodeToolState<SharedResolutionPayload>({
      resolutionId: selectedResolution.id,
      challengeMode,
    });
    return buildToolShareUrl("/new-year-resolution-wheel", { res: token });
  }, [selectedResolution.id, challengeMode]);

  const shareText = `My ${TARGET_RESOLUTION_YEAR} resolution is "${selectedResolution.title}" (${challengeMode} challenge: ${
    challengeMode === "7-day"
      ? selectedResolution.sevenDayChallenge
      : selectedResolution.thirtyDayChallenge
  }). What will yours be?`;

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      {/* Compact Responsive Category & Difficulty Bar */}
      <div className="mb-3 sm:mb-5 rounded-xl border border-indigo-200 bg-white p-2.5 sm:p-3.5 shadow-xs">
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2 md:hidden">
          <select
            value={categoryFilter}
            aria-label="Filter by resolution category"
            onChange={(e) => {
              const cat = e.target.value as ResolutionCategory | "all";
              setCategoryFilter(cat);
              trackEvent("preset_select", { tool_type: "new_year_resolution_wheel", category: cat });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Area: All ({NEW_YEAR_RESOLUTIONS.length})</option>
            <option value="health">Health</option>
            <option value="career">Career &amp; Money</option>
            <option value="learning">Learning</option>
            <option value="relationships">Relationships</option>
            <option value="creativity">Creativity</option>
            <option value="lifestyle">Lifestyle</option>
          </select>

          <select
            value={difficultyFilter}
            aria-label="Filter by effort difficulty"
            onChange={(e) => {
              const diff = e.target.value as ResolutionDifficulty | "all";
              setDifficultyFilter(diff);
              trackEvent("preset_select", { tool_type: "new_year_resolution_wheel", difficulty: diff });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Level: All</option>
            <option value="easy">Easy Wins</option>
            <option value="medium">Medium</option>
            <option value="ambitious">Ambitious</option>
          </select>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-indigo-600" />}
          </button>
        </div>

        <div className="hidden md:flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              ["all", "health", "career", "learning", "relationships", "creativity", "lifestyle"] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategoryFilter(cat);
                  trackEvent("preset_select", { tool_type: "new_year_resolution_wheel", category: cat });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer border ${
                  categoryFilter === cat
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {cat === "all" ? `All (${NEW_YEAR_RESOLUTIONS.length})` : cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "easy", "medium", "ambitious"] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => {
                  setDifficultyFilter(diff);
                  trackEvent("preset_select", { tool_type: "new_year_resolution_wheel", difficulty: diff });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border ${
                  difficultyFilter === diff
                    ? "bg-purple-700 text-white border-purple-700"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {diff === "all" ? "All Levels" : diff}
              </button>
            ))}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute sound" : "Mute sound"}
              className="p-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 cursor-pointer"
            >
              {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-indigo-600" />}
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
                result={selectedResolution.title}
                onSpinRequest={handleSpinRequest}
                onSegmentTick={playTick}
              />
            </div>
          ) : (
            <div className="w-full max-w-xl p-6 rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 text-center space-y-2">
              <p className="text-xs sm:text-sm font-semibold text-gray-800">
                Only {filteredResolutions.length} goal matches that combination. Reset a filter!
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter("all");
                  setDifficultyFilter("all");
                }}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer"
              >
                Show All {NEW_YEAR_RESOLUTIONS.length} Ideas
              </button>
            </div>
          )}

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Action Card + Local Tracker + Share Bar */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-100 p-3.5 sm:p-5 space-y-3.5">
            <div className="rounded-xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/70 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold uppercase capitalize">
                  {selectedResolution.category}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-[10px] font-bold capitalize">
                  {selectedResolution.difficulty}
                </span>
              </div>

              <h2 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-1.5">
                <IoSparkles className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                <span>{selectedResolution.title}</span>
              </h2>

              <div className="rounded-lg bg-white border border-gray-200 p-2.5 space-y-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 block">
                  Day-1 First Step
                </span>
                <p className="text-xs text-gray-800 leading-snug">{selectedResolution.firstStep}</p>
              </div>

              <div className="rounded-lg bg-white border border-gray-200 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-700">
                    Challenge Sprint
                  </span>
                  <div className="inline-flex rounded-md border border-gray-200 p-0.5 bg-gray-50">
                    <button
                      type="button"
                      onClick={() => setChallengeMode("7-day")}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                        challengeMode === "7-day" ? "bg-indigo-600 text-white" : "text-gray-700"
                      }`}
                    >
                      7-Day
                    </button>
                    <button
                      type="button"
                      onClick={() => setChallengeMode("30-day")}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold cursor-pointer ${
                        challengeMode === "30-day" ? "bg-indigo-600 text-white" : "text-gray-700"
                      }`}
                    >
                      30-Day
                    </button>
                  </div>
                </div>
                <p className="text-xs text-gray-800 leading-snug">
                  {challengeMode === "7-day"
                    ? selectedResolution.sevenDayChallenge
                    : selectedResolution.thirtyDayChallenge}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveResolution}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  <FiBookmark className="w-3.5 h-3.5" />
                  <span>{isAlreadySaved ? "Saved Locally" : "Save My Goal"}</span>
                </button>
                <button
                  type="button"
                  onClick={generateAnotherInstant}
                  className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold cursor-pointer"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                  <span>Next</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-extrabold text-gray-900">
                  My Saved {TARGET_RESOLUTION_YEAR} Goals ({savedResolutions.length})
                </h3>
                {savedResolutions.length > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {completedCount}/{savedResolutions.length} done
                  </span>
                )}
              </div>

              {savedResolutions.length === 0 ? (
                <p className="text-xs text-gray-600 bg-gray-50 rounded-lg border border-dashed border-gray-300 p-3 text-center">
                  Tap <strong>Save My Goal</strong> to track goals in your browser.
                </p>
              ) : (
                <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
                  {savedResolutions.map((item) => (
                    <li
                      key={item.id}
                      className={`p-2.5 rounded-xl border ${
                        item.completed ? "bg-emerald-50/70 border-emerald-200" : "bg-gray-50 border-gray-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleCompleted(item.id)}
                          className="flex items-start gap-2 text-left flex-1 min-w-0 cursor-pointer"
                        >
                          {item.completed ? (
                            <FiCheckCircle className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
                          ) : (
                            <FiCircle className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                          )}
                          <div className="min-w-0">
                            <span
                              className={`text-xs sm:text-sm font-bold block truncate ${
                                item.completed ? "line-through text-gray-500" : "text-gray-900"
                              }`}
                            >
                              {item.title}
                            </span>
                            <span className="text-[11px] text-gray-600 capitalize">
                              {item.category} • {item.mode}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSaved(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <ToolShareBar
            toolType="new_year_resolution_wheel"
            shareUrl={shareUrl}
            shareTitle={`${TARGET_RESOLUTION_YEAR} New Year Resolution Challenge`}
            resultText={shareText}
            cardBadge={`${TARGET_RESOLUTION_YEAR} Resolution • ${challengeMode}`}
            cardTitle={selectedResolution.title}
            cardLines={[
              `Category: ${selectedResolution.category} (${selectedResolution.difficulty})`,
              `First Step: ${selectedResolution.firstStep}`,
              `${challengeMode === "7-day" ? "7-Day" : "30-Day"}: ${
                challengeMode === "7-day"
                  ? selectedResolution.sevenDayChallenge
                  : selectedResolution.thirtyDayChallenge
              }`,
            ]}
            cardFileName="new-year-resolution-plan.png"
            cardAccentColor={selectedResolution.color}
            showDownloadCard
            challengeFriendUrl={shareUrl}
            challengeFriendText={shareText}
            onReplay={generateAnotherInstant}
            replayLabel="Next Goal"
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
