"use client";

import { useState, useEffect, useMemo } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import ShareModal from "@/components/ShareModal";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import { getSecureRandomInt, copyToClipboard } from "@/lib/wheel-utils";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import { FiVolume2, FiVolumeX, FiRotateCcw, FiCopy, FiShare2 } from "react-icons/fi";
import { MdOutlineCasino } from "react-icons/md";

const NUMBER_PALETTE = [
  "#2563EB",
  "#DC2626",
  "#16A34A",
  "#D97706",
  "#9333EA",
  "#0D9488",
  "#E11D48",
  "#4F46E5",
];

const MAX_RENDERED_WEDGES = 36;
const STORAGE_KEY = "ruletaDeNumerosV1";

interface SharedNumberPayload {
  min: number;
  max: number;
  unique: boolean;
  excluded: number[];
  history: number[];
}

export default function SpanishNumberWheel() {
  const [minVal, setMinVal] = useState(1);
  const [maxVal, setMaxVal] = useState(10);
  const [minInput, setMinInput] = useState("1");
  const [maxInput, setMaxInput] = useState("10");
  const [uniqueMode, setUniqueMode] = useState(true);
  const [drawCount, setDrawCount] = useState(1);
  const [excludedText, setExcludedText] = useState("");
  const [history, setHistory] = useState<number[]>([]);
  const [lastNumber, setLastNumber] = useState<number | null>(null);
  const [rangeError, setRangeError] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "ruleta_de_numeros", language: "es" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = new URLSearchParams(window.location.search).get("num");
    if (token) {
      const payload = decodeToolState<SharedNumberPayload>(token);
      if (payload && Number.isFinite(payload.min) && Number.isFinite(payload.max) && payload.max > payload.min) {
        setMinVal(payload.min);
        setMaxVal(payload.max);
        setMinInput(String(payload.min));
        setMaxInput(String(payload.max));
        setUniqueMode(Boolean(payload.unique));
        if (Array.isArray(payload.excluded)) setExcludedText(payload.excluded.join(", "));
        if (Array.isArray(payload.history)) {
          setHistory(payload.history);
          setLastNumber(payload.history[0] ?? null);
        }
        trackEvent("shared_link_open", { tool_type: "ruleta_de_numeros", language: "es" });
        setToast({ message: "¡Ruleta de números cargada!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SharedNumberPayload>;
        if (typeof parsed.min === "number" && typeof parsed.max === "number" && parsed.max > parsed.min) {
          setMinVal(parsed.min);
          setMaxVal(parsed.max);
          setMinInput(String(parsed.min));
          setMaxInput(String(parsed.max));
        }
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const manualExclusions = useMemo(() => {
    const nums = excludedText
      .split(/[\s,;]+/)
      .map((v) => parseInt(v, 10))
      .filter((n) => !Number.isNaN(n));
    return new Set(nums);
  }, [excludedText]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          min: minVal,
          max: maxVal,
          unique: uniqueMode,
          excluded: Array.from(manualExclusions),
          history: history.slice(0, 50),
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [minVal, maxVal, uniqueMode, manualExclusions, history]);

  const span = maxVal - minVal + 1;
  const isLargeRange = span > MAX_RENDERED_WEDGES;

  const availableCount = useMemo(() => {
    if (span > 10000) {
      const historyCount = uniqueMode
        ? history.filter((n) => n >= minVal && n <= maxVal && !manualExclusions.has(n)).length
        : 0;
      return Math.max(0, span - historyCount - manualExclusions.size);
    }
    const used = new Set(uniqueMode ? history : []);
    let count = 0;
    for (let n = minVal; n <= maxVal; n++) {
      if (!used.has(n) && !manualExclusions.has(n)) count += 1;
    }
    return count;
  }, [minVal, maxVal, span, uniqueMode, history, manualExclusions]);

  // Efficient wheel slice array capped at 36 slices so huge ranges (e.g. 1-1000) stay smooth and legible
  const wheelEntries: WheelEntry[] = useMemo(() => {
    const used = new Set(uniqueMode ? history : []);
    if (!isLargeRange) {
      const items: WheelEntry[] = [];
      for (let n = minVal; n <= maxVal; n++) {
        if (used.has(n) || manualExclusions.has(n)) continue;
        items.push({
          id: `num-${n}`,
          label: String(n),
          color: NUMBER_PALETTE[(n - minVal) % NUMBER_PALETTE.length],
        });
      }
      return items.length >= 2
        ? items
        : [{ id: "num-single", label: items[0]?.label || String(minVal), color: NUMBER_PALETTE[0] }];
    }

    // Representative evenly sampled preview slices across [minVal, maxVal]
    return Array.from({ length: MAX_RENDERED_WEDGES }, (_, idx) => {
      const val = Math.round(minVal + (idx * (maxVal - minVal)) / (MAX_RENDERED_WEDGES - 1));
      return {
        id: `preview-${idx}`,
        label: String(val),
        color: NUMBER_PALETTE[idx % NUMBER_PALETTE.length],
      };
    });
  }, [minVal, maxVal, isLargeRange, uniqueMode, history, manualExclusions]);

  const applyPresetRange = (min: number, max: number) => {
    setMinVal(min);
    setMaxVal(max);
    setMinInput(String(min));
    setMaxInput(String(max));
    setRangeError(null);
    setHistory([]);
    setLastNumber(null);
    trackEvent("localized_preset_select", { tool_type: "ruleta_de_numeros", preset_id: `${min}-${max}`, language: "es" });
  };

  const applyCustomRange = () => {
    const parsedMin = parseInt(minInput, 10);
    const parsedMax = parseInt(maxInput, 10);
    if (Number.isNaN(parsedMin) || Number.isNaN(parsedMax)) {
      setRangeError("Introduce números enteros válidos para mínimo y máximo.");
      return;
    }
    if (parsedMin >= parsedMax) {
      setRangeError("El número máximo debe ser mayor que el mínimo.");
      return;
    }
    if (parsedMax - parsedMin > 1000000) {
      setRangeError("El rango máximo permitido es de 1.000.000 números.");
      return;
    }
    setRangeError(null);
    setMinVal(parsedMin);
    setMaxVal(parsedMax);
    setHistory([]);
    setLastNumber(null);
  };

  const pickSingleSecureNumber = (extraExcluded: Set<number>): number | null => {
    const used = new Set(uniqueMode ? history : []);
    for (const n of manualExclusions) used.add(n);
    for (const n of extraExcluded) used.add(n);

    if (span <= 5000) {
      const pool: number[] = [];
      for (let n = minVal; n <= maxVal; n++) {
        if (!used.has(n)) pool.push(n);
      }
      if (pool.length === 0) return null;
      return pool[getSecureRandomInt(pool.length)];
    }

    // Rejection sampling for very large ranges
    for (let attempt = 0; attempt < 200; attempt++) {
      const candidate = minVal + getSecureRandomInt(span);
      if (!used.has(candidate)) return candidate;
    }
    return null;
  };

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (availableCount < 1) {
      setToast({ message: "Ya salieron todos los números disponibles. Reinicia el historial.", type: "error" });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", { tool_type: "ruleta_de_numeros", language: "es", preset_id: `${minVal}-${maxVal}` });
  };

  const handleWheelResult = (pickedLabel: string) => {
    setIsSpinning(false);
    let chosen: number | null = null;
    if (!isLargeRange) {
      const parsed = parseInt(pickedLabel, 10);
      if (!Number.isNaN(parsed) && !manualExclusions.has(parsed)) {
        chosen = parsed;
      }
    }
    if (chosen === null) {
      chosen = pickSingleSecureNumber(new Set());
    }
    if (chosen === null) return;

    setLastNumber(chosen);
    setHistory((prev) => [chosen, ...prev]);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2400);
  };

  const drawMultipleNumbers = () => {
    const extra = new Set<number>();
    const batch: number[] = [];
    for (let i = 0; i < drawCount; i++) {
      const n = pickSingleSecureNumber(extra);
      if (n === null) break;
      batch.push(n);
      if (uniqueMode) extra.add(n);
    }
    if (batch.length === 0) {
      setToast({ message: "No quedan números disponibles con los filtros actuales.", type: "error" });
      return;
    }
    playClick();
    setLastNumber(batch[0]);
    setHistory((prev) => [...batch.slice().reverse(), ...prev]);
    playWinFanfare();
    setToast({ message: `Números sorteados: ${batch.join(", ")}`, type: "success" });
  };

  const shareUrl = useMemo(() => {
    const token = encodeToolState<SharedNumberPayload>({
      min: minVal,
      max: maxVal,
      unique: uniqueMode,
      excluded: Array.from(manualExclusions),
      history: history.slice(0, 30),
    });
    return buildToolShareUrl("/ruleta-de-numeros", { num: token });
  }, [minVal, maxVal, uniqueMode, manualExclusions, history]);

  const copyHistory = async () => {
    if (history.length === 0) return;
    const ok = await copyToClipboard(history.join(", "));
    if (ok) setToast({ message: "¡Números copiados!", type: "success" });
  };

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      <div className="mb-4 rounded-xl border border-blue-200 bg-white p-3 shadow-xs space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {[
            { min: 1, max: 10, label: "1 al 10" },
            { min: 1, max: 20, label: "1 al 20" },
            { min: 1, max: 50, label: "1 al 50" },
            { min: 1, max: 100, label: "1 al 100" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPresetRange(preset.min, preset.max)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                minVal === preset.min && maxVal === preset.max
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
              }`}
            >
              {preset.label}
            </button>
          ))}

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Activar sonido" : "Silenciar sonido"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-blue-600" />}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1.5 border-t border-gray-100 text-xs">
          <label htmlFor="es-min-num" className="font-bold text-gray-700">Mín:</label>
          <input
            id="es-min-num"
            type="number"
            value={minInput}
            onChange={(e) => setMinInput(e.target.value)}
            className="w-20 px-2 py-1.5 border border-gray-300 rounded-lg bg-white text-center font-semibold"
          />
          <label htmlFor="es-max-num" className="font-bold text-gray-700">Máx:</label>
          <input
            id="es-max-num"
            type="number"
            value={maxInput}
            onChange={(e) => setMaxInput(e.target.value)}
            className="w-24 px-2 py-1.5 border border-gray-300 rounded-lg bg-white text-center font-semibold"
          />
          <button
            type="button"
            onClick={applyCustomRange}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold cursor-pointer"
          >
            Aplicar rango
          </button>
        </div>

        {rangeError && (
          <p className="text-center text-xs font-semibold text-red-600">{rangeError}</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {isLargeRange && (
            <p className="text-[11px] text-gray-600 text-center mb-2">
              Rango de {span} números: se muestran {MAX_RENDERED_WEDGES} segmentos visuales para
              mantener la ruleta legible, sorteando aleatoriamente entre los {span} números reales.
            </p>
          )}
          <div className="w-full max-w-xl">
            <Wheel
              entries={wheelEntries}
              onResult={handleWheelResult}
              isSpinning={isSpinning}
              result={lastNumber !== null ? String(lastNumber) : null}
              onSpinRequest={handleSpinRequest}
              onSegmentTick={playTick}
            />
          </div>
          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border-2 border-blue-100 p-4 sm:p-5 space-y-4">
          {lastNumber !== null && (
            <div className="rounded-xl p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 block">
                Número Elegido ({minVal}–{maxVal})
              </span>
              <p className="text-4xl font-black text-gray-900 mt-1">{lastNumber}</p>
            </div>
          )}

          <div className="flex items-center gap-2">
            <label htmlFor="es-draw-qty" className="text-xs font-bold text-gray-700">Cantidad:</label>
            <select
              id="es-draw-qty"
              value={drawCount}
              onChange={(e) => setDrawCount(Number(e.target.value))}
              className="px-2.5 py-2 text-xs font-bold border border-gray-300 rounded-lg bg-white"
            >
              <option value={1}>1 número</option>
              <option value={3}>3 números</option>
              <option value={5}>5 números</option>
              <option value={10}>10 números</option>
            </select>
            <button
              type="button"
              onClick={drawMultipleNumbers}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <MdOutlineCasino className="w-4 h-4" />
              Sortear {drawCount}
            </button>
          </div>

          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs font-semibold text-gray-800 cursor-pointer">
            <span>Números únicos (no repetir los ya salidos)</span>
            <input
              type="checkbox"
              checked={uniqueMode}
              onChange={(e) => setUniqueMode(e.target.checked)}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
          </label>

          <div>
            <label htmlFor="es-exclude-nums" className="text-xs font-bold text-gray-700 block mb-1">
              Excluir números específicos (separados por coma):
            </label>
            <input
              id="es-exclude-nums"
              type="text"
              value={excludedText}
              onChange={(e) => setExcludedText(e.target.value)}
              placeholder="Ej: 4, 13, 25"
              className="w-full px-3 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-800">
                Historial ({history.length}) • Quedan {availableCount}
              </span>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button type="button" onClick={copyHistory} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline cursor-pointer">
                    <FiCopy className="w-3 h-3" /> Copiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setHistory([]);
                    setLastNumber(null);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-red-600 hover:underline cursor-pointer"
                >
                  <FiRotateCcw className="w-3 h-3" /> Reiniciar
                </button>
              </div>
            </div>

            {history.length > 0 && (
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl bg-gray-50 border border-gray-200">
                {history.map((num, idx) => (
                  <span key={`${num}-${idx}`} className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-xs font-bold text-gray-900">
                    {num}
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold cursor-pointer"
          >
            <FiShare2 className="w-4 h-4" />
            Compartir Rango y Resultados
          </button>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} shareUrl={shareUrl} wheelName={`Ruleta de Números (${minVal}-${maxVal})`} locale="es" />
    </div>
  );
}
