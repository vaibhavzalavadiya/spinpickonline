"use client";

import { useState, useEffect, useMemo } from "react";
import Wheel from "@/components/Wheel";
import Confetti from "@/components/Confetti";
import Toast from "@/components/Toast";
import BulkAddModal from "@/components/BulkAddModal";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import {
  CHRISTMAS_GIFT_DEFAULT_PARTICIPANTS,
  GIFT_BUDGET_PRESETS,
  WHITE_ELEPHANT_ACTIONS,
} from "@/lib/seasonal-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import {
  generateEntryId,
  generateDefaultColors,
  shuffleArraySecure,
  copyToClipboard,
} from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiPlus,
  FiList,
  FiRotateCcw,
  FiTrash2,
  FiShuffle,
  FiGift,
  FiCopy,
  FiCheck,
} from "react-icons/fi";
import { IoSparkles } from "react-icons/io5";

interface ParticipantItem {
  id: string;
  name: string;
  color: string;
  picked: boolean;
}

interface DrawOrderRow {
  turnNumber: number;
  name: string;
  giftNumber?: number;
  action?: string;
}

interface SharedGiftExchangePayload {
  participants: string[];
  drawOrder: DrawOrderRow[];
  numberedMode: boolean;
  budget: string;
}

const STORAGE_KEY = "christmasGiftExchangeV1";
const FESTIVE_COLORS = ["#DC2626", "#15803D", "#B45309", "#1D4ED8", "#9333EA", "#0F766E"];

function buildDefaultParticipants(): ParticipantItem[] {
  return CHRISTMAS_GIFT_DEFAULT_PARTICIPANTS.map((name, idx) => ({
    id: `ge-${idx + 1}`,
    name,
    color: FESTIVE_COLORS[idx % FESTIVE_COLORS.length],
    picked: false,
  }));
}

