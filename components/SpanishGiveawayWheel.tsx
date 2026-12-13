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
import { ES_SORTEO_PARTICIPANTS, ES_SORTEO_PRIZES } from "@/lib/international-data";
import { findDuplicateParticipantNames } from "@/lib/seasonal-data";
import {
  generateEntryId,
  generateDefaultColors,
  generateShareUrl,
  generateEmbedUrl,
  decodeWheelFromShare,
  getEntryWeight,
  pickWeightedEntryIndex,
  copyToClipboard,
} from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiMaximize2,
  FiMinimize2,
  FiPlus,
  FiList,
  FiTrash2,
  FiCopy,
  FiShare2,
  FiRotateCcw,
  FiAlertTriangle,
} from "react-icons/fi";
import { IoTrophyOutline } from "react-icons/io5";

const STORAGE_KEY = "ruletaParaSorteosV1";
const WEIGHT_STEPS = [1, 2, 3, 5] as const;

export default function SpanishGiveawayWheel() {
  const [mode, setMode] = useState<"participants" | "prizes">("participants");
  const [entries, setEntries] = useState<WheelEntry[]>(ES_SORTEO_PARTICIPANTS);
  const [winnerCount, setWinnerCount] = useState(1);
  const [removeWinners, setRemoveWinners] = useState(true);
  const [winners, setWinners] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const [newLabel, setNewLabel] = useState("");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [obsUrl, setObsUrl] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const totalWeight = useMemo(
    () => entries.reduce((sum, e) => sum + getEntryWeight(e), 0),
    [entries]
  );

  const duplicates = useMemo(
    () => findDuplicateParticipantNames(entries.map((e) => e.label)),
    [entries]
  );

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "ruleta_para_sorteos", language: "es" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const shareData = new URLSearchParams(window.location.search).get("share");
    if (shareData) {
      const decoded = decodeWheelFromShare(shareData);
      if (decoded && decoded.entries.length > 0) {
        setEntries(decoded.entries);
        if (decoded.results && decoded.results.length > 0) {
          setWinners(decoded.results);
          setLastWinner(decoded.results[decoded.results.length - 1]);
        }
        trackEvent("shared_link_open", {
          tool_type: "ruleta_para_sorteos",
          language: "es",
          entry_count: decoded.entries.length,
        });
        setToast({ message: "¡Sorteo compartido cargado!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { entries?: WheelEntry[]; winners?: string[]; mode?: "participants" | "prizes" };
        if (Array.isArray(parsed.entries) && parsed.entries.length > 0) setEntries(parsed.entries);
        if (Array.isArray(parsed.winners)) setWinners(parsed.winners);
        if (parsed.mode) setMode(parsed.mode);
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries, winners, mode }));
    } catch {
      // ignore quota errors
    }
  }, [entries, winners, mode]);

  const switchMode = (nextMode: "participants" | "prizes") => {
    setMode(nextMode);
    setEntries(nextMode === "participants" ? ES_SORTEO_PARTICIPANTS : ES_SORTEO_PRIZES);
    setWinners([]);
    setLastWinner(null);
    trackEvent("localized_preset_select", {
      tool_type: "ruleta_para_sorteos",
      preset_id: nextMode,
      language: "es",
    });
  };

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (entries.length < 2) {
      setToast({ message: "Añade al menos 2 participantes o premios para sortear.", type: "error" });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "ruleta_para_sorteos",
      language: "es",
      entry_count: entries.length,
    });
  };

  const handleWheelResult = (pickedLabel: string) => {
    setIsSpinning(false);
    setLastWinner(pickedLabel);
    setWinners((prev) => [pickedLabel, ...prev]);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);
    trackEvent("giveaway_complete", {
      tool_type: "ruleta_para_sorteos",
      language: "es",
      entry_count: entries.length,
    });

    if (removeWinners && mode === "participants") {
      setEntries((prev) => prev.filter((e) => e.label !== pickedLabel));
    }
  };

  const drawMultipleWinners = () => {
    if (entries.length < 1) return;
    const count = Math.min(winnerCount, entries.length);
    let working = [...entries];
    const picked: string[] = [];

    for (let i = 0; i < count; i++) {
      if (working.length === 0) break;
      const idx = pickWeightedEntryIndex(working);
      const chosen = working[idx];
      picked.push(chosen.label);
      if (removeWinners) {
        working = working.filter((_, wIdx) => wIdx !== idx);
      }
    }

    setWinners((prev) => [...picked.slice().reverse(), ...prev]);
    setLastWinner(picked[0] || null);
    if (removeWinners) setEntries(working);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);
    trackEvent("giveaway_complete", {
      tool_type: "ruleta_para_sorteos",
      language: "es",
      entry_count: entries.length,
    });
    setToast({ message: `¡${picked.length} ganador(es) seleccionados al azar!`, type: "success" });
  };

  const removeDuplicates = () => {
    const seen = new Set<string>();
    const unique: WheelEntry[] = [];
    for (const item of entries) {
      const k = item.label.trim().toLowerCase();
      if (!seen.has(k)) {
        seen.add(k);
        unique.push(item);
      }
    }
    setEntries(unique);
    setToast({ message: "Participantes duplicados eliminados.", type: "success" });
  };

  const addEntry = () => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const palette = generateDefaultColors(entries.length + 1);
    setEntries((prev) => [
      ...prev,
      { id: generateEntryId(), label: trimmed, color: palette[prev.length % palette.length] },
    ]);
    setNewLabel("");
  };

  const handleBulkAdd = (names: string[]) => {
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const palette = generateDefaultColors(entries.length + cleaned.length);
    setEntries((prev) => [
      ...prev,
      ...cleaned.map((label, idx) => ({
        id: generateEntryId(),
        label,
        color: palette[(prev.length + idx) % palette.length],
      })),
    ]);
  };

  const cycleWeight = (idx: number) => {
    setEntries((prev) => {
      const updated = [...prev];
      const cur = getEntryWeight(updated[idx]);
      const pos = WEIGHT_STEPS.indexOf(cur as (typeof WEIGHT_STEPS)[number]);
      const next = WEIGHT_STEPS[(pos + 1) % WEIGHT_STEPS.length];
      updated[idx] = { ...updated[idx], weight: next === 1 ? undefined : next };
      return updated;
    });
  };

  const openShareModal = () => {
    const url = generateShareUrl(
      entries,
      mode === "participants" ? "Sorteo Online" : "Ruleta de Premios",
      winners,
      "/ruleta-para-sorteos"
    );
    setShareUrl(url);
    setEmbedUrl(generateEmbedUrl(entries, { wheelName: "Ruleta para Sorteos" }));
    setObsUrl(generateEmbedUrl(entries, { wheelName: "Ruleta para Sorteos", darkMode: true, obsOverlay: true }));
    setShowShareModal(true);
    trackEvent("wheel_share_open", { language: "es", tool_type: "ruleta_para_sorteos", entry_count: entries.length });
  };

  const copyWinnersText = async () => {
    if (winners.length === 0) return;
    const text = winners.map((w, i) => `${i + 1}. ${w}`).join("\n");
    const ok = await copyToClipboard(text);
    if (ok) setToast({ message: "¡Lista de ganadores copiada!", type: "success" });
  };

  return (
    <div className={`w-full mx-auto ${isFullscreen ? "fixed inset-0 z-50 bg-white overflow-y-auto p-4 sm:p-8" : ""}`}>
      <Confetti isActive={showConfetti} />

      {/* Top Mode & Multi-winner Controls */}
      <div className="mb-4 rounded-xl border border-amber-200 bg-white p-3 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => switchMode("participants")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              mode === "participants" ? "bg-amber-600 text-white border-amber-600" : "bg-gray-50 text-gray-700 border-gray-200"
            }`}
          >
            Participantes
          </button>
          <button
            type="button"
            onClick={() => switchMode("prizes")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
              mode === "prizes" ? "bg-purple-600 text-white border-purple-600" : "bg-gray-50 text-gray-700 border-gray-200"
            }`}
          >
            Premios con Peso
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <label htmlFor="es-multi-winners" className="text-xs font-bold text-gray-700">
            Ganadores:
          </label>
          <select
            id="es-multi-winners"
            value={winnerCount}
            onChange={(e) => setWinnerCount(Number(e.target.value))}
            className="px-2 py-1.5 text-xs font-bold rounded-lg border border-gray-300 bg-white"
          >
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={5}>5</option>
          </select>
          <button
            type="button"
            onClick={drawMultipleWinners}
            disabled={entries.length < 1 || isSpinning}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            Sortear {winnerCount} {winnerCount === 1 ? "Ganador" : "Ganadores"}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Activar sonido" : "Silenciar sonido"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-amber-600" />}
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isFullscreen ? <FiMinimize2 className="w-4 h-4" /> : <FiMaximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          <div className="w-full max-w-xl">
            <Wheel
              entries={entries}
              onResult={handleWheelResult}
              isSpinning={isSpinning}
              result={lastWinner}
              onSpinRequest={handleSpinRequest}
              onSegmentTick={playTick}
            />
          </div>

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border-2 border-amber-100 p-4 space-y-4 lg:sticky lg:top-24">
          {duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-2.5 flex items-center justify-between gap-2 text-xs text-amber-900">
              <span className="flex items-center gap-1.5">
                <FiAlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                Duplicado detectado: <strong>{duplicates[0]}</strong>
              </span>
              <button
                type="button"
                onClick={removeDuplicates}
                className="px-2.5 py-1 rounded-md bg-amber-600 text-white font-bold cursor-pointer flex-shrink-0"
              >
                Limpiar
              </button>
            </div>
          )}

          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs font-semibold text-gray-800 cursor-pointer">
            <span>Eliminar ganador tras cada giro</span>
            <input
              type="checkbox"
              checked={removeWinners}
              onChange={(e) => setRemoveWinners(e.target.checked)}
              className="w-4 h-4 accent-amber-600 cursor-pointer"
            />
          </label>

          <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-700 flex items-center gap-1">
                <FiPlus className="text-amber-600" />
                Añadir {mode === "participants" ? "Participante" : "Premio"}
              </span>
              <button
                type="button"
                onClick={() => setShowBulkModal(true)}
                className="font-semibold text-amber-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <FiList className="w-3 h-3" />
                Pegar lista
              </button>
            </div>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addEntry()}
                placeholder={mode === "participants" ? "@usuario o nombre..." : "Premio..."}
                className="flex-1 min-w-0 px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white"
              />
              <button
                type="button"
                onClick={addEntry}
                className="px-4 py-1.5 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-700 text-white cursor-pointer"
              >
                Añadir
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {entries.map((entry, idx) => {
              const w = getEntryWeight(entry);
              const pct = totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0;
              return (
                <div key={entry.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs">
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: entry.color }} />
                    <span className="font-semibold text-gray-900 truncate">{entry.label}</span>
                  </span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => cycleWeight(idx)}
                      className="px-1.5 py-0.5 rounded bg-gray-100 hover:bg-amber-100 text-gray-700 font-bold cursor-pointer"
                      title="Cambiar probabilidad"
                    >
                      {w}x ({pct}%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                      aria-label={`Eliminar ${entry.label}`}
                      className="p-1 text-gray-400 hover:text-red-600 cursor-pointer"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {winners.length > 0 && (
            <div className="pt-2 border-t border-gray-200 space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold text-gray-900 flex items-center gap-1">
                  <IoTrophyOutline className="text-amber-600 w-4 h-4" />
                  Ganadores ({winners.length})
                </h2>
                <div className="flex items-center gap-2 text-xs">
                  <button type="button" onClick={copyWinnersText} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline cursor-pointer">
                    <FiCopy className="w-3 h-3" /> Copiar
                  </button>
                  <button type="button" onClick={() => setWinners([])} className="font-semibold text-red-600 hover:underline cursor-pointer">
                    Limpiar
                  </button>
                </div>
              </div>
              <ul className="space-y-1 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
                {winners.map((w, i) => (
                  <li key={`${w}-${i}`} className="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-gray-900 flex justify-between">
                    <span className="truncate">{w}</span>
                    <span className="text-amber-700">#{winners.length - i}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={openShareModal}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
            >
              <FiShare2 className="w-3.5 h-3.5" />
              Compartir Sorteo
            </button>
            <button
              type="button"
              onClick={() => switchMode(mode)}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold cursor-pointer"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <BulkAddModal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} onAdd={handleBulkAdd} locale="es" />
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareUrl={shareUrl}
        embedUrl={embedUrl}
        obsUrl={obsUrl}
        wheelName={mode === "participants" ? "Sorteo Online" : "Ruleta de Premios"}
        locale="es"
      />
    </div>
  );
}
