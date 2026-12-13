"use client";

import { useState, useEffect } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import Toast from "@/components/Toast";
import ShareModal from "@/components/ShareModal";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import { ES_YES_NO_BASE, ES_YES_NO_MAYBE } from "@/lib/international-data";
import { generateShareUrl, decodeWheelFromShare } from "@/lib/wheel-utils";
import { FiVolume2, FiVolumeX, FiRotateCcw, FiShare2 } from "react-icons/fi";
import { MdOutlineCasino } from "react-icons/md";

const STORAGE_KEY = "ruletaSiONoV1";

export default function SpanishYesNoWheel() {
  const [presetType, setPresetType] = useState<"si-no" | "si-no-talvez">("si-no");
  const [entries, setEntries] = useState<WheelEntry[]>(ES_YES_NO_BASE);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "ruleta_si_o_no", language: "es" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const shareData = new URLSearchParams(window.location.search).get("share");
    if (shareData) {
      const decoded = decodeWheelFromShare(shareData);
      if (decoded && decoded.entries.length >= 2) {
        setEntries(decoded.entries);
        if (decoded.results) setHistory(decoded.results);
        trackEvent("shared_link_open", { tool_type: "ruleta_si_o_no", language: "es" });
        setToast({ message: "¡Ruleta Sí o No compartida cargada!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { history?: string[]; presetType?: "si-no" | "si-no-talvez" };
        if (Array.isArray(parsed.history)) setHistory(parsed.history);
        if (parsed.presetType === "si-no-talvez") {
          setPresetType("si-no-talvez");
          setEntries(ES_YES_NO_MAYBE);
        }
      }
    } catch {
      // ignore storage error
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ history, presetType }));
    } catch {
      // ignore storage quota errors
    }
  }, [history, presetType]);

  const switchPreset = (type: "si-no" | "si-no-talvez") => {
    setPresetType(type);
    setEntries(type === "si-no" ? ES_YES_NO_BASE : ES_YES_NO_MAYBE);
    setResult(null);
    trackEvent("localized_preset_select", { tool_type: "ruleta_si_o_no", preset_id: type, language: "es" });
  };

  const handleSpin = () => {
    if (isSpinning) return;
    playClick();
    setIsSpinning(true);
    trackEvent("wheel_spin", { tool_type: "ruleta_si_o_no", language: "es", preset_id: presetType });
  };

  const handleResult = (picked: string) => {
    setIsSpinning(false);
    setResult(picked);
    setHistory((prev) => [picked, ...prev]);
    playWinFanfare();
  };

  const counts = history.reduce<Record<string, number>>((acc, item) => {
    acc[item] = (acc[item] || 0) + 1;
    return acc;
  }, {});

  const openShare = () => {
    setShareUrl(generateShareUrl(entries, "Ruleta Sí o No", history, "/ruleta-si-o-no"));
    setShowShareModal(true);
    trackEvent("wheel_share_open", { tool_type: "ruleta_si_o_no", language: "es" });
  };

  return (
    <div className="w-full mx-auto">
      <div className="mb-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => switchPreset("si-no")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            presetType === "si-no" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-800 border-gray-200"
          }`}
        >
          Sí / No (50 / 50)
        </button>
        <button
          type="button"
          onClick={() => switchPreset("si-no-talvez")}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
            presetType === "si-no-talvez" ? "bg-purple-600 text-white border-purple-600" : "bg-white text-gray-800 border-gray-200"
          }`}
        >
          Sí / No / Tal vez
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Activar sonido" : "Silenciar sonido"}
          className="p-2 rounded-xl border border-gray-200 bg-white text-gray-700 cursor-pointer"
        >
          {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-emerald-600" />}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-5 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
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

        <div className="bg-white rounded-2xl shadow-lg border-2 border-emerald-100 p-4 sm:p-5 space-y-4">
          {result && (
            <div className="rounded-xl p-4 bg-gradient-to-r from-emerald-50 to-blue-50 border-2 border-emerald-200 text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 block">
                Decisión Final
              </span>
              <p className="text-3xl font-black text-gray-900 mt-1">{result}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white font-bold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <MdOutlineCasino className="w-5 h-5" />
            <span>{isSpinning ? "Girando..." : "¡Girar Sí o No!"}</span>
          </button>

          {/* Answer Counts */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
              <span className="text-xs font-bold text-emerald-800 block">Sí</span>
              <span className="text-xl font-black text-gray-900">{counts["Sí"] || 0}</span>
            </div>
            <div className="rounded-xl bg-red-50 border border-red-200 p-2.5">
              <span className="text-xs font-bold text-red-800 block">No</span>
              <span className="text-xl font-black text-gray-900">{counts["No"] || 0}</span>
            </div>
            <div className="rounded-xl bg-purple-50 border border-purple-200 p-2.5">
              <span className="text-xs font-bold text-purple-800 block">Tal vez</span>
              <span className="text-xl font-black text-gray-900">{counts["Tal vez"] || 0}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={openShare}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold cursor-pointer"
            >
              <FiShare2 className="w-3.5 h-3.5" />
              Compartir Ruleta
            </button>
            <button
              type="button"
              onClick={() => {
                setHistory([]);
                setResult(null);
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl border border-gray-300 bg-white text-gray-700 text-xs font-bold cursor-pointer"
            >
              <FiRotateCcw className="w-3.5 h-3.5" />
              Reiniciar
            </button>
          </div>

          {history.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1 pt-2 border-t border-gray-100 custom-scrollbar">
              {history.slice(0, 12).map((item, idx) => (
                <div key={`${item}-${idx}`} className="flex justify-between text-xs px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-200 font-semibold text-gray-800">
                  <span>{item}</span>
                  <span className="text-gray-500">#{history.length - idx}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <ShareModal isOpen={showShareModal} onClose={() => setShowShareModal(false)} shareUrl={shareUrl} wheelName="Ruleta Sí o No" locale="es" />
    </div>
  );
}
