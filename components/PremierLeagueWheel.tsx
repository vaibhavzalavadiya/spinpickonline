"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import ResultModal from "@/components/ResultModal";
import ShareModal from "@/components/ShareModal";
import BulkAddModal from "@/components/BulkAddModal";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import { PREMIER_LEAGUE_2026_27_CLUBS } from "@/lib/football-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import {
  generateEntryId,
  generateDefaultColors,
  generateShareUrl,
  generateEmbedUrl,
  decodeWheelFromShare,
  shuffleArraySecure,
} from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiMaximize2,
  FiMinimize2,
  FiMoon,
  FiSun,
  FiShuffle,
  FiRotateCcw,
  FiPlus,
  FiList,
  FiShare2,
  FiTrash2,
  FiCheckSquare,
  FiSquare,
} from "react-icons/fi";
import { IoFootballOutline, IoTrophyOutline } from "react-icons/io5";

interface ClubItem extends WheelEntry {
  secondaryColor?: string;
  code?: string;
  promoted2026?: boolean;
  excluded?: boolean;
}

interface MatchupPair {
  home: ClubItem;
  away: ClubItem;
}

interface SharedPlPayload {
  activeClubs: ClubItem[];
  history: string[];
  matchup?: MatchupPair | null;
}

const STORAGE_KEY = "premierLeagueWheelV1";

function buildDefaultClubs(): ClubItem[] {
  return PREMIER_LEAGUE_2026_27_CLUBS.map((club) => ({
    id: club.id,
    label: club.shortName,
    color: club.primaryColor,
    secondaryColor: club.secondaryColor,
    code: club.code,
    promoted2026: club.promoted2026,
    excluded: false,
  }));
}

