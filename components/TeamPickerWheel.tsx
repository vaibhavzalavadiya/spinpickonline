"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import Toast from "@/components/Toast";
import BulkAddModal from "@/components/BulkAddModal";
import ToolShareBar from "@/components/ToolShareBar";
import { trackEvent } from "@/lib/analytics";
import {
  FOOTBALL_MATCH_FORMATS,
  FootballMatchFormat,
  generateBalancedFootballTeams,
} from "@/lib/football-data";
import { encodeToolState, decodeToolState, buildToolShareUrl } from "@/lib/share-helpers";
import {
  generateEntryId,
  generateDefaultColors,
  generateShareUrl,
  decodeWheelFromShare,
  shuffleArraySecure,
  copyToClipboard,
} from "@/lib/wheel-utils";
import {
  FiShuffle,
  FiList,
  FiRotateCcw,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiCheckCircle,
  FiX,
  FiCopy,
  FiCheck,
  FiShare2,
  FiDownload,
  FiUpload,
  FiAlertTriangle,
} from "react-icons/fi";
import { IoTrophyOutline, IoSparkles } from "react-icons/io5";
import { BsClipboardCheck } from "react-icons/bs";
import { MdOutlineCasino } from "react-icons/md";

interface Team {
  name: string;
  members: string[];
  color: string;
  captain?: string | null;
}

interface SharedTeamsPayload {
  format?: FootballMatchFormat;
  numTeams: number;
  assignCaptains: boolean;
  roster: string[];
  teams: Team[];
}

export interface TeamPickerWheelProps {
  defaultEntries?: WheelEntry[];
  shareTargetPath?: string;
  toolType?: string;
  storageKey?: string;
  showFootballFormats?: boolean;
  defaultFormat?: FootballMatchFormat;
  showCsvImport?: boolean;
  csvFileName?: string;
  showRichShareBar?: boolean;
}

const DEFAULT_ENTRIES: WheelEntry[] = [
  { id: "1", label: "Player 1", color: "#3b82f6" },
  { id: "2", label: "Player 2", color: "#ef4444" },
  { id: "3", label: "Player 3", color: "#22c55e" },
  { id: "4", label: "Player 4", color: "#f59e0b" },
  { id: "5", label: "Player 5", color: "#8b5cf6" },
];

