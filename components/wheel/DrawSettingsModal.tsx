"use client";

import { useEffect, useState } from "react";
import { WheelUILabels } from "@/lib/wheel-locales";
import { FiX, FiMinus, FiPlus, FiPauseCircle, FiCheckCircle } from "react-icons/fi";

export interface DrawRuleSettings {
  winnerCount: number;
  noRepeats: boolean;
  pauseToShowWinner: boolean;
}

interface DrawSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalEntries: number;
  initialSettings: DrawRuleSettings;
  onApply: (settings: DrawRuleSettings) => void;
  ui: WheelUILabels;
}

export default function DrawSettingsModal({
  isOpen,
  onClose,
  totalEntries,
  initialSettings,
  onApply,
  ui,
}: DrawSettingsModalProps) {
  const [winnerCount, setWinnerCount] = useState(initialSettings.winnerCount);
  const [noRepeats, setNoRepeats] = useState(initialSettings.noRepeats);
  const [pauseToShowWinner, setPauseToShowWinner] = useState(initialSettings.pauseToShowWinner);

  useEffect(() => {
    if (isOpen) {
      setWinnerCount(initialSettings.winnerCount);
      setNoRepeats(initialSettings.noRepeats);
      setPauseToShowWinner(initialSettings.pauseToShowWinner);
    }
  }, [isOpen, initialSettings]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxAllowed = noRepeats ? Math.max(1, totalEntries) : Math.max(20, totalEntries);
  const effectiveWinners = Math.min(Math.max(1, winnerCount), maxAllowed);

  const handleSetNoRepeats = (nextNoRepeats: boolean) => {
    setNoRepeats(nextNoRepeats);
    if (nextNoRepeats && totalEntries > 0 && winnerCount > totalEntries) {
      setWinnerCount(totalEntries);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="draw-settings-title"
          onClick={(e) => e.stopPropagation()}
          className="bg-white w-full sm:max-w-[420px] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] max-h-[92vh] overflow-y-auto pointer-events-auto"
        >
          {/* Sheet header */}
          <div className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-[#E4E8F2] flex items-center justify-between">
            <h2 id="draw-settings-title" className="text-base sm:text-lg font-bold text-[#10132E]">
              {ui.drawSettingsTitle}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={ui.closeLabel}
              className="min-w-[36px] min-h-[36px] -mr-1 inline-flex items-center justify-center rounded-xl text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          <div className="p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-5 space-y-4">

            {/* Number of winners stepper */}
            <div>
              <label className="text-sm font-semibold text-[#10132E] block mb-2">
                {ui.numWinnersLabel}
              </label>
              <div className="h-14 rounded-2xl border border-[#E4E8F2] bg-white flex items-center justify-between px-3">
                <button
                  type="button"
                  onClick={() => setWinnerCount((c) => Math.max(1, c - 1))}
                  disabled={effectiveWinners <= 1}
                  aria-label="Decrease number of winners"
                  className="min-w-[48px] min-h-[44px] rounded-xl inline-flex items-center justify-center text-[#245BFF] hover:bg-[#F7F8FC] disabled:text-[#CBD5E1] cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <FiMinus className="w-5 h-5" />
                </button>
                <span className="text-2xl font-extrabold text-[#10132E] tabular-nums">
                  {effectiveWinners}
                </span>
                <button
                  type="button"
                  onClick={() => setWinnerCount((c) => Math.min(maxAllowed, c + 1))}
                  disabled={effectiveWinners >= maxAllowed}
                  aria-label="Increase number of winners"
                  className="min-w-[48px] min-h-[44px] rounded-xl inline-flex items-center justify-center text-[#245BFF] hover:bg-[#F7F8FC] disabled:text-[#CBD5E1] cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <FiPlus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* No repeats vs Allow repeats radio options */}
            <div className="divide-y divide-[#E4E8F2] border-y border-[#E4E8F2]">
              <button
                type="button"
                role="radio"
                aria-checked={noRepeats}
                onClick={() => handleSetNoRepeats(true)}
                className="w-full py-3.5 text-left flex items-start gap-3 cursor-pointer"
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${noRepeats ? "border-[#245BFF]" : "border-[#CBD5E1]"
                    }`}
                >
                  {noRepeats && <span className="w-2.5 h-2.5 rounded-full bg-[#245BFF]" />}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#10132E]">{ui.noRepeatsLabel}</p>
                  <p className="text-xs text-[#59627B] mt-0.5">{ui.noRepeatsDesc}</p>
                </div>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={!noRepeats}
                onClick={() => handleSetNoRepeats(false)}
                className="w-full py-3.5 text-left flex items-center gap-3 cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${!noRepeats ? "border-[#245BFF]" : "border-[#CBD5E1]"
                    }`}
                >
                  {!noRepeats && <span className="w-2.5 h-2.5 rounded-full bg-[#245BFF]" />}
                </span>
                <p className="text-sm font-semibold text-[#10132E]">{ui.allowRepeatsLabel}</p>
              </button>
            </div>

            {/* After each spin */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#59627B] mb-2">
                {ui.afterSpinHeading}
              </p>
              <div className="min-h-[48px] py-2 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#10132E]">
                  <FiPauseCircle className="w-4 h-4 text-[#59627B]" />
                  <span>{ui.pauseToShowWinnerLabel}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pauseToShowWinner}
                  aria-label={ui.pauseToShowWinnerLabel}
                  onClick={() => setPauseToShowWinner((v) => !v)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${pauseToShowWinner ? "bg-[#245BFF]" : "bg-[#CBD5E1]"
                    }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${pauseToShowWinner ? "translate-x-[22px]" : "translate-x-[2px]"
                      }`}
                  />
                </button>
              </div>
            </div>

            {/* Summary reassurance card */}
            <div className="rounded-xl bg-[#F0F7FF] border border-[#DCE8FA] p-3.5 flex items-start gap-3">
              <FiCheckCircle className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#10132E]">
                  {ui.drawSummaryLine(effectiveWinners, totalEntries)}
                </p>
                <p className="text-xs text-[#59627B] mt-0.5">{ui.listStaysIntactHint}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onApply({
                  winnerCount: effectiveWinners,
                  noRepeats,
                  pauseToShowWinner,
                });
                onClose();
              }}
              className="w-full min-h-[48px] rounded-xl sp-btn-primary text-sm font-bold text-white shadow-md hover:shadow-lg cursor-pointer transition-all"
            >
              {ui.applyRulesBtn}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
