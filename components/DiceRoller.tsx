"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { getSecureRandomInt, copyToClipboard } from "@/lib/wheel-utils";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import { FiRotateCcw, FiCopy, FiCheck, FiVolume2, FiVolumeX } from "react-icons/fi";
import { MdOutlineCasino } from "react-icons/md";

interface DiceResult {
  id: number;
  dice: number[];
  total: number;
  sides: number;
}

const DICE_COUNTS = [1, 2, 3, 4, 5, 6] as const;
const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
const QUICK_PRESETS = [
  { label: "1d6", count: 1, sides: 6 },
  { label: "2d6", count: 2, sides: 6 },
  { label: "1d20", count: 1, sides: 20 },
  { label: "3d6", count: 3, sides: 6 },
  { label: "1d100", count: 1, sides: 100 },
] as const;

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [28, 28],
    [50, 50],
    [72, 72],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [28, 28],
    [72, 28],
    [50, 50],
    [28, 72],
    [72, 72],
  ],
  6: [
    [28, 25],
    [72, 25],
    [28, 50],
    [72, 50],
    [28, 75],
    [72, 75],
  ],
};

function DieFace({
  value,
  sides,
  rolling,
  idle = false,
}: {
  value: number;
  sides: number;
  rolling: boolean;
  idle?: boolean;
}) {
  const isCriticalHigh = !idle && !rolling && sides >= 6 && value === sides;
  const isCriticalLow = !idle && !rolling && sides >= 20 && value === 1;

  const borderClass = idle
    ? "border-[#E4E8F2] bg-white/80 text-[#94A3B8]"
    : isCriticalHigh
      ? "border-emerald-400 bg-emerald-50/70 text-[#059669]"
      : isCriticalLow
        ? "border-red-300 bg-red-50/70 text-[#DC2626]"
        : "border-[#E4E8F2] bg-white text-[#10132E]";

  return (
    <div
      className={`relative w-[76px] h-[76px] sm:w-[92px] sm:h-[92px] rounded-2xl border shadow-[0_3px_12px_rgba(16,19,46,0.08)] flex items-center justify-center transition-transform duration-150 select-none ${borderClass} ${
        rolling ? "scale-95 -rotate-6 animate-pulse" : ""
      }`}
    >
      {sides === 6 && !idle && PIP_POSITIONS[value] ? (
        <svg viewBox="0 0 100 100" className="w-12 h-12 sm:w-14 sm:h-14" aria-hidden="true">
          {PIP_POSITIONS[value].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={10.5}
              className={isCriticalHigh ? "fill-[#059669]" : "fill-[#10132E]"}
            />
          ))}
        </svg>
      ) : (
        <>
          <span className="absolute top-1.5 right-2 text-[10px] font-bold tracking-wide text-[#59627B]/70 uppercase">
            D{sides}
          </span>
          <span
            className={`font-extrabold tabular-nums ${
              idle
                ? "text-xl sm:text-2xl"
                : sides === 100
                  ? "text-2xl sm:text-3xl"
                  : "text-3xl sm:text-4xl"
            }`}
          >
            {idle ? "?" : value}
          </span>
        </>
      )}
    </div>
  );
}

