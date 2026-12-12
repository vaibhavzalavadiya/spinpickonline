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
  CAREER_CLUBS,
  CAREER_CHALLENGES,
  CareerCategory,
  CareerDifficulty,
  CareerChallengeRule,
  GeneratedCareerSetup,
  generateCompatibleCareerChallenge,
} from "@/lib/football-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import {
  FiVolume2,
  FiVolumeX,
  FiRefreshCw,
  FiShield,
  FiTarget,
  FiLock,
  FiChevronDown,
} from "react-icons/fi";
import { IoFootballOutline, IoSparkles } from "react-icons/io5";

interface SharedCareerPayload {
  clubId: string;
  objectiveId?: string;
  primaryId: string;
  secondaryId: string;
  difficulty: CareerDifficulty | "all";
}

const STORAGE_KEY = "careerModeChallengeWheelV1";

const SLICE_PALETTE = [
  "#2563EB",
  "#16A34A",
  "#D97706",
  "#9333EA",
  "#DC2626",
  "#0D9488",
  "#4F46E5",
  "#E11D48",
];

const DIFFICULTY_STYLES: Record<CareerDifficulty, string> = {
  easy: "bg-emerald-100 text-emerald-800 border-emerald-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  hard: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function CareerModeChallengeWheel() {
  const [difficulty, setDifficulty] = useState<CareerDifficulty | "all">("all");
  const [category, setCategory] = useState<CareerCategory | "all">("all");
  const [selectedClubId, setSelectedClubId] = useState<string>("random");
  const [setup, setSetup] = useState<GeneratedCareerSetup | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelPickedRule, setWheelPickedRule] = useState<CareerChallengeRule | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const filteredRules = useMemo(() => {
    return CAREER_CHALLENGES.filter(
      (c) =>
        (difficulty === "all" || c.difficulty === difficulty) &&
        (category === "all" || c.category === category)
    );
  }, [difficulty, category]);

  const wheelEntries = useMemo(() => {
    const sliceSource = filteredRules.length >= 2 ? filteredRules : CAREER_CHALLENGES;
    return sliceSource.slice(0, 18).map((rule, idx) => ({
      id: rule.id,
      label: rule.title,
      color: SLICE_PALETTE[idx % SLICE_PALETTE.length],
    }));
  }, [filteredRules]);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "football_career_mode_challenge" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const token = params.get("c");
    if (token) {
      const payload = decodeToolState<SharedCareerPayload>(token);
      if (payload && payload.clubId && payload.primaryId && payload.secondaryId) {
        const club = CAREER_CLUBS.find((c) => c.id === payload.clubId) || CAREER_CLUBS[0];
        const primary =
          CAREER_CHALLENGES.find((r) => r.id === payload.primaryId) || CAREER_CHALLENGES[0];
        const secondary =
          CAREER_CHALLENGES.find((r) => r.id === payload.secondaryId) || CAREER_CHALLENGES[1];
        const generated = generateCompatibleCareerChallenge({ clubId: club.id });
        setSetup({
          club,
          objective: generated.objective,
          primaryChallenge: primary,
          secondaryChallenge: secondary,
          difficultyLabel:
            payload.difficulty && payload.difficulty !== "all"
              ? payload.difficulty
              : primary.difficulty,
        });
        setWheelPickedRule(primary);
        trackEvent("shared_link_open", {
          tool_type: "football_career_mode_challenge",
          difficulty: primary.difficulty,
        });
        setToast({ message: `Challenge loaded: ${club.name} — ${primary.title}!`, type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as GeneratedCareerSetup;
        if (parsed?.club && parsed?.primaryChallenge && parsed?.secondaryChallenge) {
          setSetup(parsed);
          setWheelPickedRule(parsed.primaryChallenge);
          return;
        }
      }
    } catch {
      // ignore storage errors
    }

    setSetup(generateCompatibleCareerChallenge());
  }, []);

  useEffect(() => {
    if (!setup || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(setup));
    } catch {
      // ignore storage quota errors
    }
  }, [setup]);

  const handleGenerateCompleteChallenge = () => {
    if (isSpinning) return;
    playClick();
    const next = generateCompatibleCareerChallenge({
      difficulty,
      category,
      clubId: selectedClubId === "random" ? undefined : selectedClubId,
    });
    setSetup(next);
    setWheelPickedRule(next.primaryChallenge);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2400);
    trackEvent("challenge_generate", {
      tool_type: "football_career_mode_challenge",
      difficulty,
      category,
    });
  };

  const handleSpinRequest = () => {
    if (isSpinning) return;
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "football_career_mode_challenge",
      difficulty,
      category,
      entry_count: wheelEntries.length,
    });
  };

  const handleWheelResult = (label: string) => {
    setIsSpinning(false);
    const spunRule =
      CAREER_CHALLENGES.find((c) => c.title === label) ||
      filteredRules[0] ||
      CAREER_CHALLENGES[0];
    setWheelPickedRule(spunRule);

    const generated = generateCompatibleCareerChallenge({
      difficulty,
      clubId: selectedClubId === "random" ? undefined : selectedClubId,
    });
    const isSecondaryCompatible =
      generated.primaryChallenge.id !== spunRule.id &&
      !spunRule.incompatibleTags.some((t) => generated.primaryChallenge.tags.includes(t)) &&
      !generated.primaryChallenge.incompatibleTags.some((t) => spunRule.tags.includes(t));

    setSetup({
      ...generated,
      primaryChallenge: spunRule,
      secondaryChallenge: isSecondaryCompatible
        ? generated.primaryChallenge
        : generated.secondaryChallenge,
    });
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);
  };

  const shareUrl = useMemo(() => {
    if (!setup) return buildToolShareUrl("/football-career-mode-challenge-wheel");
    const token = encodeToolState<SharedCareerPayload>({
      clubId: setup.club.id,
      objectiveId: setup.objective.id,
      primaryId: setup.primaryChallenge.id,
      secondaryId: setup.secondaryChallenge.id,
      difficulty,
    });
    return buildToolShareUrl("/football-career-mode-challenge-wheel", { c: token });
  }, [setup, difficulty]);

  const shareText = setup
    ? `${setup.club.name} with "${setup.primaryChallenge.title}" + "${setup.secondaryChallenge.title}" (${setup.objective.title}). Can you beat my Career Mode challenge?`
    : "Spin a random Football Career Mode Challenge on SpinPickOnline!";

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      {/* Compact Responsive Filter & Generate Bar (fits ~80px on mobile, keeping wheel above the fold) */}
      <div className="mb-3 sm:mb-5 rounded-xl border border-indigo-200 bg-white p-2.5 sm:p-3.5 shadow-xs space-y-2">
        {/* Mobile compact selects */}
        <div className="grid grid-cols-2 gap-2 md:hidden">
          <select
            value={difficulty}
            aria-label="Select challenge difficulty"
            onChange={(e) => {
              const lvl = e.target.value as CareerDifficulty | "all";
              setDifficulty(lvl);
              trackEvent("preset_select", { tool_type: "football_career_mode_challenge", difficulty: lvl });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Difficulty: All</option>
            <option value="easy">Easy Challenges</option>
            <option value="medium">Medium Challenges</option>
            <option value="hard">Hard Challenges</option>
          </select>

          <select
            value={category}
            aria-label="Select challenge category"
            onChange={(e) => {
              const cat = e.target.value as CareerCategory | "all";
              setCategory(cat);
              trackEvent("preset_select", { tool_type: "football_career_mode_challenge", category: cat });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Type: All ({CAREER_CHALLENGES.length})</option>
            <option value="transfers">Transfers</option>
            <option value="academy">Youth Academy</option>
            <option value="budget">Budget &amp; Finance</option>
            <option value="tactical">Tactical</option>
            <option value="rebuild">Rebuild</option>
          </select>
        </div>

        {/* Desktop pills */}
        <div className="hidden md:flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(["all", "easy", "medium", "hard"] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setDifficulty(lvl);
                  trackEvent("preset_select", { tool_type: "football_career_mode_challenge", difficulty: lvl });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer border transition-colors ${
                  difficulty === lvl
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {lvl === "all" ? "All Levels" : lvl}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(["all", "transfers", "academy", "budget", "tactical", "rebuild"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  trackEvent("preset_select", { tool_type: "football_career_mode_challenge", category: cat });
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer border transition-colors ${
                  category === cat
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {cat === "all" ? `All (${CAREER_CHALLENGES.length})` : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Club + Generate single tight row */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-gray-100">
          <select
            id="career-club-select"
            aria-label="Club pool selection"
            value={selectedClubId}
            onChange={(e) => setSelectedClubId(e.target.value)}
            className="flex-1 min-w-0 sm:max-w-xs px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white text-gray-900"
          >
            <option value="random">Random Club (30)</option>
            {CAREER_CLUBS.map((club) => (
              <option key={club.id} value={club.id}>
                {club.name} ({club.league})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleGenerateCompleteChallenge}
            className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer flex-shrink-0"
          >
            <IoSparkles className="w-3.5 h-3.5" />
            <span>Generate Save</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 cursor-pointer flex-shrink-0"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-blue-600" />}
          </button>
        </div>
      </div>

      {/* Main Split Grid: Wheel first -> Briefing Card IMMEDIATELY below on mobile -> Desktop ad */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          <div className="w-full max-w-xl">
            <Wheel
              entries={wheelEntries}
              onResult={handleWheelResult}
              isSpinning={isSpinning}
              result={wheelPickedRule ? wheelPickedRule.title : null}
              onSpinRequest={handleSpinRequest}
              onSegmentTick={playTick}
            />
          </div>

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Career Save Briefing Card + Share Bar (Immediately follows wheel on mobile!) */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-indigo-100 p-3.5 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-gray-900 flex items-center gap-1.5">
                <IoFootballOutline className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-600" />
                <span>Career Save Briefing</span>
              </h2>
              {setup && (
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                    DIFFICULTY_STYLES[setup.primaryChallenge.difficulty]
                  }`}
                >
                  {setup.primaryChallenge.difficulty}
                </span>
              )}
            </div>

            {setup && (
              <div className="space-y-2.5">
                <div className="rounded-xl p-3 bg-slate-900 text-white flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
                      Club
                    </span>
                    <span className="text-base sm:text-lg font-extrabold block truncate">
                      {setup.club.name}
                    </span>
                    <span className="text-[11px] text-slate-300 capitalize">
                      {setup.club.league} • {setup.club.tier} tier
                    </span>
                  </div>
                  <span
                    className="w-8 h-8 rounded-full border-2 border-white/40 flex-shrink-0"
                    style={{ backgroundColor: setup.club.color }}
                  />
                </div>

                <div className="rounded-xl p-2.5 bg-indigo-50 border border-indigo-200">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-indigo-700 flex items-center gap-1">
                    <FiTarget className="w-3 h-3" />
                    Objective
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">
                    {setup.objective.title}
                  </p>
                </div>

                <div className="rounded-xl p-2.5 bg-gray-50 border border-gray-200">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-blue-700 flex items-center gap-1">
                    <FiShield className="w-3 h-3" />
                    Rule 1 ({setup.primaryChallenge.category})
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">
                    {setup.primaryChallenge.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-gray-600 mt-0.5 leading-snug">
                    {setup.primaryChallenge.description}
                  </p>
                </div>

                <div className="rounded-xl p-2.5 bg-gray-50 border border-gray-200">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-purple-700 flex items-center gap-1">
                    <FiLock className="w-3 h-3" />
                    Extra Rule ({setup.secondaryChallenge.category})
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 mt-0.5">
                    {setup.secondaryChallenge.title}
                  </p>
                  <p className="text-[11px] sm:text-xs text-gray-600 mt-0.5 leading-snug">
                    {setup.secondaryChallenge.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGenerateCompleteChallenge}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FiRefreshCw className="w-3.5 h-3.5" />
                  <span>Regenerate Challenge</span>
                </button>
              </div>
            )}

            {/* Collapsible rule browser (collapsed by default to keep mobile compact) */}
            <details className="group border-t border-gray-100 pt-2">
              <summary className="flex items-center justify-between text-xs font-bold text-gray-600 hover:text-indigo-700 cursor-pointer list-none py-1">
                <span>Browse Matching Rules ({filteredRules.length})</span>
                <FiChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
              </summary>
              <div className="max-h-40 overflow-y-auto space-y-1 pt-2 pr-1 custom-scrollbar">
                {filteredRules.map((rule) => (
                  <button
                    key={rule.id}
                    type="button"
                    onClick={() => {
                      const fresh = generateCompatibleCareerChallenge({
                        difficulty,
                        clubId: selectedClubId === "random" ? undefined : selectedClubId,
                      });
                      setSetup({ ...fresh, primaryChallenge: rule });
                      setWheelPickedRule(rule);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg border border-gray-200 hover:border-indigo-300 text-xs font-medium text-gray-800 flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <span className="truncate">{rule.title}</span>
                    <span className="text-[10px] capitalize text-gray-500 flex-shrink-0">
                      {rule.difficulty}
                    </span>
                  </button>
                ))}
              </div>
            </details>
          </div>

          <ToolShareBar
            toolType="football_career_mode_challenge"
            shareUrl={shareUrl}
            shareTitle="Football Career Mode Challenge"
            resultText={shareText}
            cardBadge="Career Mode Challenge"
            cardTitle={
              setup
                ? `${setup.club.name}: ${setup.primaryChallenge.title}`
                : "Career Mode Challenge"
            }
            cardLines={
              setup
                ? [
                    `Club: ${setup.club.name} (${setup.club.league})`,
                    `Objective: ${setup.objective.title}`,
                    `Rule 1: ${setup.primaryChallenge.title}`,
                    `Rule 2: ${setup.secondaryChallenge.title}`,
                  ]
                : []
            }
            cardFileName="career-mode-challenge.png"
            cardAccentColor={setup?.club.color || "#4F46E5"}
            showDownloadCard
            challengeFriendUrl={shareUrl}
            challengeFriendText={shareText}
            onReplay={handleGenerateCompleteChallenge}
            replayLabel="Re-roll"
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
