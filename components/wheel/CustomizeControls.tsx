"use client";

import { WHEEL_COLOR_PALETTES } from "@/lib/wheel-utils";
import { WheelCustomizationPrefs, SpinSpeedPreset } from "@/lib/types";
import { WheelUILabels } from "@/lib/wheel-locales";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import { FiCheck, FiVolume2, FiVolumeX, FiMoon, FiZap, FiFastForward, FiPlay } from "react-icons/fi";
import { IoSparkles } from "react-icons/io5";

interface CustomizeControlsProps {
  ui: WheelUILabels;
  paletteId: string;
  spinSpeed: SpinSpeedPreset;
  confettiEnabled: boolean;
  soundEnabled: boolean;
  darkStage: boolean;
  onSelectPalette: (paletteId: string) => void;
  onChangeSpinSpeed: (speed: SpinSpeedPreset) => void;
  onToggleSound: () => void;
  onToggleConfetti: () => void;
  onToggleDarkStage: () => void;
  onApply: () => void;
}

export default function CustomizeControls({
  ui,
  paletteId,
  spinSpeed,
  confettiEnabled,
  soundEnabled,
  darkStage,
  onSelectPalette,
  onChangeSpinSpeed,
  onToggleSound,
  onToggleConfetti,
  onToggleDarkStage,
  onApply,
}: CustomizeControlsProps) {
  const activePalette =
    WHEEL_COLOR_PALETTES.find((p) => p.id === paletteId) || WHEEL_COLOR_PALETTES[0];

  const speedOptions: Array<{
    key: WheelCustomizationPrefs["spinSpeed"];
    label: string;
    icon: "fast" | "normal" | "dramatic";
  }> = [
    { key: "fast", label: ui.speedFast.replace(/\s*\([^)]*\)/, ""), icon: "fast" },
    { key: "normal", label: ui.speedNormal.replace(/\s*\([^)]*\)/, ""), icon: "normal" },
    { key: "dramatic", label: ui.speedDramatic.replace(/\s*\([^)]*\)/, ""), icon: "dramatic" },
  ];

  return (
    <div className="space-y-5">
      {/* Colors Swatches */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-bold text-[#10132E]">{ui.colorsHeading}</span>
          <span className="text-xs font-semibold text-[#245BFF]">{activePalette.label}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          {WHEEL_COLOR_PALETTES.map((palette) => {
            const isSelected = activePalette.id === palette.id;
            return (
              <button
                key={palette.id}
                type="button"
                onClick={() => onSelectPalette(palette.id)}
                title={palette.label}
                aria-label={palette.label}
                aria-pressed={isSelected}
                className={`relative p-1 rounded-full transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? "ring-[2.5px] ring-[#245BFF] ring-offset-2"
                    : "hover:scale-105 opacity-90 hover:opacity-100"
                }`}
              >
                <WheelThumbnailSvg colors={palette.colors.slice(0, 5)} size={48} />
                {isSelected && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#245BFF] text-white flex items-center justify-center border-2 border-white shadow-xs">
                    <FiCheck className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Spin Speed Segmented Control */}
      <div>
        <span className="text-sm font-bold text-[#10132E] block mb-2.5">{ui.spinSpeedShortLabel}</span>
        <div className="grid grid-cols-3 rounded-xl border border-[#E4E8F2] bg-[#F7F8FC] p-1 gap-1">
          {speedOptions.map((opt) => {
            const isActive = spinSpeed === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeSpinSpeed(opt.key)}
                aria-pressed={isActive}
                className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  isActive
                    ? "bg-[#245BFF] text-white shadow-xs"
                    : "text-[#59627B] hover:text-[#10132E] hover:bg-white/70"
                }`}
              >
                {opt.icon === "fast" && <FiZap className="w-3.5 h-3.5 shrink-0" />}
                {opt.icon === "normal" && <FiPlay className="w-3.5 h-3.5 shrink-0" />}
                {opt.icon === "dramatic" && <FiFastForward className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggle Switches */}
      <div className="divide-y divide-[#E4E8F2] border-t border-b border-[#E4E8F2]">
        <div className="min-h-[48px] py-2 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#10132E]">
            {soundEnabled ? (
              <FiVolume2 className="w-4 h-4 text-[#59627B]" />
            ) : (
              <FiVolumeX className="w-4 h-4 text-[#59627B]" />
            )}
            <span>{ui.soundToggleLabel}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label={ui.soundToggleLabel}
            onClick={onToggleSound}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
              soundEnabled ? "bg-[#245BFF]" : "bg-[#CBD5E1]"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                soundEnabled ? "translate-x-[22px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="min-h-[48px] py-2 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#10132E]">
            <IoSparkles className="w-4 h-4 text-[#59627B]" />
            <span>{ui.confettiToggleLabel}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={confettiEnabled}
            aria-label={ui.confettiToggleLabel}
            onClick={onToggleConfetti}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
              confettiEnabled ? "bg-[#245BFF]" : "bg-[#CBD5E1]"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                confettiEnabled ? "translate-x-[22px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>

        <div className="min-h-[48px] py-2 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2.5 text-sm font-medium text-[#10132E]">
            <FiMoon className="w-4 h-4 text-[#59627B]" />
            <span>{ui.darkStageToggleLabel}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={darkStage}
            aria-label={ui.darkStageToggleLabel}
            onClick={onToggleDarkStage}
            className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer shrink-0 ${
              darkStage ? "bg-[#245BFF]" : "bg-[#CBD5E1]"
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${
                darkStage ? "translate-x-[22px]" : "translate-x-[2px]"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Primary Apply Changes CTA */}
      <button
        type="button"
        onClick={onApply}
        className="w-full min-h-[48px] rounded-xl sp-btn-primary text-sm font-bold text-white shadow-md hover:shadow-lg transition-all cursor-pointer active:scale-[0.99]"
      >
        {ui.applyChangesBtn}
      </button>
    </div>
  );
}
