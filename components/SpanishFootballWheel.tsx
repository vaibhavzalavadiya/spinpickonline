"use client";

import { useState, useEffect, useMemo } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import BulkAddModal from "@/components/BulkAddModal";
import ShareModal from "@/components/ShareModal";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import { ES_FOOTBALL_PRESETS } from "@/lib/international-data";
import {
  generateEntryId,
  generateDefaultColors,
  generateShareUrl,
  decodeWheelFromShare,
  shuffleArraySecure,
} from "@/lib/wheel-utils";
import { FiVolume2, FiVolumeX, FiPlus, FiList, FiTrash2, FiShare2, FiRotateCcw } from "react-icons/fi";
import { IoFootballOutline } from "react-icons/io5";

const STORAGE_KEY = "ruletaDeFutbolV1";

export default function SpanishFootballWheel() {
  const [activePresetId, setActivePresetId] = useState(ES_FOOTBALL_PRESETS[0].id);
  const [entries, setEntries] = useState<WheelEntry[]>(ES_FOOTBALL_PRESETS[0].entries);
  const [removeSelected, setRemoveSelected] = useState(true);
  const [matchup, setMatchup] = useState<[string, string] | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [newClub, setNewClub] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const currentPreset = useMemo(
    () => ES_FOOTBALL_PRESETS.find((p) => p.id === activePresetId) || ES_FOOTBALL_PRESETS[0],
    [activePresetId]
  );

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "ruleta_de_futbol", language: "es" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const shareData = new URLSearchParams(window.location.search).get("share");
    if (shareData) {
      const decoded = decodeWheelFromShare(shareData);
      if (decoded && decoded.entries.length > 0) {
        setEntries(decoded.entries);
        if (decoded.results) setHistory(decoded.results);
        trackEvent("shared_link_open", { tool_type: "ruleta_de_futbol", language: "es", entry_count: decoded.entries.length });
        setToast({ message: "¡Ruleta de fútbol compartida cargada!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { entries?: WheelEntry[]; presetId?: string; history?: string[] };
        if (Array.isArray(parsed.entries) && parsed.entries.length >= 2) setEntries(parsed.entries);
        if (parsed.presetId) setActivePresetId(parsed.presetId);
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries, presetId: activePresetId, history }));
    } catch {
      // ignore storage quota errors
    }
  }, [entries, activePresetId, history]);

  const applyPreset = (id: string) => {
    const found = ES_FOOTBALL_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setActivePresetId(found.id);
    setEntries(found.entries);
    setMatchup(null);
    setResult(null);
    trackEvent("localized_preset_select", { tool_type: "ruleta_de_futbol", preset_id: id, language: "es" });
  };

  const handleSpin = () => {
    if (isSpinning || entries.length < 2) {
      if (entries.length < 2) setToast({ message: "Deja al menos 2 clubes o retos para girar.", type: "error" });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", { tool_type: "ruleta_de_futbol", language: "es", preset_id: activePresetId });
  };

  const handleResult = (picked: string) => {
    setIsSpinning(false);
    setResult(picked);
    setHistory((prev) => [picked, ...prev]);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);
    if (removeSelected) {
      setEntries((prev) => prev.filter((e) => e.label !== picked));
    }
  };

  const generateMatchup = () => {
    if (entries.length < 2) {
      setToast({ message: "Necesitas al menos 2 clubes activos para un partido.", type: "error" });
      return;
    }
    playClick();
    const pair = shuffleArraySecure(entries).slice(0, 2);
    const label = `${pair[0].label} vs ${pair[1].label}`;
    setMatchup([pair[0].label, pair[1].label]);
    setHistory((prev) => [label, ...prev]);
    trackEvent("team_generate", { tool_type: "ruleta_de_futbol", language: "es", preset_id: activePresetId });
    setToast({ message: `Partido generado: ${label}`, type: "success" });
  };

  const addCustomClub = () => {
    const trimmed = newClub.trim();
    if (!trimmed) return;
    const palette = generateDefaultColors(entries.length + 1);
    setEntries((prev) => [...prev, { id: generateEntryId(), label: trimmed, color: palette[prev.length % palette.length] }]);
    setNewClub("");
  };

  const handleBulkAdd = (names: string[]) => {
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const palette = generateDefaultColors(entries.length + cleaned.length);
    setEntries((prev) => [
      ...prev,
      ...cleaned.map((label, idx) => ({ id: generateEntryId(), label, color: palette[(prev.length + idx) % palette.length] })),
    ]);
  };

  const openShare = () => {
    setShareUrl(generateShareUrl(entries, currentPreset.label, history, "/ruleta-de-futbol"));
    setShowShareModal(true);
    trackEvent("wheel_share_open", { tool_type: "ruleta_de_futbol", language: "es" });
  };

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      <div className="mb-4 rounded-xl border border-emerald-200 bg-white p-3 shadow-xs space-y-2">
        <div className="flex flex-wrap gap-1.5 justify-center">
          {ES_FOOTBALL_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                activePresetId === preset.id
                  ? "bg-emerald-700 text-white border-emerald-700"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 pt-1.5 border-t border-gray-100">
          <button
            type="button"
            onClick={generateMatchup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            <IoFootballOutline className="w-4 h-4" />
            Partido 1 vs 1 al Azar
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Activar sonido" : "Silenciar sonido"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-emerald-700" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {matchup && (
            <div className="w-full max-w-xl mb-3 rounded-xl border-2 border-indigo-200 bg-indigo-50/80 p-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 block">
                Enfrentamiento Aleatorio
              </span>
              <p className="text-base sm:text-lg font-extrabold text-gray-900 mt-1">
                {matchup[0]} <span className="text-indigo-700 mx-1">VS</span> {matchup[1]}
              </p>
            </div>
          )}

          <div className="w-full max-w-xl">
            <Wheel
              entries={entries}
              onResult={handleResult}
              isSpinning={isSpinning}
              result={result}
              onSpinRequest={handleSpin}
              onSegmentTick={playTick}
            />
          </div>
          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border-2 border-emerald-100 p-4 space-y-3.5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-gray-900">
              {currentPreset.label} ({entries.length})
            </h2>
            <button
              type="button"
              onClick={() => applyPreset(activePresetId)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
            >
              <FiRotateCcw className="w-3 h-3" /> Restablecer
            </button>
          </div>

          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs font-semibold text-gray-800 cursor-pointer">
            <span>Eliminar club elegido tras girar</span>
            <input
              type="checkbox"
              checked={removeSelected}
              onChange={(e) => setRemoveSelected(e.target.checked)}
              className="w-4 h-4 accent-emerald-700 cursor-pointer"
            />
          </label>

          <div className="flex gap-1.5">
            <input
              type="text"
              value={newClub}
              onChange={(e) => setNewClub(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addCustomClub()}
              placeholder="Añadir club o reto..."
              className="flex-1 min-w-0 px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
            />
            <button
              type="button"
              onClick={addCustomClub}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
            >
              <FiPlus className="w-3.5 h-3.5" /> Añadir
            </button>
            <button
              type="button"
              onClick={() => setShowBulkModal(true)}
              aria-label="Pegar varios clubes"
              className="px-2.5 py-1.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-700 text-xs font-semibold cursor-pointer"
            >
              <FiList className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="max-h-52 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {entries.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs">
                <span className="flex items-center gap-2 min-w-0">
                  <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="font-semibold text-gray-900 truncate">{entry.label}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                  aria-label={`Eliminar ${entry.label}`}
                  className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={openShare}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <FiShare2 className="w-4 h-4" />
            Compartir Ruleta de Fútbol
          </button>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <BulkAddModal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} onAdd={handleBulkAdd} locale="es" />
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} shareUrl={shareUrl} wheelName={currentPreset.label} locale="es" />
    </div>
  );
}