export default function TeamPickerWheel({
  defaultEntries,
  shareTargetPath = "/team-picker",
  toolType = "team_picker",
  storageKey,
  showFootballFormats = false,
  defaultFormat = "5-a-side",
  showCsvImport = false,
  csvFileName = "spinpick-teams.csv",
  showRichShareBar = false,
}: TeamPickerWheelProps) {
  const initialFormatObj = showFootballFormats
    ? FOOTBALL_MATCH_FORMATS.find((f) => f.id === defaultFormat) || FOOTBALL_MATCH_FORMATS[0]
    : null;

  const resolvedDefaults: WheelEntry[] =
    defaultEntries && defaultEntries.length > 0
      ? defaultEntries
      : initialFormatObj
        ? initialFormatObj.sampleRoster.map((name, idx) => ({
            id: `fmt-${idx + 1}`,
            label: name,
            color: generateDefaultColors(initialFormatObj.sampleRoster.length)[idx],
          }))
        : DEFAULT_ENTRIES;

  const [entries, setEntries] = useState<WheelEntry[]>(resolvedDefaults);
  const [matchFormat, setMatchFormat] = useState<FootballMatchFormat>(defaultFormat);
  const [newEntry, setNewEntry] = useState("");
  const [numTeams, setNumTeams] = useState(initialFormatObj?.defaultTeamCount || 2);
  const [assignCaptains, setAssignCaptains] = useState(showFootballFormats);
  const [teams, setTeams] = useState<Team[]>([]);
  const [rosterWarning, setRosterWarning] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [activeTab, setActiveTab] = useState<"entries" | "teams">("entries");
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [copiedTeams, setCopiedTeams] = useState(false);
  const csvInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: toolType });
  }, [toolType]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sharedTeamsToken = params.get("teams");
    if (sharedTeamsToken) {
      const payload = decodeToolState<SharedTeamsPayload>(sharedTeamsToken);
      if (payload && Array.isArray(payload.roster) && payload.roster.length > 0) {
        const colors = generateDefaultColors(payload.roster.length);
        setEntries(
          payload.roster.map((label, idx) => ({
            id: generateEntryId(),
            label,
            color: colors[idx % colors.length],
          }))
        );
        setNumTeams(Math.max(2, payload.numTeams || 2));
        setAssignCaptains(Boolean(payload.assignCaptains));
        if (payload.format) setMatchFormat(payload.format);
        if (Array.isArray(payload.teams) && payload.teams.length > 0) {
          setTeams(payload.teams);
          setActiveTab("teams");
        }
        trackEvent("shared_link_open", { tool_type: toolType, entry_count: payload.roster.length });
        setToast({ message: "Loaded exact shared teams!", type: "success" });
        return;
      }
    }

    const shareData = params.get("share");
    if (shareData) {
      const decoded = decodeWheelFromShare(shareData);
      if (decoded && decoded.entries.length > 0) {
        setEntries(decoded.entries);
        if (decoded.results && decoded.results.length > 0) {
          const parsedTeams: Team[] = decoded.results
            .filter((line) => line.includes(":"))
            .map((line, idx) => {
              const [rawName, rawMembers] = line.split(":");
              const palette = generateDefaultColors(Math.max(2, decoded.results!.length));
              const members = rawMembers
                .split(",")
                .map((m) => m.replace(/\s*\(Captain\)\s*$/i, "").trim())
                .filter(Boolean);
              return {
                name: rawName.trim() || `Team ${idx + 1}`,
                members,
                color: palette[idx % palette.length],
              };
            });
          if (parsedTeams.length > 0) {
            setTeams(parsedTeams);
            setNumTeams(parsedTeams.length);
            setActiveTab("teams");
          }
        }
        trackEvent("shared_link_open", { tool_type: toolType, entry_count: decoded.entries.length });
        setToast({ message: "Loaded shared team roster!", type: "success" });
        return;
      }
    }

    if (storageKey) {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as {
            entries?: WheelEntry[];
            numTeams?: number;
            assignCaptains?: boolean;
            matchFormat?: FootballMatchFormat;
          };
          if (Array.isArray(parsed.entries) && parsed.entries.length >= 2) {
            setEntries(parsed.entries);
          }
          if (typeof parsed.numTeams === "number" && parsed.numTeams >= 2) {
            setNumTeams(parsed.numTeams);
          }
          if (typeof parsed.assignCaptains === "boolean") {
            setAssignCaptains(parsed.assignCaptains);
          }
          if (parsed.matchFormat) {
            setMatchFormat(parsed.matchFormat);
          }
        }
      } catch {
        // ignore invalid localStorage data
      }
    }
  }, [storageKey, toolType]);

  useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ entries, numTeams, assignCaptains, matchFormat })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [storageKey, entries, numTeams, assignCaptains, matchFormat]);

  const addEntry = () => {
    const trimmed = newEntry.trim();
    if (!trimmed) return;
    const colors = generateDefaultColors(entries.length + 1);
    setEntries([
      ...entries,
      { id: generateEntryId(), label: trimmed, color: colors[entries.length % colors.length] },
    ]);
    setNewEntry("");
  };

  const handleBulkAdd = (newLabels: string[]) => {
    const cleaned = newLabels.map((l) => l.trim()).filter((l) => l.length > 0);
    if (cleaned.length === 0) {
      setToast({ message: "Please enter at least one player name!", type: "info" });
      return;
    }
    const palette = generateDefaultColors(entries.length + cleaned.length);
    const addedEntries = cleaned.map((label, index) => ({
      id: generateEntryId(),
      label,
      color: palette[entries.length + index] || "#3b82f6",
    }));
    setEntries([...entries, ...addedEntries]);
    trackEvent("entry_bulk_add", { tool_type: toolType, entry_count: cleaned.length });
    setToast({ message: `Added ${cleaned.length} players!`, type: "success" });
  };

  const handleSelectFootballFormat = (formatId: FootballMatchFormat) => {
    const preset = FOOTBALL_MATCH_FORMATS.find((f) => f.id === formatId);
    if (!preset) return;
    setMatchFormat(formatId);
    setNumTeams(preset.defaultTeamCount);
    const colors = generateDefaultColors(preset.sampleRoster.length);
    setEntries(
      preset.sampleRoster.map((label, idx) => ({
        id: generateEntryId(),
        label,
        color: colors[idx % colors.length],
      }))
    );
    setTeams([]);
    setRosterWarning(null);
    trackEvent("preset_select", {
      tool_type: toolType,
      preset_id: formatId,
      entry_count: preset.sampleRoster.length,
    });
    setToast({ message: `Loaded ${preset.label} squad template (${preset.sampleRoster.length} players)`, type: "info" });
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      const names = text
        .split(/[\r\n,;]+/)
        .map((s) => s.replace(/^["']|["']$/g, "").trim())
        .filter((s) => s.length > 0 && !/^(player|name|member)$/i.test(s));

      if (names.length === 0) {
        setToast({ message: "No valid player names found in CSV.", type: "error" });
        return;
      }
      const colors = generateDefaultColors(names.length);
      setEntries(
        names.map((label, idx) => ({
          id: generateEntryId(),
          label,
          color: colors[idx % colors.length],
        }))
      );
      setTeams([]);
      setRosterWarning(null);
      trackEvent("entry_bulk_add", { tool_type: toolType, entry_count: names.length });
      setToast({ message: `Imported ${names.length} players from CSV!`, type: "success" });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const removeEntry = (id: string) => {
    setEntries(entries.filter((e) => e.id !== id));
  };

  const shuffleEntries = () => {
    setEntries(shuffleArraySecure(entries));
  };

  const sortEntries = () => {
    setEntries([...entries].sort((a, b) => a.label.localeCompare(b.label)));
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditValue(entries[index].label);
  };

  const updateEntryColor = (index: number, color: string) => {
    const updated = [...entries];
    updated[index] = { ...updated[index], color };
    setEntries(updated);
  };

  const saveEdit = () => {
    if (editingIndex === null) return;
    const trimmed = editValue.trim();
    if (!trimmed) return;
    const updatedEntries = [...entries];
    updatedEntries[editingIndex] = { ...updatedEntries[editingIndex], label: trimmed };
    setEntries(updatedEntries);
    setEditingIndex(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditValue("");
  };

  const resetToDefault = () => {
    setEntries(resolvedDefaults);
    setTeams([]);
    setRosterWarning(null);
    setToast({ message: "Reset to default!", type: "info" });
  };

  const generateTeams = () => {
    if (entries.length < numTeams) {
      setToast({ message: `Need at least ${numTeams} players!`, type: "error" });
      return;
    }
    if (isSpinning) return;
    setIsSpinning(true);

    setTimeout(() => {
      const presetTarget = showFootballFormats
        ? FOOTBALL_MATCH_FORMATS.find((f) => f.id === matchFormat)?.playersPerTeam
        : undefined;

      const balanced = generateBalancedFootballTeams(
        entries.map((e) => e.label),
        numTeams,
        {
          assignCaptains,
          targetPlayersPerTeam: matchFormat === "custom" ? undefined : presetTarget,
        }
      );

      const newTeams: Team[] = balanced.teams.map((t) => {
        const orderedMembers = t.captain
          ? [t.captain, ...t.players.filter((p) => p !== t.captain)]
          : t.players;
        return {
          name: t.teamName,
          members: orderedMembers,
          color: t.color,
          captain: t.captain,
        };
      });

      setTeams(newTeams);
      setRosterWarning(balanced.incompleteWarning);
      setIsSpinning(false);
      setActiveTab("teams");
      trackEvent("wheel_spin", {
        tool_type: toolType,
        entry_count: entries.length,
        category: showFootballFormats ? matchFormat : "general",
      });
      trackEvent("team_generate", {
        tool_type: toolType,
        entry_count: entries.length,
        category: showFootballFormats ? matchFormat : "general",
      });
      setToast({ message: `${numTeams} balanced teams generated fairly!`, type: "success" });
    }, 2400);
  };

  const getShareTeamsUrl = () => {
    if (showRichShareBar && teams.length > 0) {
      const token = encodeToolState<SharedTeamsPayload>({
        format: matchFormat,
        numTeams,
        assignCaptains,
        roster: entries.map((e) => e.label),
        teams,
      });
      return buildToolShareUrl(shareTargetPath, { teams: token });
    }
    return generateShareUrl(
      entries,
      `Team Results - ${numTeams} Teams`,
      teams.map((t) => `${t.name}: ${t.members.join(", ")}`),
      shareTargetPath
    );
  };

  const formatTeamsShareText = () =>
    teams
      .map((t) => {
        const list = t.members.map((m, idx) => (assignCaptains && idx === 0 ? `${m} (Captain)` : m));
        return `${t.name}: ${list.join(", ")}`;
      })
      .join("\n");

  const copyTeamsText = async () => {
    if (teams.length === 0) return;
    const ok = await copyToClipboard(formatTeamsShareText());
    if (ok) {
      setCopiedTeams(true);
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_result" });
      setToast({ message: "Teams copied to clipboard!", type: "success" });
      setTimeout(() => setCopiedTeams(false), 2000);
    }
  };

  const downloadTeamsCsv = () => {
    if (teams.length === 0) return;
    const rows = [assignCaptains ? "Team,Player,Role" : "Team,Player"];
    teams.forEach((team) => {
      team.members.forEach((m, idx) => {
        const teamEsc = team.name.replace(/"/g, '""');
        const memEsc = m.replace(/"/g, '""');
        rows.push(
          assignCaptains
            ? `"${teamEsc}","${memEsc}","${idx === 0 ? "Captain" : "Member"}"`
            : `"${teamEsc}","${memEsc}"`
        );
      });
    });
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = csvFileName;
    link.click();
    URL.revokeObjectURL(url);
    trackEvent("result_download", { tool_type: toolType, share_method: "csv" });
  };

  const shareResults = async () => {
    const shareUrl = getShareTeamsUrl();
    if (!shareUrl) {
      setToast({ message: "Failed to generate share link", type: "error" });
      return;
    }
    const success = await copyToClipboard(shareUrl);
    if (success) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_link" });
      setToast({ message: "Exact teams share link copied!", type: "success" });
    } else {
      setToast({ message: "Failed to copy link", type: "error" });
    }
  };

  return (
    <div className="w-full mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr] gap-5 md:gap-10 lg:gap-16 items-start">
        <div className="flex flex-col items-center justify-start">
          <div className="relative w-full max-w-3xl">
            <Wheel
              entries={entries}
              onResult={() => { }}
              isSpinning={isSpinning}
              result={null}
              showButton={false}
              onSpinRequest={generateTeams}
            />
          </div>

          {/* Bounded Display Ad below wheel (Desktop only — hidden on mobile) */}
          <div className="hidden lg:block w-full max-w-2xl mt-7">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-100 overflow-hidden sticky top-4">
          <div className="flex border-b-2 border-gray-100 bg-linear-to-r from-blue-50 to-purple-50">
            <button
              type="button"
              onClick={() => setActiveTab("entries")}
              className={`flex-1 sm:px-6 px-4 lg:py-4 py-3 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "entries" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <BsClipboardCheck className="text-lg" />
                <span>Entries ({entries.length})</span>
              </div>
              {activeTab === "entries" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("teams")}
              className={`flex-1 sm:px-6 px-4 lg:py-4 py-3 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "teams" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <IoTrophyOutline className="text-lg" />
                <span>Teams ({teams.length})</span>
              </div>
              {activeTab === "teams" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>}
            </button>
          </div>

          <div className="lg:p-6 p-4">
            {activeTab === "entries" ? (
              <div className="lg:space-y-5 space-y-4">
                {showFootballFormats && (
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2">
                    <span className="text-xs font-bold uppercase tracking-wide text-emerald-800 block">
                      Match Format Preset
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FOOTBALL_MATCH_FORMATS.map((fmt) => (
                        <button
                          key={fmt.id}
                          type="button"
                          onClick={() => handleSelectFootballFormat(fmt.id)}
                          className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${
                            matchFormat === fmt.id
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                              : "bg-white text-gray-700 border-emerald-200 hover:bg-emerald-50"
                          }`}
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={shuffleEntries} className="flex cursor-pointer items-center gap-2 sm:px-4 px-3 py-2.5 text-sm bg-linear-to-r from-blue-50 to-blue-100 text-blue-700 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all font-medium border border-blue-200">
                    <FiShuffle className="text-base" />
                    <span className="sm:text-sm text-xs">Shuffle</span>
                  </button>
                  <button type="button" onClick={sortEntries} className="flex cursor-pointer items-center gap-2 sm:px-4 px-3 py-2.5 text-sm bg-linear-to-r from-purple-50 to-purple-100 text-purple-700 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all font-medium border border-purple-200">
                    <FiList className="text-base" />
                    <span className="sm:text-sm text-xs">Sort A-Z</span>
                  </button>
                  <button type="button" onClick={resetToDefault} className="flex cursor-pointer items-center gap-2 sm:px-4 px-3 py-2.5 text-sm bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all font-medium border border-gray-200">
                    <FiRotateCcw className="text-base" />
                    <span className="sm:text-sm text-xs hidden sm:inline">Reset</span>
                  </button>
                </div>

                <div className="bg-linear-to-r from-blue-50 to-purple-50 sm:p-4 p-3 rounded-xl border-2 border-blue-100">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="team-new-entry" className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FiPlus className="text-base text-blue-600" />
                      <span>Add New Entry</span>
                    </label>
                    <div className="flex items-center gap-1.5">
                      {showCsvImport && (
                        <>
                          <input
                            ref={csvInputRef}
                            type="file"
                            accept=".csv,.txt"
                            onChange={handleCsvUpload}
                            className="hidden"
                            aria-label="Import player roster CSV"
                          />
                          <button
                            type="button"
                            onClick={() => csvInputRef.current?.click()}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <FiUpload className="text-xs" />
                            Import CSV
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => setShowBulkModal(true)} className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-100 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer">
                        <FiList className="text-xs" />
                        Bulk Add
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      id="team-new-entry"
                      type="text"
                      value={newEntry}
                      onChange={(e) => setNewEntry(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addEntry()}
                      placeholder="Type a player name..."
                      className="flex-1 w-full sm:px-4 px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-blue-400 transition-all bg-white"
                    />
                    <button type="button" onClick={addEntry} className="sm:px-6 px-3 py-2 sm:py-3 cursor-pointer bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm font-semibold shadow-md hover:shadow-lg">Add</button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FiList className="text-base text-blue-600" />
                      <span>Your Entries</span>
                    </h2>
                    <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">{entries.length} items</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2 pe-1 custom-scrollbar">
                    {entries.map((entry, index) => (
                      <div key={entry.id} className="flex items-center justify-between last:pb-0 pb-2 border-b border-gray-200 last:border-b-0">
                        {editingIndex === index ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input type="color" value={entry.color} onChange={(e) => updateEntryColor(index, e.target.value)} className="w-7 h-7 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0" aria-label={`Color for ${entry.label}`} />
                            <input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") cancelEdit(); }} className="flex-1 px-3 py-2 text-sm border-2 border-blue-300 rounded-lg w-full" aria-label={`Edit ${entry.label}`} autoFocus />
                            <button type="button" onClick={saveEdit} className="min-w-[36px] min-h-[36px] p-2 cursor-pointer bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" aria-label="Save"><FiCheckCircle className="text-base" /></button>
                            <button type="button" onClick={cancelEdit} className="min-w-[36px] min-h-[36px] p-2 cursor-pointer bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors" aria-label="Cancel"><FiX className="text-base" /></button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <input type="color" value={entry.color} onChange={(e) => updateEntryColor(index, e.target.value)} className="w-6 h-6 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0" aria-label={`Color for ${entry.label}`} />
                              <span className="text-sm text-gray-900 font-medium truncate">{entry.label}</span>
                            </div>
                            <div className="flex gap-1">
                              <button type="button" onClick={() => startEdit(index)} className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 rounded-lg cursor-pointer text-blue-600 hover:text-blue-700 hover:bg-blue-50" aria-label={`Edit ${entry.label}`}><FiEdit2 className="text-sm" /></button>
                              <button type="button" onClick={() => removeEntry(entry.id)} className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center p-2 rounded-lg cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50" aria-label={`Remove ${entry.label}`}><FiTrash2 className="text-sm" /></button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-green-100 p-3 rounded-xl border-2 border-green-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="num-teams-input" className="block text-sm font-semibold text-gray-800">Number of Teams</label>
                    <div className="flex items-center gap-1">
                      {[2, 3, 4].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setNumTeams(n)}
                          className={`min-w-[28px] h-7 px-2 rounded-md text-xs font-bold border transition-colors cursor-pointer ${numTeams === n
                              ? "bg-green-600 text-white border-green-600"
                              : "bg-white text-gray-700 border-green-300 hover:bg-green-50"
                            }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="num-teams-input"
                    type="number"
                    min="2"
                    value={numTeams}
                    onChange={(e) => {
                      const num = parseInt(e.target.value, 10);
                      if (!isNaN(num) && num >= 2) {
                        setNumTeams(num);
                      }
                    }}
                    onBlur={(e) => {
                      const num = parseInt(e.target.value, 10);
                      if (isNaN(num) || num < 2) {
                        setNumTeams(2);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        generateTeams();
                      }
                    }}
                    className="w-full px-4 py-2 text-sm bg-white border-2 border-gray-200 rounded-lg focus:border-green-500"
                  />
                  <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer pt-0.5 select-none">
                    <input
                      type="checkbox"
                      checked={assignCaptains}
                      onChange={(e) => setAssignCaptains(e.target.checked)}
                      className="w-4 h-4 rounded accent-green-600 cursor-pointer"
                    />
                    <span>Assign Team Captains (1st pick per team)</span>
                  </label>
                </div>

                <button type="button" onClick={generateTeams} disabled={entries.length < numTeams || isSpinning} className="w-full cursor-pointer lg:text-lg text-sm lg:px-6 lg:py-3 px-4 py-2.5 bg-linear-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-3">
                  {isSpinning ? (
                    <>
                      <MdOutlineCasino className="text-2xl animate-spin" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <MdOutlineCasino className="lg:text-2xl text-lg" />
                      <span>Generate Teams!</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {teams.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <IoSparkles className="text-green-600" />
                        Team Results
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={copyTeamsText} className="px-2.5 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-1 cursor-pointer">
                          {copiedTeams ? <FiCheck className="text-green-600" /> : <FiCopy />}
                          <span>{copiedTeams ? "Copied" : "Copy"}</span>
                        </button>
                        <button type="button" onClick={downloadTeamsCsv} className="px-2.5 py-1.5 text-xs font-semibold bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg flex items-center gap-1 cursor-pointer">
                          <FiDownload />
                          <span>CSV</span>
                        </button>
                      </div>
                    </div>
                    {rosterWarning && (
                      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                        <FiAlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                        <span>{rosterWarning}</span>
                      </div>
                    )}
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                      {teams.map((team, index) => (
                        <div key={index} className="border-2 rounded-xl p-4" style={{ borderColor: team.color, backgroundColor: `${team.color}15` }}>
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-5 h-5 rounded-full shadow-sm" style={{ backgroundColor: team.color }} />
                            <h3 className="font-bold text-gray-900 text-lg">{team.name}</h3>
                            <span className="text-xs text-gray-700 bg-white px-2.5 py-1 rounded-full font-medium shadow-sm">{team.members.length} {team.members.length === 1 ? "player" : "players"}</span>
                          </div>
                          <ul className="space-y-2">
                            {team.members.map((member, idx) => (
                              <li key={idx} className="text-sm text-gray-800 flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-lg shadow-sm">
                                <span className="flex items-center gap-2 min-w-0">
                                  <span className="text-xs font-bold text-gray-700 bg-gray-100 w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">{idx + 1}</span>
                                  <span className="truncate">{member}</span>
                                </span>
                                {assignCaptains && idx === 0 && (
                                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex-shrink-0">
                                    Captain
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2 mt-4 sm:flex-row flex-col">
                      <button type="button" onClick={generateTeams} disabled={isSpinning} className="flex-1 cursor-pointer px-4 py-2.5 bg-gradient-to-r from-green-600 to-blue-600 text-white font-semibold rounded-xl hover:from-green-700 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm">
                        <FiShuffle className="text-base" />
                        Regenerate
                      </button>
                      <button type="button" onClick={shareResults} className="flex-1 cursor-pointer px-4 py-2.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center gap-2 text-sm">
                        <FiShare2 className="text-base" />
                        Share Link
                      </button>
                    </div>
                    {showRichShareBar && (
                      <ToolShareBar
                        toolType={toolType}
                        shareUrl={getShareTeamsUrl()}
                        shareTitle="Generated Football Squads"
                        resultText={formatTeamsShareText()}
                        cardBadge="Football Matchday Teams"
                        cardTitle={`${numTeams} Balanced Squads`}
                        cardLines={teams.map((t) => `${t.name}: ${t.members.join(", ")}`)}
                        cardFileName="football-teams-draw.png"
                        cardAccentColor="#16A34A"
                        showDownloadCard
                        onReplay={generateTeams}
                        replayLabel="Reshuffle Squads"
                        onFeedback={(msg, type) => setToast({ message: msg, type: type || "success" })}
                      />
                    )}
                  </>
                ) : (
                  <div className="text-center py-12 bg-linear-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300">
                    <MdOutlineCasino className="text-6xl text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 font-medium mb-2">No teams generated yet</p>
                    <p className="text-sm text-gray-600">Switch to Entries tab and generate teams</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <BulkAddModal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} onAdd={handleBulkAdd} />
    </div>
  );
}
