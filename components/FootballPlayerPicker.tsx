"use client";

import { useState, useEffect, useMemo } from "react";
import Wheel from "@/components/Wheel";
import Toast from "@/components/Toast";
import Confetti from "@/components/Confetti";
import BulkAddModal from "@/components/BulkAddModal";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { trackEvent } from "@/lib/analytics";
import {
  CURATED_FOOTBALL_PLAYERS,
  FootballPlayer,
  FormationKey,
  PlayerEra,
  PlayerPosition,
  POSITION_COLORS,
  buildValidStartingXI,
} from "@/lib/football-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import { generateEntryId, shuffleArraySecure, copyToClipboard } from "@/lib/wheel-utils";
import {
  FiVolume2,
  FiVolumeX,
  FiRotateCcw,
  FiPlus,
  FiTrash2,
  FiList,
  FiUsers,
  FiCopy,
  FiCheck,
} from "react-icons/fi";
import { IoFootballOutline, IoSparkles } from "react-icons/io5";

interface SharedPlayerPayload {
  pickedPlayer?: FootballPlayer | null;
  startingXI?: {
    formation: FormationKey;
    players: {
      GK: FootballPlayer[];
      DEF: FootballPlayer[];
      MID: FootballPlayer[];
      FWD: FootballPlayer[];
    };
  } | null;
  positionFilter?: PlayerPosition | "ALL";
  eraFilter?: PlayerEra | "all";
}

const STORAGE_KEY = "footballPlayerPickerV1";

const WHEEL_SLICE_PALETTE = [
  "#2563EB",
  "#16A34A",
  "#D97706",
  "#9333EA",
  "#DC2626",
  "#0D9488",
  "#4F46E5",
  "#E11D48",
];