export default function PremierLeagueWheel() {
  const [clubs, setClubs] = useState<ClubItem[]>(buildDefaultClubs);
  const [removeAfterSpin, setRemoveAfterSpin] = useState(true);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [drawHistory, setDrawHistory] = useState<string[]>([]);
  const [matchup, setMatchup] = useState<MatchupPair | null>(null);
  const [newClubName, setNewClubName] = useState("");
  const [activeTab, setActiveTab] = useState<"clubs" | "history">("clubs");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrlModal, setShareUrlModal] = useState("");
  const [embedUrlModal, setEmbedUrlModal] = useState("");
  const [obsUrlModal, setObsUrlModal] = useState("");
  const [darkStage, setDarkStage] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const activeEntries = useMemo(() => clubs.filter((c) => !c.excluded), [clubs]);
  const excludedCount = clubs.length - activeEntries.length;

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "premier_league_wheel" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    const plToken = params.get("pl");
    if (plToken) {
      const payload = decodeToolState<SharedPlPayload>(plToken);
      if (payload && Array.isArray(payload.activeClubs) && payload.activeClubs.length > 0) {
        setClubs(payload.activeClubs);
        setDrawHistory(Array.isArray(payload.history) ? payload.history : []);
        if (payload.matchup) setMatchup(payload.matchup);
        trackEvent("shared_link_open", {
          tool_type: "premier_league_wheel",
          entry_count: payload.activeClubs.length,
        });
        setToast({ message: "Loaded shared Premier League wheel!", type: "success" });
        return;
      }
    }

    const shareParam = params.get("share");
    if (shareParam) {
      const decoded = decodeWheelFromShare(shareParam);
      if (decoded && decoded.entries.length > 0) {
        setClubs(decoded.entries.map((e) => ({ ...e, excluded: false })));
        if (decoded.results && decoded.results.length > 0) {
          setDrawHistory(decoded.results);
          setResult(decoded.results[decoded.results.length - 1]);
        }
        trackEvent("shared_link_open", {
          tool_type: "premier_league_wheel",
          entry_count: decoded.entries.length,
        });
        setToast({ message: "Shared Premier League club list loaded!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          clubs?: ClubItem[];
          drawHistory?: string[];
          removeAfterSpin?: boolean;
        };
        if (Array.isArray(parsed.clubs) && parsed.clubs.length > 0) setClubs(parsed.clubs);
        if (Array.isArray(parsed.drawHistory)) setDrawHistory(parsed.drawHistory);
        if (typeof parsed.removeAfterSpin === "boolean") setRemoveAfterSpin(parsed.removeAfterSpin);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ clubs, drawHistory, removeAfterSpin }));
    } catch {
      // ignore quota errors
    }
  }, [clubs, drawHistory, removeAfterSpin]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (activeEntries.length < 2) {
      setToast({ message: "Keep at least 2 active clubs to spin!", type: "error" });
      return;
    }
    playClick();
    setShowResultModal(false);
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "premier_league_wheel",
      entry_count: activeEntries.length,
      preset_id: "premier_league_2026_27",
    });
  };

  const handleResult = (pickedLabel: string) => {
    setIsSpinning(false);
    setResult(pickedLabel);
    setDrawHistory((prev) => [pickedLabel, ...prev]);
    setShowResultModal(true);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 3000);

    if (removeAfterSpin) {
      setClubs((prev) => prev.map((c) => (c.label === pickedLabel ? { ...c, excluded: true } : c)));
    }
  };

  const handleGenerateMatchup = () => {
    if (activeEntries.length < 2) {
      setToast({ message: "Enable at least 2 clubs for a matchup!", type: "error" });
      return;
    }
    playClick();
    const pair = shuffleArraySecure(activeEntries).slice(0, 2);
    const created: MatchupPair = { home: pair[0], away: pair[1] };
    setMatchup(created);
    const matchupText = `${created.home.label} vs ${created.away.label}`;
    setDrawHistory((prev) => [matchupText, ...prev]);
    setActiveTab("history");
    trackEvent("team_generate", {
      tool_type: "premier_league_wheel",
      category: "two_club_matchup",
      entry_count: activeEntries.length,
    });
    setToast({ message: `Matchup ready: ${matchupText}`, type: "success" });
  };

  const toggleExcludeClub = (id: string) => {
    setClubs((prev) => prev.map((c) => (c.id === id ? { ...c, excluded: !c.excluded } : c)));
  };

  const addCustomClub = () => {
    const trimmed = newClubName.trim();
    if (!trimmed) return;
    const palette = generateDefaultColors(clubs.length + 1);
    setClubs((prev) => [
      ...prev,
      {
        id: generateEntryId(),
        label: trimmed,
        color: palette[prev.length % palette.length],
        secondaryColor: "#FFFFFF",
        excluded: false,
      },
    ]);
    setNewClubName("");
    setToast({ message: `Added "${trimmed}"`, type: "success" });
  };

  const handleBulkAdd = (labels: string[]) => {
    const cleaned = labels.map((l) => l.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const palette = generateDefaultColors(clubs.length + cleaned.length);
    setClubs((prev) => [
      ...prev,
      ...cleaned.map((label, idx) => ({
        id: generateEntryId(),
        label,
        color: palette[(prev.length + idx) % palette.length],
        secondaryColor: "#FFFFFF",
        excluded: false,
      })),
    ]);
    setToast({ message: `Added ${cleaned.length} clubs!`, type: "success" });
  };

  const restoreAllClubs = () => {
    setClubs((prev) => prev.map((c) => ({ ...c, excluded: false })));
    setToast({ message: "All clubs restored!", type: "info" });
  };

  const resetToOfficial20 = () => {
    setClubs(buildDefaultClubs());
    setDrawHistory([]);
    setMatchup(null);
    setResult(null);
    setToast({ message: "Reset to all 20 official 2026/27 EPL clubs!", type: "info" });
  };

  const openShareModal = () => {
    const url = generateShareUrl(
      activeEntries.length > 0 ? activeEntries : clubs,
      "Premier League 2026/27 Team Wheel",
      drawHistory,
      "/premier-league-team-wheel"
    );
    setShareUrlModal(url);
    setEmbedUrlModal(
      generateEmbedUrl(activeEntries, {
        wheelName: "Premier League 2026/27 Wheel",
        darkMode: darkStage,
      })
    );
    setObsUrlModal(
      generateEmbedUrl(activeEntries, {
        wheelName: "Premier League 2026/27 Wheel",
        darkMode: true,
        obsOverlay: true,
      })
    );
    setShowShareModal(true);
    trackEvent("share_click", { tool_type: "premier_league_wheel", share_method: "embed_modal" });
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    if (!document.fullscreenElement) {
      await stageRef.current.requestFullscreen?.().catch(() => {});
    } else {
      await document.exitFullscreen?.().catch(() => {});
    }
  };

  const encodedStateUrl = useMemo(() => {
    const token = encodeToolState<SharedPlPayload>({
      activeClubs: clubs,
      history: drawHistory.slice(0, 20),
      matchup,
    });
    return buildToolShareUrl("/premier-league-team-wheel", { pl: token });
  }, [clubs, drawHistory, matchup]);

  const resultSummaryText = matchup
    ? `Premier League Draw: ${matchup.home.label} vs ${matchup.away.label}! Spin yours:`
    : result
      ? `My Premier League Team Wheel pick: ${result}! Can you draw a better club?`
      : "Spin all 20 verified 2026/27 Premier League clubs cleanly:";

  return (
    <div
      ref={stageRef}
      className={`w-full mx-auto ${darkStage ? "bg-slate-950 text-white p-3 sm:p-5 rounded-2xl" : ""}`}
    >
      <Confetti isActive={showConfetti} />

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {/* Compact Single Toolbar */}
          <div className="w-full flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={handleGenerateMatchup}
                disabled={activeEntries.length < 2 || isSpinning}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer"
              >
                <IoFootballOutline className="w-3.5 h-3.5" />
                <span>2-Club Matchup</span>
              </button>
              <button
                type="button"
                onClick={openShareModal}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-800 text-xs font-semibold cursor-pointer"
              >
                <FiShare2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Embed</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute sound" : "Mute sound"}
                className="p-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-blue-600" />}
              </button>
              <button
                type="button"
                onClick={() => setDarkStage((v) => !v)}
                aria-label="Toggle dark stage"
                className="p-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                {darkStage ? <FiSun className="w-4 h-4 text-amber-500" /> : <FiMoon className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={toggleFullscreen}
                aria-label="Toggle fullscreen"
                className="p-2 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
              >
                {isFullscreen ? <FiMinimize2 className="w-4 h-4" /> : <FiMaximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {matchup && (
            <div className="w-full max-w-xl mb-3 rounded-xl border-2 border-indigo-200 bg-indigo-50/80 p-3 shadow-xs">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Random 2-Club Matchup
                </span>
                <button
                  type="button"
                  onClick={handleGenerateMatchup}
                  className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                >
                  Re-roll
                </button>
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                <div className="rounded-lg bg-white border border-gray-200 p-2">
                  <div className="flex items-center justify-center gap-1 mb-0.5">
                    <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: matchup.home.color }} />
                    {matchup.home.secondaryColor && (
                      <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: matchup.home.secondaryColor }} />
                    )}
                  </div>
                  <span className="font-bold text-gray-900 text-xs sm:text-sm block truncate">
                    {matchup.home.label}
                  </span>
                </div>
                <span className="font-black text-indigo-700 text-xs sm:text-sm">VS</span>
                <div className="rounded-lg bg-white border border-gray-200 p-2">
                  <div className="flex items-center justify-center gap-1 mb-0.5">
                    <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: matchup.away.color }} />
                    {matchup.away.secondaryColor && (
                      <span className="w-3 h-3 rounded-full border border-gray-300" style={{ backgroundColor: matchup.away.secondaryColor }} />
                    )}
                  </div>
                  <span className="font-bold text-gray-900 text-xs sm:text-sm block truncate">
                    {matchup.away.label}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="relative w-full max-w-xl">
            <Wheel
              entries={activeEntries}
              onResult={handleResult}
              isSpinning={isSpinning}
              result={result}
              onSpinRequest={handleSpinRequest}
              onSegmentTick={playTick}
              darkMode={darkStage}
            />
          </div>

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Right Panel: Clubs & History ABOVE compact Share Bar */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white text-gray-900 rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
              <button
                type="button"
                onClick={() => setActiveTab("clubs")}
                className={`flex-1 px-3 py-3 text-xs sm:text-sm font-bold cursor-pointer relative ${
                  activeTab === "clubs" ? "text-purple-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Clubs ({activeEntries.length}/{clubs.length})</span>
                {activeTab === "clubs" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-purple-700" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`flex-1 px-3 py-3 text-xs sm:text-sm font-bold cursor-pointer relative ${
                  activeTab === "history" ? "text-purple-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span className="inline-flex items-center gap-1">
                  <IoTrophyOutline className="w-4 h-4" />
                  <span>History ({drawHistory.length})</span>
                </span>
                {activeTab === "history" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-purple-700" />}
              </button>
            </div>

            <div className="p-3.5 sm:p-4 space-y-3">
              {activeTab === "clubs" ? (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setClubs((prev) => shuffleArraySecure(prev))}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-purple-50 text-purple-800 border border-purple-200 cursor-pointer"
                    >
                      <FiShuffle className="w-3 h-3" />
                      Shuffle
                    </button>
                    {excludedCount > 0 && (
                      <button
                        type="button"
                        onClick={restoreAllClubs}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-pointer"
                      >
                        <FiRotateCcw className="w-3 h-3" />
                        Restore ({excludedCount})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetToOfficial20}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 text-gray-700 border border-gray-200 cursor-pointer"
                    >
                      <FiRotateCcw className="w-3 h-3" />
                      Reset 20
                    </button>
                  </div>

                  <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-purple-50/70 border border-purple-200 cursor-pointer select-none text-xs font-semibold text-gray-800">
                    <span>Remove picked club after spin</span>
                    <input
                      type="checkbox"
                      checked={removeAfterSpin}
                      onChange={(e) => setRemoveAfterSpin(e.target.checked)}
                      className="w-4 h-4 accent-purple-700 cursor-pointer"
                    />
                  </label>

                  <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-700 flex items-center gap-1">
                        <FiPlus className="text-purple-700" />
                        Add Custom Club
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowBulkModal(true)}
                        className="font-semibold text-purple-700 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <FiList className="w-3 h-3" />
                        Bulk Add
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newClubName}
                        onChange={(e) => setNewClubName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addCustomClub()}
                        placeholder="Add custom club..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={addCustomClub}
                        className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-purple-700 hover:bg-purple-800 text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {clubs.map((club) => (
                      <div
                        key={club.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border transition-colors ${
                          club.excluded
                            ? "bg-gray-50 border-gray-200 opacity-55"
                            : "bg-white border-gray-200 hover:border-purple-300"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleExcludeClub(club.id)}
                          className="flex items-center gap-2 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          {club.excluded ? (
                            <FiSquare className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                          ) : (
                            <FiCheckSquare className="w-3.5 h-3.5 text-purple-700 flex-shrink-0" />
                          )}
                          <span className="flex items-center gap-0.5 flex-shrink-0">
                            <span
                              className="w-3 h-3 rounded-sm border border-gray-300"
                              style={{ backgroundColor: club.color }}
                            />
                            {club.secondaryColor && (
                              <span
                                className="w-2 h-3 rounded-sm border border-gray-300"
                                style={{ backgroundColor: club.secondaryColor }}
                              />
                            )}
                          </span>
                          <span
                            className={`text-xs font-medium truncate ${
                              club.excluded ? "line-through text-gray-500" : "text-gray-900"
                            }`}
                          >
                            {club.label}
                          </span>
                          {club.promoted2026 && (
                            <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-100 text-emerald-800 flex-shrink-0">
                              26/27
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setClubs((prev) => prev.filter((item) => item.id !== club.id))}
                          aria-label={`Delete ${club.label}`}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-gray-900">Recent Draws</h2>
                    {drawHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setDrawHistory([]);
                          setMatchup(null);
                        }}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {drawHistory.length === 0 ? (
                    <p className="text-xs text-gray-500 py-6 text-center bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      Spin the wheel or click 2-Club Matchup to record picks.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                      {drawHistory.map((item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-gray-50 border border-gray-200 text-xs font-semibold text-gray-900"
                        >
                          <span className="truncate">{item}</span>
                          <span className="text-gray-500 ml-2 flex-shrink-0">
                            #{drawHistory.length - idx}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <ToolShareBar
            toolType="premier_league_wheel"
            shareUrl={encodedStateUrl}
            shareTitle="2026/27 Premier League Team Wheel"
            resultText={resultSummaryText}
            cardBadge="2026/27 Premier League"
            cardTitle={
              matchup
                ? `${matchup.home.label} vs ${matchup.away.label}`
                : result || "20 EPL Clubs Spin"
            }
            cardLines={[
              `${activeEntries.length} active clubs on wheel`,
              ...drawHistory.slice(0, 4).map((h, i) => `Pick #${i + 1}: ${h}`),
            ]}
            cardFileName="premier-league-draw.png"
            cardAccentColor="#38003C"
            showDownloadCard
            challengeFriendUrl={encodedStateUrl}
            challengeFriendText={resultSummaryText}
            onReplay={handleSpinRequest}
            replayLabel="Spin Again"
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ResultModal
        isOpen={showResultModal && Boolean(result)}
        result={result || ""}
        onClose={() => setShowResultModal(false)}
        onContinue={() => {
          setShowResultModal(false);
          handleSpinRequest();
        }}
        onRemove={() => {
          if (result) {
            setClubs((prev) => prev.map((c) => (c.label === result ? { ...c, excluded: true } : c)));
          }
          setShowResultModal(false);
        }}
      />

      <BulkAddModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onAdd={handleBulkAdd}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareUrl={shareUrlModal}
        embedUrl={embedUrlModal}
        obsUrl={obsUrlModal}
        wheelName="2026/27 Premier League Team Wheel"
      />
    </div>
  );
}