export default function DiceRoller() {
  const [diceCount, setDiceCount] = useState<number>(1);
  const [sides, setSides] = useState<number>(6);
  const [results, setResults] = useState<number[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<DiceResult[]>([]);
  const [totalRolls, setTotalRolls] = useState(0);
  const [copied, setCopied] = useState(false);

  const rollIdRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const rollDice = useCallback(() => {
    if (isRolling) return;
    playClick();
    setIsRolling(true);
    setCopied(false);

    if (intervalRef.current) clearInterval(intervalRef.current);
    let animCount = 0;

    intervalRef.current = setInterval(() => {
      const tempResults = Array.from({ length: diceCount }, () => getSecureRandomInt(sides) + 1);
      setResults(tempResults);
      if (animCount % 2 === 0) playTick();
      animCount++;

      if (animCount >= 10) {
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
        const finalResults = Array.from({ length: diceCount }, () => getSecureRandomInt(sides) + 1);
        const sum = finalResults.reduce((a, b) => a + b, 0);
        rollIdRef.current += 1;

        setResults(finalResults);
        setHistory((prev) => [
          { id: rollIdRef.current, dice: finalResults, total: sum, sides },
          ...prev.slice(0, 19),
        ]);
        setTotalRolls((prev) => prev + 1);
        setIsRolling(false);
        playWinFanfare();
        trackEvent("tool_action", {
          tool_type: "dice_roller",
          dice_count: diceCount,
          sides,
        });
      }
    }, 55);
  }, [isRolling, diceCount, sides, playClick, playTick, playWinFanfare]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
      rollDice();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rollDice]);

  const total = results.reduce((a, b) => a + b, 0);
  const average =
    history.length > 0
      ? (history.reduce((a, b) => a + b.total, 0) / history.length).toFixed(1)
      : "—";

  const handleReset = () => {
    if (totalRolls === 0 && results.length === 0) return;
    playClick();
    setResults([]);
    setHistory([]);
    setTotalRolls(0);
    setCopied(false);
  };

  const handleCopyResult = async () => {
    if (results.length === 0) return;
    const text =
      diceCount > 1
        ? `Rolled ${diceCount}d${sides}: [${results.join(", ")}] = ${total}`
        : `Rolled 1d${sides}: ${total}`;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const applyPreset = (count: number, nextSides: number) => {
    if (isRolling) return;
    playClick();
    setDiceCount(count);
    setSides(nextSides);
    setResults([]);
    setCopied(false);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Toolbar: Quick Presets + Sound & Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4E8F2]">
        <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-[11px] font-semibold text-[#59627B] uppercase tracking-wider shrink-0 mr-1">
            Presets
          </span>
          {QUICK_PRESETS.map((preset) => {
            const active = diceCount === preset.count && sides === preset.sides;
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                disabled={isRolling}
                onClick={() => applyPreset(preset.count, preset.sides)}
                className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                  active
                    ? "bg-[#245BFF] text-white border-[#245BFF]"
                    : "bg-white text-[#10132E] border-[#E4E8F2] hover:border-[#245BFF]/40"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sounds" : "Mute sounds"}
            title={isMuted ? "Unmute sounds" : "Mute sounds"}
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer transition-colors"
          >
            {isMuted ? (
              <FiVolumeX className="w-4 h-4" />
            ) : (
              <FiVolume2 className="w-4 h-4 text-[#245BFF]" />
            )}
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={totalRolls === 0 && results.length === 0}
            className="min-h-[34px] px-2.5 rounded-xl text-xs font-semibold text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FiRotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Dice Tray */}
      <button
        type="button"
        onClick={rollDice}
        disabled={isRolling}
        aria-label={`Roll ${diceCount}d${sides}`}
        className="w-full min-h-[150px] sm:min-h-[172px] rounded-2xl bg-[#F7F8FC] border border-dashed border-[#CBD5E1] hover:border-[#245BFF]/50 p-4 sm:p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors disabled:cursor-not-allowed"
      >
        <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
          {results.length === 0
            ? Array.from({ length: diceCount }).map((_, idx) => (
                <DieFace key={`idle-${idx}`} value={idx + 1} sides={sides} rolling={false} idle />
              ))
            : results.map((value, idx) => (
                <DieFace key={`die-${idx}`} value={value} sides={sides} rolling={isRolling} />
              ))}
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#59627B]">
          {results.length === 0 ? (
            <span>
              Tap tray or button to roll <strong className="text-[#10132E]">{diceCount}d{sides}</strong>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="text-[#59627B]">
                {diceCount > 1 ? `${diceCount}d${sides} Total:` : `1d${sides} Result:`}
              </span>
              <span className="text-xl sm:text-2xl font-extrabold text-[#10132E] tabular-nums">
                {total}
              </span>
            </span>
          )}
        </div>
      </button>

      {/* Primary Action Row */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={rollDice}
          disabled={isRolling}
          className="flex-1 min-h-[48px] sm:min-h-[52px] px-5 py-3 sp-btn-primary text-white font-bold text-sm sm:text-base rounded-xl shadow-md hover:shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
        >
          <MdOutlineCasino className={`text-xl ${isRolling ? "animate-spin" : ""}`} />
          <span>{isRolling ? "Rolling..." : `Roll ${diceCount}d${sides}`}</span>
        </button>

        {results.length > 0 && !isRolling && (
          <button
            type="button"
            onClick={handleCopyResult}
            className="min-h-[48px] sm:min-h-[52px] px-4 rounded-xl bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          >
            {copied ? (
              <>
                <FiCheck className="w-4 h-4 text-[#059669]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <FiCopy className="w-4 h-4 text-[#59627B]" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Tactile Dice & Sides Selectors */}
      <div className="space-y-3.5 pt-1">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-[#59627B]">Number of dice</span>
            <span className="text-[11px] font-medium text-[#59627B] tabular-nums">
              {diceCount} {diceCount === 1 ? "die" : "dice"}
            </span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {DICE_COUNTS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={diceCount === n}
                disabled={isRolling}
                onClick={() => applyPreset(n, sides)}
                className={`min-h-[40px] rounded-xl text-sm font-semibold border transition-colors cursor-pointer tabular-nums disabled:opacity-50 ${
                  diceCount === n
                    ? "bg-[#245BFF] text-white border-[#245BFF] shadow-2xs"
                    : "bg-white text-[#10132E] border-[#E4E8F2] hover:border-[#245BFF]/40"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-[#59627B]">Die type</span>
            <span className="text-[11px] font-medium text-[#59627B] tabular-nums">
              1–{sides}
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
            {DICE_SIDES.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={sides === n}
                disabled={isRolling}
                onClick={() => applyPreset(diceCount, n)}
                className={`min-h-[40px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer tabular-nums disabled:opacity-50 ${
                  sides === n
                    ? "bg-[#8B2CFF] text-white border-[#8B2CFF] shadow-2xs"
                    : "bg-white text-[#10132E] border-[#E4E8F2] hover:border-[#8B2CFF]/40"
                }`}
              >
                D{n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live Stats & Recent History */}
      {totalRolls > 0 && (
        <div className="border-t border-[#E4E8F2] pt-4 space-y-3">
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-2.5 sm:p-3 text-center">
              <div className="text-[11px] font-semibold text-[#59627B]">Rolls</div>
              <div className="text-lg sm:text-xl font-extrabold text-[#10132E] tabular-nums">
                {totalRolls}
              </div>
            </div>
            <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-2.5 sm:p-3 text-center">
              <div className="text-[11px] font-semibold text-[#59627B]">Last Total</div>
              <div className="text-lg sm:text-xl font-extrabold text-[#245BFF] tabular-nums">
                {history[0]?.total ?? "—"}
              </div>
            </div>
            <div className="rounded-xl border border-[#E4E8F2] bg-[#F7F8FC]/60 p-2.5 sm:p-3 text-center">
              <div className="text-[11px] font-semibold text-[#59627B]">Average</div>
              <div className="text-lg sm:text-xl font-extrabold text-[#8B2CFF] tabular-nums">
                {average}
              </div>
            </div>
          </div>

          {history.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <span className="text-[11px] font-semibold text-[#59627B] uppercase tracking-wider shrink-0 mr-0.5">
                Recent
              </span>
              {history.slice(0, 12).map((roll, idx) => (
                <span
                  key={roll.id}
                  title={`${roll.dice.length}d${roll.sides}: [${roll.dice.join(", ")}] = ${roll.total}`}
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold tabular-nums shrink-0 border ${
                    idx === 0
                      ? "bg-[#F1F5FF] text-[#245BFF] border-[#245BFF]/30"
                      : "bg-white text-[#59627B] border-[#E4E8F2]"
                  }`}
                >
                  {roll.total}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