export default function FootballPlayerPicker() {
  const [players, setPlayers] = useState<FootballPlayer[]>(CURATED_FOOTBALL_PLAYERS);
  const [removedIds, setRemovedIds] = useState<string[]>([]);
  const [positionFilter, setPositionFilter] = useState<PlayerPosition | "ALL">("ALL");
  const [eraFilter, setEraFilter] = useState<PlayerEra | "all">("all");
  const [removeAfterPick, setRemoveAfterPick] = useState(true);
  const [formation, setFormation] = useState<FormationKey>("4-3-3");
  const [isSpinning, setIsSpinning] = useState(false);
  const [pickedPlayer, setPickedPlayer] = useState<FootballPlayer | null>(null);
  const [pickedHistory, setPickedHistory] = useState<FootballPlayer[]>([]);
  const [startingXI, setStartingXI] = useState<{
    formation: FormationKey;
    players: {
      GK: FootballPlayer[];
      DEF: FootballPlayer[];
      MID: FootballPlayer[];
      FWD: FootballPlayer[];
    };
    allEleven: FootballPlayer[];
  } | null>(null);

  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerPos, setNewPlayerPos] = useState<PlayerPosition>("FWD");
  const [activeTab, setActiveTab] = useState<"xi" | "pool" | "history">("pool");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [copiedXI, setCopiedXI] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "random_football_player_picker" });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const xiToken = params.get("xi");
    if (xiToken) {
      const payload = decodeToolState<SharedPlayerPayload>(xiToken);
      if (payload) {
        if (payload.pickedPlayer) setPickedPlayer(payload.pickedPlayer);
        if (payload.startingXI) {
          const s = payload.startingXI;
          setFormation(s.formation);
          setStartingXI({
            formation: s.formation,
            players: s.players,
            allEleven: [...s.players.GK, ...s.players.DEF, ...s.players.MID, ...s.players.FWD],
          });
          setActiveTab("xi");
        }
        if (payload.positionFilter) setPositionFilter(payload.positionFilter);
        if (payload.eraFilter) setEraFilter(payload.eraFilter);
        trackEvent("shared_link_open", { tool_type: "random_football_player_picker" });
        setToast({ message: "Loaded shared player draw!", type: "success" });
        return;
      }
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as {
          players?: FootballPlayer[];
          removedIds?: string[];
          formation?: FormationKey;
        };
        if (Array.isArray(parsed.players) && parsed.players.length > 0) setPlayers(parsed.players);
        if (Array.isArray(parsed.removedIds)) setRemovedIds(parsed.removedIds);
        if (parsed.formation) setFormation(parsed.formation);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ players, removedIds, formation }));
    } catch {
      // ignore storage quota errors
    }
  }, [players, removedIds, formation]);

  const activePool = useMemo(() => {
    const removedSet = new Set(removedIds);
    return players.filter((p) => {
      if (removedSet.has(p.id)) return false;
      if (positionFilter !== "ALL" && p.position !== positionFilter) return false;
      if (eraFilter !== "all" && p.era !== eraFilter) return false;
      return true;
    });
  }, [players, removedIds, positionFilter, eraFilter]);

  const wheelEntries = useMemo(
    () =>
      activePool.slice(0, 24).map((player, idx) => ({
        id: player.id,
        label: `${player.name} (${player.position})`,
        color: WHEEL_SLICE_PALETTE[idx % WHEEL_SLICE_PALETTE.length],
      })),
    [activePool]
  );

  const xiEligiblePool = useMemo(() => {
    const removedSet = new Set(removedIds);
    return players.filter((p) => {
      if (removedSet.has(p.id)) return false;
      if (eraFilter !== "all" && p.era !== eraFilter) return false;
      return true;
    });
  }, [players, removedIds, eraFilter]);

  const handleSpinRequest = () => {
    if (isSpinning) return;
    if (activePool.length < 2) {
      setToast({ message: "Need at least 2 players in the active pool!", type: "error" });
      return;
    }
    playClick();
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: "random_football_player_picker",
      category: `${eraFilter}_${positionFilter}`,
      entry_count: activePool.length,
    });
  };

  const handleWheelResult = (selectedLabel: string) => {
    setIsSpinning(false);
    const matched =
      activePool.find((p) => `${p.name} (${p.position})` === selectedLabel) || activePool[0];
    if (!matched) return;

    setPickedPlayer(matched);
    setPickedHistory((prev) => [matched, ...prev]);
    setShowConfetti(true);
    playWinFanfare();
    setTimeout(() => setShowConfetti(false), 2600);

    if (removeAfterPick) {
      setRemovedIds((prev) => [...prev, matched.id]);
    }
  };

  const handleBuildStartingXI = () => {
    playClick();
    const res = buildValidStartingXI(xiEligiblePool, formation);
    if (!res.ok) {
      setToast({ message: res.error, type: "error" });
      return;
    }
    setStartingXI({
      formation: res.formation,
      players: res.players,
      allEleven: res.allEleven,
    });
    setActiveTab("xi");
    trackEvent("team_generate", {
      tool_type: "random_football_player_picker",
      category: `starting_xi_${formation}`,
      entry_count: xiEligiblePool.length,
    });
    setToast({ message: `Built ${res.formation} Starting XI!`, type: "success" });
  };

  const addCustomPlayer = () => {
    const trimmed = newPlayerName.trim();
    if (!trimmed) return;
    const item: FootballPlayer = {
      id: generateEntryId(),
      name: trimmed,
      position: newPlayerPos,
      era: "current",
      nationality: "Custom",
      color: POSITION_COLORS[newPlayerPos],
    };
    setPlayers((prev) => [item, ...prev]);
    setNewPlayerName("");
    setToast({ message: `Added ${trimmed} (${newPlayerPos})!`, type: "success" });
  };

  const handleBulkAdd = (names: string[]) => {
    const cleaned = names.map((n) => n.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const items: FootballPlayer[] = cleaned.map((name) => ({
      id: generateEntryId(),
      name,
      position: newPlayerPos,
      era: "current",
      nationality: "Custom",
      color: POSITION_COLORS[newPlayerPos],
    }));
    setPlayers((prev) => [...items, ...prev]);
    setToast({ message: `Added ${items.length} players as ${newPlayerPos}!`, type: "success" });
  };

  const resetAllPlayers = () => {
    setPlayers(CURATED_FOOTBALL_PLAYERS);
    setRemovedIds([]);
    setPickedPlayer(null);
    setPickedHistory([]);
    setStartingXI(null);
    setPositionFilter("ALL");
    setEraFilter("all");
    setToast({ message: `Restored all ${CURATED_FOOTBALL_PLAYERS.length} curated players!`, type: "info" });
  };

  const shareUrl = useMemo(() => {
    const token = encodeToolState<SharedPlayerPayload>({
      pickedPlayer,
      startingXI: startingXI ? { formation: startingXI.formation, players: startingXI.players } : null,
      positionFilter,
      eraFilter,
    });
    return buildToolShareUrl("/random-football-player-picker", { xi: token });
  }, [pickedPlayer, startingXI, positionFilter, eraFilter]);

  const resultSummaryText = startingXI
    ? `My Random Football ${startingXI.formation} Starting XI:\nGK: ${startingXI.players.GK.map((p) => p.name).join(", ")}\nDEF: ${startingXI.players.DEF.map((p) => p.name).join(", ")}\nMID: ${startingXI.players.MID.map((p) => p.name).join(", ")}\nFWD: ${startingXI.players.FWD.map((p) => p.name).join(", ")}`
    : pickedPlayer
      ? `I spun the Football Player Picker and drafted ${pickedPlayer.name} (${pickedPlayer.position} • ${pickedPlayer.nationality})!`
      : `Pick from ${CURATED_FOOTBALL_PLAYERS.length}+ football legends & stars or build a Starting XI!`;

  const handleCopyXI = async () => {
    const ok = await copyToClipboard(resultSummaryText);
    if (ok) {
      setCopiedXI(true);
      trackEvent("share_copy", { tool_type: "random_football_player_picker", share_method: "copy_result" });
      setToast({ message: "Starting XI copied!", type: "success" });
      setTimeout(() => setCopiedXI(false), 2000);
    }
  };

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti} />

      {/* Compact Control Strip (dropdowns on mobile, clean pills on desktop) */}
      <div className="mb-3 sm:mb-5 rounded-xl border border-gray-200 bg-white p-2.5 sm:p-3.5 shadow-xs space-y-2">
        <div className="grid grid-cols-2 gap-2 md:hidden">
          <select
            value={positionFilter}
            aria-label="Filter by player position"
            onChange={(e) => {
              const pos = e.target.value as PlayerPosition | "ALL";
              setPositionFilter(pos);
              trackEvent("preset_select", { tool_type: "random_football_player_picker", preset_id: `pos_${pos}` });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="ALL">Position: All</option>
            <option value="GK">GK (Goalkeepers)</option>
            <option value="DEF">DEF (Defenders)</option>
            <option value="MID">MID (Midfielders)</option>
            <option value="FWD">FWD (Forwards)</option>
          </select>

          <select
            value={eraFilter}
            aria-label="Filter by player era"
            onChange={(e) => {
              const era = e.target.value as PlayerEra | "all";
              setEraFilter(era);
              trackEvent("preset_select", { tool_type: "random_football_player_picker", preset_id: `era_${era}` });
            }}
            className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-gray-50 text-gray-900"
          >
            <option value="all">Pool: All ({players.length})</option>
            <option value="current">Current Stars</option>
            <option value="legend">Football Legends</option>
          </select>
        </div>

        <div className="hidden md:flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {(["ALL", "GK", "DEF", "MID", "FWD"] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => {
                  setPositionFilter(pos);
                  trackEvent("preset_select", { tool_type: "random_football_player_picker", preset_id: `pos_${pos}` });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  positionFilter === pos
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                }`}
              >
                {pos === "ALL" ? "All Positions" : pos}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {([
              { id: "all", label: `All (${players.length})` },
              { id: "current", label: "Current Stars" },
              { id: "legend", label: "Legends" },
            ] as const).map((poolBtn) => (
              <button
                key={poolBtn.id}
                type="button"
                onClick={() => {
                  setEraFilter(poolBtn.id);
                  trackEvent("preset_select", { tool_type: "random_football_player_picker", preset_id: `era_${poolBtn.id}` });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer border ${
                  eraFilter === poolBtn.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                {poolBtn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-gray-100">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <select
              id="xi-formation"
              aria-label="Starting XI formation"
              value={formation}
              onChange={(e) => setFormation(e.target.value as FormationKey)}
              className="px-2.5 py-2 text-xs font-bold rounded-lg border border-gray-300 bg-white text-gray-900"
            >
              <option value="4-3-3">4-3-3</option>
              <option value="4-4-2">4-4-2</option>
              <option value="3-5-2">3-5-2</option>
              <option value="4-2-3-1">4-2-3-1</option>
            </select>
            <button
              type="button"
              onClick={handleBuildStartingXI}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer truncate"
            >
              <FiUsers className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="truncate">Build Random XI</span>
            </button>
          </div>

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

      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 lg:gap-10 items-start">
        <div className="flex flex-col items-center w-full">
          {pickedPlayer && (
            <div className="w-full max-w-xl mb-3 rounded-xl border-2 border-emerald-200 bg-emerald-50/80 p-3 flex items-center justify-between gap-2 shadow-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-9 h-9 rounded-lg text-white font-black text-[11px] flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: pickedPlayer.color }}
                >
                  {pickedPlayer.position}
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-extrabold text-gray-900 truncate">
                    {pickedPlayer.name}
                  </h2>
                  <span className="text-[11px] text-gray-600 block">
                    {pickedPlayer.nationality} • {pickedPlayer.era === "legend" ? "Legend" : "Current Star"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSpinRequest}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex-shrink-0 cursor-pointer"
              >
                Pick Another
              </button>
            </div>
          )}

          {activePool.length >= 2 ? (
            <div className="w-full max-w-xl">
              <Wheel
                entries={wheelEntries}
                onResult={handleWheelResult}
                isSpinning={isSpinning}
                result={pickedPlayer ? `${pickedPlayer.name} (${pickedPlayer.position})` : null}
                onSpinRequest={handleSpinRequest}
                onSegmentTick={playTick}
              />
            </div>
          ) : (
            <div className="w-full max-w-xl p-6 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-center space-y-2">
              <IoFootballOutline className="w-8 h-8 text-gray-400 mx-auto" />
              <p className="text-xs sm:text-sm font-semibold text-gray-700">
                Fewer than 2 players left in filter.
              </p>
              <button
                type="button"
                onClick={resetAllPlayers}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
              >
                Restore All Players
              </button>
            </div>
          )}

          <div className="hidden lg:block w-full max-w-xl mt-6">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        {/* Right Panel: Tabs & Compact Share Bar BELOW result/controls */}
        <div className="space-y-3 lg:sticky top-4">
          <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-200 bg-gradient-to-r from-emerald-50 to-teal-50">
              <button
                type="button"
                onClick={() => setActiveTab("pool")}
                className={`flex-1 py-3 text-xs font-bold cursor-pointer relative ${
                  activeTab === "pool" ? "text-emerald-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Pool ({activePool.length})</span>
                {activeTab === "pool" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("xi")}
                className={`flex-1 py-3 text-xs font-bold cursor-pointer relative ${
                  activeTab === "xi" ? "text-emerald-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Starting XI</span>
                {activeTab === "xi" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600" />}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("history")}
                className={`flex-1 py-3 text-xs font-bold cursor-pointer relative ${
                  activeTab === "history" ? "text-emerald-800" : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <span>Picked ({pickedHistory.length})</span>
                {activeTab === "history" && <span className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600" />}
              </button>
            </div>

            <div className="p-3.5 sm:p-4 space-y-3">
              {activeTab === "pool" && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPlayers((prev) => shuffleArraySecure(prev))}
                      className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 cursor-pointer"
                    >
                      Shuffle
                    </button>
                    {removedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setRemovedIds([])}
                        className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-pointer"
                      >
                        Restore ({removedIds.length})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetAllPlayers}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-gray-100 text-gray-700 border border-gray-200 cursor-pointer"
                    >
                      <FiRotateCcw className="w-3 h-3" />
                      Reset All
                    </button>
                  </div>

                  <label className="flex items-center justify-between gap-2 p-2 rounded-lg bg-emerald-50/70 border border-emerald-200 cursor-pointer text-xs font-semibold text-gray-800">
                    <span>Remove player after draw</span>
                    <input
                      type="checkbox"
                      checked={removeAfterPick}
                      onChange={(e) => setRemoveAfterPick(e.target.checked)}
                      className="w-4 h-4 accent-emerald-600 cursor-pointer"
                    />
                  </label>

                  <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-700 flex items-center gap-1">
                        <FiPlus className="text-emerald-600" />
                        Add Player
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowBulkModal(true)}
                        className="font-semibold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <FiList className="w-3 h-3" />
                        Bulk Add
                      </button>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && addCustomPlayer()}
                        placeholder="Player name..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg bg-white"
                      />
                      <select
                        value={newPlayerPos}
                        onChange={(e) => setNewPlayerPos(e.target.value as PlayerPosition)}
                        aria-label="Position"
                        className="px-2 py-1.5 text-xs font-bold border border-gray-300 rounded-lg bg-white"
                      >
                        <option value="GK">GK</option>
                        <option value="DEF">DEF</option>
                        <option value="MID">MID</option>
                        <option value="FWD">FWD</option>
                      </select>
                      <button
                        type="button"
                        onClick={addCustomPlayer}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  <div className="max-h-52 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                    {activePool.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="text-[10px] font-black text-white px-1.5 py-0.5 rounded flex-shrink-0"
                            style={{ backgroundColor: POSITION_COLORS[p.position] }}
                          >
                            {p.position}
                          </span>
                          <span className="font-semibold text-gray-900 truncate">{p.name}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setPlayers((prev) => prev.filter((item) => item.id !== p.id))}
                          aria-label={`Remove ${p.name}`}
                          className="p-1 text-gray-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeTab === "xi" && (
                <div className="space-y-2.5">
                  {startingXI ? (
                    <>
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-gray-900 flex items-center gap-1">
                          <IoSparkles className="text-emerald-600" />
                          <span>Starting XI ({startingXI.formation})</span>
                        </h2>
                        <button
                          type="button"
                          onClick={handleCopyXI}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-800 cursor-pointer"
                        >
                          {copiedXI ? <FiCheck className="text-emerald-600" /> : <FiCopy />}
                          <span>{copiedXI ? "Copied" : "Copy XI"}</span>
                        </button>
                      </div>

                      <div className="rounded-xl bg-gradient-to-b from-emerald-800 to-green-900 p-3 text-white space-y-2 border border-emerald-700">
                        {(["FWD", "MID", "DEF", "GK"] as const).map((line) => (
                          <div key={line} className="space-y-1">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 block text-center">
                              {line}
                            </span>
                            <div className="flex flex-wrap items-center justify-center gap-1">
                              {startingXI.players[line].map((p) => (
                                <span
                                  key={p.id}
                                  className="px-2 py-0.5 rounded bg-white/15 border border-white/25 text-[11px] font-semibold text-white truncate max-w-[130px]"
                                >
                                  {p.name}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleBuildStartingXI}
                        className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        Regenerate XI
                      </button>
                    </>
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300 space-y-2">
                      <p className="text-xs sm:text-sm font-semibold text-gray-700">
                        Build a balanced 11-player lineup ({formation})
                      </p>
                      <button
                        type="button"
                        onClick={handleBuildStartingXI}
                        className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Build Random XI
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "history" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold text-gray-900">Drafted Players</h2>
                    {pickedHistory.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPickedHistory([])}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {pickedHistory.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-6 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      Spin the wheel to start drafting footballers.
                    </p>
                  ) : (
                    <ul className="space-y-1 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                      {pickedHistory.map((p, idx) => (
                        <li
                          key={`${p.id}-${idx}`}
                          className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-gray-50 border border-gray-200 text-xs"
                        >
                          <span className="font-semibold text-gray-900 truncate">
                            {p.name} ({p.position})
                          </span>
                          <span className="font-bold text-gray-500">#{pickedHistory.length - idx}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          <ToolShareBar
            toolType="random_football_player_picker"
            shareUrl={shareUrl}
            shareTitle="Random Football Player & Starting XI"
            resultText={resultSummaryText}
            cardBadge={startingXI ? `${startingXI.formation} Starting XI` : "Random Player Draft"}
            cardTitle={
              startingXI
                ? `Drafted ${startingXI.formation} Squad`
                : pickedPlayer
                  ? `${pickedPlayer.name} (${pickedPlayer.position})`
                  : `${CURATED_FOOTBALL_PLAYERS.length}+ Players Pool`
            }
            cardLines={
              startingXI
                ? [
                    `GK: ${startingXI.players.GK.map((p) => p.name).join(", ")}`,
                    `DEF: ${startingXI.players.DEF.map((p) => p.name).join(", ")}`,
                    `MID: ${startingXI.players.MID.map((p) => p.name).join(", ")}`,
                    `FWD: ${startingXI.players.FWD.map((p) => p.name).join(", ")}`,
                  ]
                : pickedHistory.slice(0, 4).map((p, idx) => `#${idx + 1} ${p.name} (${p.position})`)
            }
            cardFileName="football-player-draft.png"
            cardAccentColor="#059669"
            showDownloadCard
            challengeFriendUrl={shareUrl}
            challengeFriendText={resultSummaryText}
            onReplay={startingXI ? handleBuildStartingXI : handleSpinRequest}
            replayLabel={startingXI ? "Rebuild XI" : "Spin"}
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
