"use client";

import { useState, useEffect, useRef, type ChangeEvent, type ClipboardEvent } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import Toast from "@/components/Toast";
import BulkAddModal from "@/components/BulkAddModal";
import ToolShareBar from "@/components/ToolShareBar";
import { trackEvent, getEntryCountBucket } from "@/lib/analytics";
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
  safeLocalStorageGet,
  safeLocalStorageSet,
  safeLocalStorageRemove,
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
  locale?: "en" | "es";
}

const TEAM_PICKER_TEXT = {
  en: {
    loadedExact: "Loaded exact shared teams!",
    loadedRoster: "Loaded shared team roster!",
    needOneName: "Please enter at least one player name!",
    addedPlayers: (n: number) => `Added ${n} players!`,
    noValidCsv: "No valid player names found in CSV.",
    importedCsv: (n: number) => `Imported ${n} players from CSV!`,
    resetMsg: "Reset to default!",
    needMinPlayers: (n: number) => `Need at least ${n} players!`,
    teamsGenerated: (n: number) => `${n} balanced teams generated fairly!`,
    teamsCopied: "Teams copied to clipboard!",
    shareLinkFailed: "Failed to generate share link",
    shareLinkCopied: "Exact teams share link copied!",
    copyLinkFailed: "Failed to copy link",
    entriesTab: "Entries",
    teamsTab: "Teams",
    shuffle: "Shuffle",
    sortAz: "Sort A-Z",
    reset: "Reset",
    clearBtn: "Clear All",
    clearedMsg: "All entries cleared!",
    addNewEntry: "Add New Entry",
    importCsv: "Import CSV",
    importCsvAria: "Import player roster CSV",
    bulkAdd: "Bulk Add",
    typeNamePlaceholder: "Type a player name...",
    addBtn: "Add",
    yourEntries: "Your Entries",
    itemsLabel: "items",
    undoLabel: "Undo",
    save: "Save",
    cancel: "Cancel",
    numTeamsLabel: "Number of Teams",
    assignCaptainsLabel: "Assign Team Captains (1st pick per team)",
    generating: "Generating...",
    generateTeamsBtn: "Generate Teams!",
    teamResultsTitle: "Team Results",
    copied: "Copied",
    copy: "Copy",
    playerOne: "player",
    playerMany: "players",
    captain: "Captain",
    member: "Member",
    regenerate: "Regenerate",
    shareLink: "Share Link",
    noTeamsYet: "No teams generated yet",
    noTeamsHint: "Switch to Entries tab and generate teams",
    teamPrefix: "Team",
    cardBadge: "Random Team Draw",
    cardTitle: (n: number) => `${n} Balanced Squads`,
    replayLabel: "Reshuffle Squads",
    createOwnLabel: "Custom Wheel",
    csvHeaderWithCap: "Team,Player,Role",
    csvHeaderNoCap: "Team,Player",
  },
  es: {
    loadedExact: "¡Equipos compartidos cargados!",
    loadedRoster: "¡Lista de participantes cargada!",
    needOneName: "¡Escribe al menos un nombre!",
    addedPlayers: (n: number) => `¡Se añadieron ${n} participantes!`,
    noValidCsv: "No se encontraron nombres válidos en el CSV.",
    importedCsv: (n: number) => `¡${n} participantes importados desde CSV!`,
    resetMsg: "¡Lista restablecida!",
    needMinPlayers: (n: number) => `¡Se necesitan al menos ${n} participantes!`,
    teamsGenerated: (n: number) => `¡${n} equipos equilibrados generados al azar!`,
    teamsCopied: "¡Equipos copiados al portapapeles!",
    shareLinkFailed: "No se pudo generar el enlace",
    shareLinkCopied: "¡Enlace de los equipos copiado!",
    copyLinkFailed: "No se pudo copiar el enlace",
    entriesTab: "Participantes",
    teamsTab: "Equipos",
    shuffle: "Mezclar",
    sortAz: "Ordenar A-Z",
    reset: "Restablecer",
    clearBtn: "Vaciar",
    clearedMsg: "¡Lista vaciada!",
    addNewEntry: "Añadir participante",
    importCsv: "Importar CSV",
    importCsvAria: "Importar lista de participantes CSV",
    bulkAdd: "Añadir varios",
    typeNamePlaceholder: "Escribe un nombre...",
    addBtn: "Añadir",
    yourEntries: "Participantes",
    itemsLabel: "nombres",
    undoLabel: "Deshacer",
    save: "Guardar",
    cancel: "Cancelar",
    numTeamsLabel: "Número de equipos",
    assignCaptainsLabel: "Asignar capitanes (1.er elegido por equipo)",
    generating: "Sorteando...",
    generateTeamsBtn: "¡Generar Equipos!",
    teamResultsTitle: "Equipos Generados",
    copied: "Copiado",
    copy: "Copiar",
    playerOne: "persona",
    playerMany: "personas",
    captain: "Capitán",
    member: "Integrante",
    regenerate: "Volver a sortear",
    shareLink: "Copiar enlace",
    noTeamsYet: "Aún no hay equipos generados",
    noTeamsHint: "Ve a la pestaña Participantes y pulsa Generar Equipos",
    teamPrefix: "Equipo",
    cardBadge: "Generador de Equipos",
    cardTitle: (n: number) => `${n} Equipos Aleatorios`,
    replayLabel: "Resortear equipos",
    createOwnLabel: "Crear ruleta",
    csvHeaderWithCap: "Equipo,Participante,Rol",
    csvHeaderNoCap: "Equipo,Participante",
  },
} as const;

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
  locale = "en",
}: TeamPickerWheelProps) {
  const t = TEAM_PICKER_TEXT[locale];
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
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    action?: { label: string; onClick: () => void };
  } | null>(null);
  const [copiedTeams, setCopiedTeams] = useState(false);
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const newEntryInputRef = useRef<HTMLInputElement | null>(null);
  const entriesPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: toolType, language: locale });
  }, [toolType, locale]);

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
        trackEvent("shared_link_open", { tool_type: toolType, entry_count: payload.roster.length, language: locale });
        setToast({ message: t.loadedExact, type: "success" });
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
                .map((m) => m.replace(/\s*\((Captain|Capitán)\)\s*$/i, "").trim())
                .filter(Boolean);
              return {
                name: rawName.trim() || `${t.teamPrefix} ${idx + 1}`,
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
        trackEvent("shared_link_open", { tool_type: toolType, entry_count: decoded.entries.length, language: locale });
        setToast({ message: t.loadedRoster, type: "success" });
        return;
      }
    }

    if (storageKey) {
      const saved = safeLocalStorageGet(storageKey);
      if (saved) {
        try {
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
        } catch {
          // ignore invalid localStorage data
        }
      }
    }
  }, [storageKey, toolType, locale, t.loadedExact, t.loadedRoster, t.teamPrefix]);

  useEffect(() => {
    if (!storageKey || typeof window === "undefined" || entries.length === 0) return;
    const tId = setTimeout(() => {
      safeLocalStorageSet(
        storageKey,
        JSON.stringify({ entries, numTeams, assignCaptains, matchFormat })
      );
    }, 250);
    return () => clearTimeout(tId);
  }, [storageKey, entries, numTeams, assignCaptains, matchFormat]);

  const addEntry = () => {
    const trimmed = newEntry.trim();
    if (!trimmed) {
      setToast({ message: t.needOneName, type: "info" });
      newEntryInputRef.current?.focus();
      return;
    }
    const colors = generateDefaultColors(entries.length + 1);
    setEntries([
      ...entries,
      { id: generateEntryId(), label: trimmed, color: colors[entries.length % colors.length] },
    ]);
    setNewEntry("");
  };

  const clearAllEntries = () => {
    const prevEntries = entries;
    const prevTeams = teams;
    const prevWarning = rosterWarning;
    setEntries([]);
    setTeams([]);
    setRosterWarning(null);
    if (storageKey) safeLocalStorageRemove(storageKey);
    setToast({
      message: t.clearedMsg,
      type: "info",
      action:
        prevEntries.length > 0
          ? {
            label: t.undoLabel,
            onClick: () => {
              setEntries(prevEntries);
              setTeams(prevTeams);
              setRosterWarning(prevWarning);
            },
          }
          : undefined,
    });
  };

  const handleBulkAdd = (newLabels: string[]) => {
    const cleaned = newLabels.map((l) => l.trim()).filter((l) => l.length > 0);
    if (cleaned.length === 0) {
      setToast({ message: t.needOneName, type: "info" });
      return;
    }
    const prevEntries = entries;
    const palette = generateDefaultColors(entries.length + cleaned.length);
    const addedEntries = cleaned.map((label, index) => ({
      id: generateEntryId(),
      label,
      color: palette[entries.length + index] || "#3b82f6",
    }));
    setEntries([...entries, ...addedEntries]);
    trackEvent("entry_bulk_add", { tool_type: toolType, entry_count: cleaned.length, language: locale });
    setToast({
      message: t.addedPlayers(cleaned.length),
      type: "success",
      action: {
        label: t.undoLabel,
        onClick: () => setEntries(prevEntries),
      },
    });
  };

  const handleNewEntryPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const clip = e.clipboardData?.getData("text") || "";
    if (!clip.includes("\n") && !clip.includes("\r")) return;
    const lines = clip.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) return;
    e.preventDefault();
    handleBulkAdd(lines);
    setNewEntry("");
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
        setToast({ message: t.noValidCsv, type: "error" });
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
      trackEvent("entry_bulk_add", { tool_type: toolType, entry_count: names.length, language: locale });
      setToast({ message: t.importedCsv(names.length), type: "success" });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const removeEntry = (id: string) => {
    const idx = entries.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const target = entries[idx];
    setEntries(entries.filter((e) => e.id !== id));
    setToast({
      message: `"${target.label}"`,
      type: "info",
      action: {
        label: t.undoLabel,
        onClick: () => {
          setEntries((curr) => {
            if (curr.some((item) => item.id === target.id)) return curr;
            const restored = [...curr];
            restored.splice(Math.min(idx, restored.length), 0, target);
            return restored;
          });
        },
      },
    });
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
    if (!trimmed) {
      setToast({ message: t.needOneName, type: "info" });
      return;
    }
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
    const prevEntries = entries;
    const prevTeams = teams;
    const prevWarning = rosterWarning;
    setEntries(resolvedDefaults);
    setTeams([]);
    setRosterWarning(null);
    setToast({
      message: t.resetMsg,
      type: "info",
      action: {
        label: t.undoLabel,
        onClick: () => {
          setEntries(prevEntries);
          setTeams(prevTeams);
          setRosterWarning(prevWarning);
        },
      },
    });
  };

  const scrollToEntriesEditor = () => {
    setActiveTab("entries");
    entriesPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => newEntryInputRef.current?.focus({ preventScroll: true }), 260);
  };

  const generateTeams = () => {
    if (entries.length < numTeams) {
      setToast({ message: t.needMinPlayers(numTeams), type: "error" });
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

      const newTeams: Team[] = balanced.teams.map((tItem, tIdx) => {
        const orderedMembers = tItem.captain
          ? [tItem.captain, ...tItem.players.filter((p) => p !== tItem.captain)]
          : tItem.players;
        return {
          name: locale === "es" ? `${t.teamPrefix} ${tIdx + 1}` : tItem.teamName,
          members: orderedMembers,
          color: tItem.color,
          captain: tItem.captain,
        };
      });

      setTeams(newTeams);
      setRosterWarning(
        balanced.incompleteWarning && locale === "es"
          ? `Con ${entries.length} participantes y ${numTeams} equipos, los grupos quedan lo más equilibrados posible (diferencia máxima de 1 persona).`
          : balanced.incompleteWarning
      );
      setIsSpinning(false);
      setActiveTab("teams");
      trackEvent("wheel_spin", {
        tool_type: toolType,
        entry_count_bucket: getEntryCountBucket(entries.length),
        category: showFootballFormats ? matchFormat : "general",
        locale,
      });
      trackEvent("team_generate", {
        tool_type: toolType,
        entry_count_bucket: getEntryCountBucket(entries.length),
        category: showFootballFormats ? matchFormat : "general",
        locale,
      });
      setToast({ message: t.teamsGenerated(numTeams), type: "success" });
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
      .map((teamItem) => {
        const list = teamItem.members.map((m, idx) =>
          assignCaptains && idx === 0 ? `${m} (${t.captain})` : m
        );
        return `${teamItem.name}: ${list.join(", ")}`;
      })
      .join("\n");

  const copyTeamsText = async () => {
    if (teams.length === 0) return;
    const ok = await copyToClipboard(formatTeamsShareText());
    if (ok) {
      setCopiedTeams(true);
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_result", language: locale });
      setToast({ message: t.teamsCopied, type: "success" });
      setTimeout(() => setCopiedTeams(false), 2000);
    }
  };

  const downloadTeamsCsv = () => {
    if (teams.length === 0) return;
    const rows: string[] = [assignCaptains ? t.csvHeaderWithCap : t.csvHeaderNoCap];
    teams.forEach((team) => {
      team.members.forEach((m, idx) => {
        const teamEsc = team.name.replace(/"/g, '""');
        const memEsc = m.replace(/"/g, '""');
        rows.push(
          assignCaptains
            ? `"${teamEsc}","${memEsc}","${idx === 0 ? t.captain : t.member}"`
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
    trackEvent("result_download", { tool_type: toolType, share_method: "csv", language: locale });
  };

  const shareResults = async () => {
    const shareUrl = getShareTeamsUrl();
    if (!shareUrl) {
      setToast({ message: t.shareLinkFailed, type: "error" });
      return;
    }
    const success = await copyToClipboard(shareUrl);
    if (success) {
      trackEvent("share_copy", { tool_type: toolType, share_method: "copy_link", language: locale });
      setToast({ message: t.shareLinkCopied, type: "success" });
    } else {
      setToast({ message: t.copyLinkFailed, type: "error" });
    }
  };

  return (
    <div className="w-full mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] xl:grid-cols-[1.16fr_1fr] gap-3 sm:gap-6 lg:gap-8 items-start">
        <div className="flex flex-col items-center justify-start sp-card p-2 sm:p-5 lg:p-6">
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

          <div className="lg:hidden w-full max-w-[440px] mx-auto mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={generateTeams}
              disabled={isSpinning}
              className="flex-1 min-w-0 min-h-[40px] sm:min-h-[48px] px-3 sm:px-4 py-2 sm:py-2.5 cursor-pointer sp-btn-primary text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 sm:gap-2 text-sm sm:text-base active:scale-[0.98]"
            >
              <MdOutlineCasino className={`text-base sm:text-xl shrink-0 ${isSpinning ? "animate-spin" : ""}`} />
              <span className="truncate">{isSpinning ? t.generating : t.generateTeamsBtn}</span>
            </button>
            <button
              type="button"
              onClick={scrollToEntriesEditor}
              className="shrink-0 min-h-[40px] sm:min-h-[48px] px-2.5 sm:px-3.5 py-2 sm:py-2.5 bg-white border border-[#E4E8F2] hover:border-[#245BFF] text-[#10132E] font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm cursor-pointer active:scale-95 transition-all whitespace-nowrap"
              aria-label={`${t.entriesTab} (${entries.length})`}
            >
              <FiEdit2 className="text-sm shrink-0 text-[#59627B]" />
              <span>{t.entriesTab} ({entries.length})</span>
            </button>
          </div>

          {/* Bounded Display Ad below wheel (Desktop only — hidden on mobile) */}
          <div className="hidden lg:block w-full max-w-2xl mt-7">
            <AdSenseDisplay slotId="6084518347" />
          </div>
        </div>

        <div
          ref={entriesPanelRef}
          className="scroll-mt-20 sm:scroll-mt-24 bg-white rounded-2xl shadow-[0_2px_14px_rgba(16,19,46,0.05)] border border-[#E4E8F2] overflow-hidden lg:sticky lg:top-20"
        >
          <div className="flex border-b-2 border-gray-100 bg-linear-to-r from-blue-50 to-purple-50">
            <button
              type="button"
              onClick={() => setActiveTab("entries")}
              className={`flex-1 sm:px-6 px-2.5 lg:py-4 py-2.5 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "entries" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <BsClipboardCheck className="text-lg" />
                <span>{t.entriesTab} ({entries.length})</span>
              </div>
              {activeTab === "entries" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("teams")}
              className={`flex-1 sm:px-6 px-2.5 lg:py-4 py-2.5 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "teams" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <IoTrophyOutline className="text-lg" />
                <span>{t.teamsTab} ({teams.length})</span>
              </div>
              {activeTab === "teams" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>}
            </button>
          </div>

          <div className="lg:p-6 sm:p-4 p-2.5">
            {activeTab === "entries" ? (
              <div className="lg:space-y-5 sm:space-y-4 space-y-3">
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
                          className={`px-2.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer border ${matchFormat === fmt.id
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

                <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2">
                  <button type="button" onClick={shuffleEntries} className="min-h-[34px] sm:min-h-[40px] flex cursor-pointer items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm bg-linear-to-r from-blue-50 to-blue-100 text-blue-700 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all font-medium border border-blue-200 whitespace-nowrap shrink-0">
                    <FiShuffle className="text-sm sm:text-base shrink-0" />
                    <span>{t.shuffle}</span>
                  </button>
                  <button type="button" onClick={sortEntries} className="min-h-[34px] sm:min-h-[40px] flex cursor-pointer items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm bg-linear-to-r from-purple-50 to-purple-100 text-purple-700 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all font-medium border border-purple-200 whitespace-nowrap shrink-0">
                    <FiList className="text-sm sm:text-base shrink-0" />
                    <span>{t.sortAz}</span>
                  </button>
                  <button type="button" onClick={resetToDefault} className="min-h-[34px] sm:min-h-[40px] flex cursor-pointer items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all font-medium border border-gray-200 whitespace-nowrap shrink-0">
                    <FiRotateCcw className="text-sm sm:text-base shrink-0" />
                    <span>{t.reset}</span>
                  </button>
                  {entries.length > 0 && (
                    <button
                      type="button"
                      onClick={clearAllEntries}
                      aria-label={t.clearBtn}
                      title={t.clearBtn}
                      className="min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-[40px] flex cursor-pointer items-center justify-center gap-1.5 px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all font-medium border border-red-200 whitespace-nowrap shrink-0"
                    >
                      <FiTrash2 className="text-sm shrink-0" />
                      <span className="hidden sm:inline">{t.clearBtn}</span>
                    </button>
                  )}
                </div>

                <div className="bg-linear-to-r from-blue-50 to-purple-50 sm:p-4 p-2.5 rounded-xl border-2 border-blue-100">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="team-new-entry" className="block text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FiPlus className="text-base text-blue-600" />
                      <span>{t.addNewEntry}</span>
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
                            aria-label={t.importCsvAria}
                          />
                          <button
                            type="button"
                            onClick={() => csvInputRef.current?.click()}
                            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 hover:bg-emerald-100 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <FiUpload className="text-xs" />
                            {t.importCsv}
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => setShowBulkModal(true)} className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-100 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer">
                        <FiList className="text-xs" />
                        {t.bulkAdd}
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input
                      ref={newEntryInputRef}
                      id="team-new-entry"
                      type="text"
                      value={newEntry}
                      onChange={(e) => setNewEntry(e.target.value)}
                      onPaste={handleNewEntryPaste}
                      onKeyDown={(e) => e.key === "Enter" && addEntry()}
                      placeholder={t.typeNamePlaceholder}
                      className="flex-1 w-full min-h-[40px] sm:min-h-[44px] sm:px-4 px-3 py-1.5 sm:py-2 text-base sm:text-sm border border-[#E4E8F2] rounded-xl focus:border-[#245BFF] transition-all bg-white"
                    />
                    <button type="button" onClick={addEntry} className="min-h-[40px] sm:min-h-[44px] sm:px-6 px-3.5 py-1.5 sm:py-2 cursor-pointer bg-[#245BFF] hover:brightness-95 text-white rounded-xl transition-all text-sm font-semibold shadow-sm">{t.addBtn}</button>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                      <FiList className="text-base text-blue-600" />
                      <span>{t.yourEntries}</span>
                    </h2>
                    <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">{entries.length} {t.itemsLabel}</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2 pe-1 custom-scrollbar">
                    {entries.map((entry, index) => (
                      <div key={entry.id} className="flex items-center justify-between last:pb-0 pb-2 border-b border-gray-200 last:border-b-0">
                        {editingIndex === index ? (
                          <div className="flex items-center gap-2 flex-1">
                            <input type="color" value={entry.color} onChange={(e) => updateEntryColor(index, e.target.value)} className="w-7 h-7 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0" aria-label={`Color for ${entry.label}`} />
                            <input type="text" value={editValue} onChange={(e) => setEditValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") cancelEdit(); }} className="flex-1 px-3 py-2 text-sm border-2 border-blue-300 rounded-lg w-full" aria-label={`Edit ${entry.label}`} autoFocus />
                            <button type="button" onClick={saveEdit} className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 p-2 cursor-pointer bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors" aria-label="Save"><FiCheckCircle className="text-base" /></button>
                            <button type="button" onClick={cancelEdit} className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 p-2 cursor-pointer bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors" aria-label="Cancel"><FiX className="text-base" /></button>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-center gap-3 flex-1 min-w-0">
                              <input type="color" value={entry.color} onChange={(e) => updateEntryColor(index, e.target.value)} className="w-6 h-6 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0" aria-label={`Color for ${entry.label}`} />
                              <span className="text-sm text-gray-900 font-medium truncate">{entry.label}</span>
                            </div>
                            <div className="flex gap-0.5 sm:gap-1 flex-shrink-0">
                              <button type="button" onClick={() => startEdit(index)} className="min-w-[32px] sm:min-w-[40px] min-h-[32px] sm:min-h-[40px] inline-flex items-center justify-center p-1 sm:p-2 rounded-lg cursor-pointer text-blue-600 hover:text-blue-700 hover:bg-blue-50" aria-label={`Edit ${entry.label}`}><FiEdit2 className="text-sm" /></button>
                              <button type="button" onClick={() => removeEntry(entry.id)} className="min-w-[32px] sm:min-w-[40px] min-h-[32px] sm:min-h-[40px] inline-flex items-center justify-center p-1 sm:p-2 rounded-lg cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50" aria-label={`Remove ${entry.label}`}><FiTrash2 className="text-sm" /></button>
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-50 to-green-100 p-3 rounded-xl border-2 border-green-200 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="num-teams-input" className="block text-sm font-semibold text-gray-800">{t.numTeamsLabel}</label>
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
                    <span>{t.assignCaptainsLabel}</span>
                  </label>
                </div>

                <button type="button" onClick={generateTeams} disabled={entries.length < numTeams || isSpinning} className="w-full min-h-[48px] cursor-pointer lg:text-lg text-sm lg:px-6 lg:py-3 px-4 py-2.5 sp-btn-primary text-white font-bold rounded-xl disabled:opacity-45 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-3">
                  {isSpinning ? (
                    <>
                      <MdOutlineCasino className="text-2xl animate-spin" />
                      <span>{t.generating}</span>
                    </>
                  ) : (
                    <>
                      <MdOutlineCasino className="lg:text-2xl text-lg" />
                      <span>{t.generateTeamsBtn}</span>
                    </>
                  )}
                </button>
                {entries.length < numTeams && (
                  <p role="alert" className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-center">
                    {t.needMinPlayers(numTeams)} ({entries.length}/{numTeams})
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {teams.length > 0 ? (
                  <>
                    <div className="flex items-center justify-between mb-3">
                      <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <IoSparkles className="text-green-600" />
                        {t.teamResultsTitle}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button type="button" onClick={copyTeamsText} className="px-2.5 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg flex items-center gap-1 cursor-pointer">
                          {copiedTeams ? <FiCheck className="text-green-600" /> : <FiCopy />}
                          <span>{copiedTeams ? t.copied : t.copy}</span>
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
                            <span className="text-xs text-gray-700 bg-white px-2.5 py-1 rounded-full font-medium shadow-sm">{team.members.length} {team.members.length === 1 ? t.playerOne : t.playerMany}</span>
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
                                    {t.captain}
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
                        {t.regenerate}
                      </button>
                      <button type="button" onClick={shareResults} className="flex-1 cursor-pointer px-4 py-2.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center gap-2 text-sm">
                        <FiShare2 className="text-base" />
                        {t.shareLink}
                      </button>
                    </div>
                    {showRichShareBar && (
                      <ToolShareBar
                        toolType={toolType}
                        locale={locale}
                        shareUrl={getShareTeamsUrl()}
                        shareTitle={t.cardTitle(numTeams)}
                        resultText={formatTeamsShareText()}
                        cardBadge={t.cardBadge}
                        cardTitle={t.cardTitle(numTeams)}
                        cardLines={teams.map((teamItem) => `${teamItem.name}: ${teamItem.members.join(", ")}`)}
                        cardFileName="football-teams-draw.png"
                        cardAccentColor="#16A34A"
                        showDownloadCard
                        onReplay={generateTeams}
                        replayLabel={t.replayLabel}
                        createOwnHref={locale === "es" ? "/ruleta-para-compartir" : "/wheel"}
                        createOwnLabel={t.createOwnLabel}
                        onFeedback={(msg, type) => setToast({ message: msg, type: type || "success" })}
                      />
                    )}
                  </>
                ) : (
                  <div className="text-center py-12 bg-linear-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300">
                    <MdOutlineCasino className="text-6xl text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 font-medium mb-2">{t.noTeamsYet}</p>
                    <p className="text-sm text-gray-600">{t.noTeamsHint}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          action={toast.action}
          onClose={() => setToast(null)}
        />
      )}
      <BulkAddModal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} onAdd={handleBulkAdd} locale={locale} />
    </div>
  );
}