export default function ChristmasGiftExchangeWheel() {
  const [participants, setParticipants] = useState<ParticipantItem[]>(buildDefaultParticipants);
  const [wheelMode, setWheelMode] = useState<"participants" | "white_elephant">("participants");
  const [numberedGiftMode, setNumberedGiftMode] = useState(true);
  const [removePicked, setRemovePicked] = useState(true);
  const [budget, setBudget] = useState(GIFT_BUDGET_PRESETS[1]);
  const [newName, setNewName] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastPickedLabel, setLastPickedLabel] = useState<string | null>(null);
  const [lastActionResult, setLastActionResult] = useState<{ label: string; description: string } | null>(null);
  const [drawOrder, setDrawOrder] = useState<DrawOrderRow[]>([]);
  const [activeTab, setActiveTab] = useState<"setup" | "order">("setup");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copiedOrder, setCopiedOrder] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  const remainingParticipants = useMemo(() => participants.filter((p) => !p.picked), [participants]);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "christmas_gift_exchange" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = new URLSearchParams(window.location.search).get("ge");
    if (token) {
      const payload = decodeToolState<SharedGiftExchangePayload>(token);
      if (payload && Array.isArray(payload.participants) && payload.participants.length > 0) {
        const pickedSet = new Set(payload.drawOrder?.map((d) => d.name) || []);
        setParticipants(
          payload.participants.map((name, idx) => ({
            id: `shared-${idx + 1}`,
            name,
            color: FESTIVE_COLORS[idx % FESTIVE_COLORS.length],
            picked: pickedSet.has(name),
          }))
        );
        if (Array.isArray(payload.drawOrder)) setDrawOrder(payload.drawOrder);
        if (typeof payload.numberedMode === "boolean") setNumberedGiftMode(payload.numberedMode);
        if (payload.budget) setBudget(payload.budget);
        if (payload.drawOrder?.length > 0) setActiveTab("order");
        trackEvent("shared_link_open", {
          tool_type: "christmas_gift_exchange",
          entry_count: payload.participants.length,
        });
        setToast({ message: "Loaded shared Christmas Gift Exchange!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          participants?: ParticipantItem[];
          drawOrder?: DrawOrderRow[];
          budget?: string;
          numberedGiftMode?: boolean;
        };
        if (Array.isArray(parsed.participants) && parsed.participants.length >= 2) {
          setParticipants(parsed.participants);
        }
        if (Array.isArray(parsed.drawOrder)) setDrawOrder(parsed.drawOrder);
        if (parsed.budget) setBudget(parsed.budget);
        if (typeof parsed.numberedGiftMode === "boolean") setNumberedGiftMode(parsed.numberedGiftMode);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ participants, drawOrder, budget, numberedGiftMode })
      );
    } catch {
      // ignore quota errors
    }
  }, [participants, drawOrder, budget, numberedGiftMode]);

  const wheelEntries = useMemo(() => {
    if (wheelMode === "white_elephant") {
      return WHITE_ELEPHANT_ACTIONS.map((a) => ({ id: a.id, label: a.label, color: a.color }));
    }
    return remainingParticipants.map((p) => ({ id: p.id, label: p.name, color: p.color }));
  }, [wheelMode, remainingParticipants]);

  const getNextAvailableGiftNumber = (existingRows: DrawOrderRow[], totalCount: number): number | undefined => {
    if (!numberedGiftMode || totalCount < 1) return undefined;
    const used = new Set(existingRows.map((r) => r.giftNumber).filter((n): n is number => typeof n === "number"));
    const pool = Array.from({ length: totalCount }, (_, i) => i + 1).filter((n) => !used.has(n));
    if (pool.length === 0) return undefined;
    return shuffleArraySecure(pool)[0];
  };

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (wheelMode === "participants" && remainingParticipants.length < 2) {
      setToast({
        message:
          remainingParticipants.length === 1
            ? `Only ${remainingParticipants[0].name} left! Use Draw All Turns or Reset.`
            : "Everyone drawn! Reset exchange to start again.",
        type: "info",
      });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "christmas_gift_exchange",
      category: wheelMode,
      entry_count: wheelEntries.length,
    });
  };

  const handleWheelResult = (label: string) => {
    setIsSpinning(false);
    setLastPickedLabel(label);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);

    if (wheelMode === "white_elephant") {
      const actionObj = WHITE_ELEPHANT_ACTIONS.find((a) => a.label === label);
      if (actionObj) {
        setLastActionResult({ label: actionObj.label, description: actionObj.description });
      }
      return;
    }

    setLastActionResult(null);
    setDrawOrder((prev) => {
      if (removePicked && prev.some((r) => r.name === label)) return prev;
      const nextTurn = prev.length + 1;
      const giftNo = getNextAvailableGiftNumber(prev, participants.length);
      return [...prev, { turnNumber: nextTurn, name: label, giftNumber: giftNo }];
    });

    if (removePicked) {
      setParticipants((prev) =>
        prev.map((p) => (p.name === label && !p.picked ? { ...p, picked: true } : p))
      );
    }
  };

  const generateFullExchangeOrder = () => {
    if (participants.length < 2) {
      setToast({ message: "Add at least 2 participants first!", type: "error" });
      return;
    }
    playClick();
    const shuffledNames = shuffleArraySecure(participants.map((p) => p.name));
    const shuffledGiftNumbers = numberedGiftMode
      ? shuffleArraySecure(Array.from({ length: shuffledNames.length }, (_, i) => i + 1))
      : [];

    const order: DrawOrderRow[] = shuffledNames.map((name, idx) => ({
      turnNumber: idx + 1,
      name,
      ...(numberedGiftMode ? { giftNumber: shuffledGiftNumbers[idx] } : {}),
    }));

    setDrawOrder(order);
    setParticipants((prev) => prev.map((p) => ({ ...p, picked: true })));
    setActiveTab("order");
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2400);
    trackEvent("team_generate", {
      tool_type: "christmas_gift_exchange",
      category: numberedGiftMode ? "numbered_gift_order" : "gift_order",
      entry_count: participants.length,
    });
    setToast({ message: `Generated turn order for ${participants.length} guests!`, type: "success" });
  };

  const addParticipant = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (participants.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) {
      setToast({ message: `${trimmed} is already in the list!`, type: "error" });
      return;
    }
    const palette = generateDefaultColors(participants.length + 1);
    setParticipants((prev) => [
      ...prev,
      {
        id: generateEntryId(),
        name: trimmed,
        color: FESTIVE_COLORS[prev.length % FESTIVE_COLORS.length] || palette[0],
        picked: false,
      },
    ]);
    setNewName("");
  };

  const handleBulkAdd = (names: string[]) => {
    const existingLower = new Set(participants.map((p) => p.name.toLowerCase()));
    const fresh: ParticipantItem[] = [];
    for (const raw of names) {
      const clean = raw.trim();
      if (!clean || existingLower.has(clean.toLowerCase())) continue;
      existingLower.add(clean.toLowerCase());
      fresh.push({
        id: generateEntryId(),
        name: clean,
        color: FESTIVE_COLORS[(participants.length + fresh.length) % FESTIVE_COLORS.length],
        picked: false,
      });
    }
    if (fresh.length > 0) setParticipants((prev) => [...prev, ...fresh]);
    setToast({ message: `Added ${fresh.length} guests!`, type: "success" });
  };

  const resetExchange = () => {
    setParticipants((prev) => prev.map((p) => ({ ...p, picked: false })));
    setDrawOrder([]);
    setLastPickedLabel(null);
    setLastActionResult(null);
    setActiveTab("setup");
    setToast({ message: "Exchange reset!", type: "info" });
  };

  const shareUrl = useMemo(() => {
    const token = encodeToolState<SharedGiftExchangePayload>({
      participants: participants.map((p) => p.name),
      drawOrder,
      numberedMode: numberedGiftMode,
      budget,
    });
    return buildToolShareUrl("/christmas-gift-exchange-wheel", { ge: token });
  }, [participants, drawOrder, numberedGiftMode, budget]);

  const resultSummaryText =
    drawOrder.length > 0
      ? `Christmas Gift Exchange Order (${budget}):\n` +
        drawOrder
          .map((d) =>
            d.giftNumber ? `#${d.turnNumber} ${d.name} -> Gift #${d.giftNumber}` : `#${d.turnNumber} ${d.name}`
          )
          .join("\n")
      : `Join our Christmas Gift Exchange (${budget})!`;

  const copyOrderText = async () => {
    if (drawOrder.length === 0) return;
    const ok = await copyToClipboard(resultSummaryText);
    if (ok) {
      setCopiedOrder(true);
      trackEvent("share_copy", { tool_type: "christmas_gift_exchange", share_method: "copy_result" });
      setToast({ message: "Order copied!", type: "success" });
      setTimeout(() => setCopiedOrder(false), 2000);
    }
  };

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      {/* Single Compact Mode Bar */}
      <div className="mb-3 sm:mb-5 rounded-xl border border-red-200 bg-white p-2.5 sm:p-3.5 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <button
            type="button"
            onClick={() => {
              setWheelMode("participants");
              trackEvent("preset_select", { tool_type: "christmas_gift_exchange", preset_id: "turn_order" });
            }}
            className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer border truncate ${
              wheelMode === "participants"
                ? "bg-red-600 text-white border-red-600"
                : "bg-red-50/60 text-red-800 border-red-200"
            }`}
          >
            Gift Order ({remainingParticipants.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setWheelMode("white_elephant");
              trackEvent("preset_select", { tool_type: "christmas_gift_exchange", preset_id: "white_elephant" });
            }}
            className={`px-2.5 sm:px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer border truncate ${
              wheelMode === "white_elephant"
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-emerald-50/70 text-emerald-800 border-emerald-200"
            }`}
          >
            White Elephant
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={generateFullExchangeOrder}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-gradient-to-r from-red-600 to-emerald-700 text-white text-xs font-bold cursor-pointer shadow-xs"
          >
            <FiShuffle className="w-3.5 h-3.5" />
            <span>Draw All Turns</span>
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute sound" : "Mute sound"}
            className="p-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 cursor-pointer"
          >
            {isMuted ? <FiVolumeX className="w-4 h-4" /> : <FiVolume2 className="w-4 h-4 text-emerald-700" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {lastActionResult && (
            <div className="w-full max-w-xl mb-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 p-3 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                White Elephant Turn Action
              </span>
              <h2 className="text-base font-extrabold text-gray-900">{lastActionResult.label}</h2>
              <p className="text-xs text-gray-700 mt-0.5">{lastActionResult.description}</p>
            </div>
          )}

          {wheelEntries.length >= 2 ? (
            <div className="w-full max-w-xl">
              <Wheel
                entries={wheelEntries}
                onResult={handleWheelResult}
                isSpinning={isSpinning}
                result={lastPickedLabel}
                onSpinRequest={handleSpinRequest}
                onSegmentTick={playTick}
              />
            </div>
          ) : (
            <div className="w-full max-w-xl p-6 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/40 text-center space-y-2">
              <FiGift className="w-8 h-8 text-emerald-700 mx-auto" />
              <p className="text-xs sm:text-sm font-bold text-gray-900">
                {remainingParticipants.length === 1
                  ? `${remainingParticipants[0].name} goes last as the final pick!`
                  : "All participants have drawn a turn!"}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {remainingParticipants.length === 1 && (
                  <button
                    type="button"
                    onClick={() => handleWheelResult(remainingParticipants[0].name)}
                    className="px-3.5 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Assign Last Turn to {remainingParticipants[0].name}
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetExchange}
                  className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                >
                  Reset Exchange
                </button>
              </div>
            </div>
          )}

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Right Side Panel + Share Bar below on mobile */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-red-100 overflow-hidden">
            <div className="flex border-b border-gray-200 bg-gradient-to-r from-red-50 to-emerald-50">
              <button
                type="button"
                onClick={() => setActiveTab("setup")}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold cursor-pointer relative ${
                  activeTab === "setup" ? "text-red-700" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Guests ({participants.length})</span>
                {activeTab === "setup" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-red-600" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("order")}
                className={`flex-1 py-3 text-xs sm:text-sm font-bold cursor-pointer relative ${
                  activeTab === "order" ? "text-emerald-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Draw Order ({drawOrder.length})</span>
                {activeTab === "order" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-700" />}
              </button>
            </div>

            <div className="p-3.5 sm:p-4 space-y-3">
              {activeTab === "setup" ? (
                <>
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-2.5 space-y-1.5">
                    <span className="text-[11px] font-bold text-gray-800 block">Budget Rule</span>
                    <div className="flex flex-wrap gap-1">
                      {GIFT_BUDGET_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBudget(preset)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                            budget === preset
                              ? "bg-amber-600 text-white border-amber-600"
                              : "bg-white text-gray-700 border-amber-200"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 text-xs font-semibold text-gray-800">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>Numbered Gift Mode (#1–#{participants.length})</span>
                      <input
                        type="checkbox"
                        checked={numberedGiftMode}
                        onChange={(e) => setNumberedGiftMode(e.target.checked)}
                        className="w-4 h-4 accent-emerald-700 cursor-pointer"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>Remove guest after draw</span>
                      <input
                        type="checkbox"
                        checked={removePicked}
                        onChange={(e) => setRemovePicked(e.target.checked)}
                        className="w-4 h-4 accent-red-600 cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-700 flex items-center gap-1">
                        <FiPlus className="text-red-600" />
                        Add Guest
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowBulkModal(true)}
                        className="font-semibold text-red-700 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <FiList className="w-3 h-3" />
                        Bulk Add
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addParticipant()}
                        placeholder="Guest name..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                      <button
                        type="button"
                        onClick={addParticipant}
                        className="px-3.5 py-1.5 text-xs font-bold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-700">Participants</span>
                    <button
                      type="button"
                      onClick={resetExchange}
                      className="inline-flex items-center gap-1 font-semibold text-gray-600 hover:text-red-700 cursor-pointer"
                    >
                      <FiRotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {participants.map((p) => (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs ${
                          p.picked ? "bg-gray-50 border-gray-200 opacity-55" : "bg-white border-gray-200"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                          <span className={`font-medium truncate ${p.picked ? "line-through text-gray-500" : "text-gray-900"}`}>
                            {p.name}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => setParticipants((prev) => prev.filter((item) => item.id !== p.id))}
                          aria-label={`Remove ${p.name}`}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs sm:text-sm font-bold text-gray-900 flex items-center gap-1">
                      <IoSparkles className="text-emerald-700" />
                      <span>Exchange Order ({budget})</span>
                    </h2>
                    {drawOrder.length > 0 && (
                      <button
                        type="button"
                        onClick={copyOrderText}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 cursor-pointer"
                      >
                        {copiedOrder ? <FiCheck className="text-emerald-600" /> : <FiCopy />}
                        <span>{copiedOrder ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                  </div>

                  {drawOrder.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      Spin the wheel or press Draw All Turns above.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                      {drawOrder.map((row) => (
                        <li
                          key={`${row.turnNumber}-${row.name}`}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm"
                        >
                          <span className="font-bold text-gray-900 truncate">
                            #{row.turnNumber} {row.name}
                          </span>
                          {row.giftNumber !== undefined && (
                            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[11px] font-bold flex-shrink-0">
                              Gift #{row.giftNumber}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <ToolShareBar
            toolType="christmas_gift_exchange"
            shareUrl={shareUrl}
            shareTitle="Christmas Gift Exchange Wheel"
            resultText={resultSummaryText}
            cardBadge={`Gift Exchange • ${budget}`}
            cardTitle={drawOrder.length > 0 ? `${drawOrder.length} Gift Exchange Turns Drawn` : "Holiday Gift Swap"}
            cardLines={drawOrder
              .slice(0, 6)
              .map((d) =>
                d.giftNumber ? `#${d.turnNumber} ${d.name} (Gift #${d.giftNumber})` : `#${d.turnNumber} ${d.name}`
              )}
            cardFileName="christmas-gift-exchange.png"
            cardAccentColor="#B91C1C"
            showDownloadCard={drawOrder.length > 0}
            onReplay={resetExchange}
            replayLabel="Reset"
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <BulkAddModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onAdd={handleBulkAdd}
      />
    </div>
  );
}
