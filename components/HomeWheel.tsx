"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { WheelEntry } from "@/lib/types";
import Wheel from "@/components/Wheel";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import Toast from "@/components/Toast";
import ResultModal from "@/components/ResultModal";
import Confetti from "@/components/Confetti";
import ConfirmationModal from "@/components/ConfirmationModal";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { useSavedWheelsEvents } from "@/lib/useSavedWheelsEvents";
import { trackEvent, getEntryCountBucket } from "@/lib/analytics";
import { WHEEL_UI_LOCALES, WheelUILabels } from "@/lib/wheel-locales";
import { WheelCustomizationPrefs } from "@/lib/types";
import {
  generateEntryId,
  generateDefaultColors,
  generateShareUrl,
  generateEmbedUrl,
  decodeWheelFromShare,
  shuffleArraySecure,
  getEntryWeight,
  saveWheelById,
  generateWheelId,
  copyToClipboard,
  loadWheelFromStorage,
  safeLocalStorageSet,
  safeLocalStorageRemove,
  getWheelPrefs,
  saveWheelPrefs,
  DEFAULT_WHEEL_PREFS,
  WHEEL_COLOR_PALETTES,
  recordRecentWheel,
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
  FiArrowRight,
  FiArrowUp,
  FiArrowDown,
  FiShare2,
  FiVolume2,
  FiVolumeX,
  FiClipboard,
  FiBarChart2,
  FiDisc,
  FiMaximize2,
  FiMinimize2,
  FiMoon,
  FiSun,
  FiSave,
  FiFileText,
  FiCopy,
  FiSliders,
  FiSearch,
} from "react-icons/fi";
import { IoTrophyOutline, IoRocketOutline } from "react-icons/io5";

const BulkAddModal = dynamic(
  () =>
    import("@/components/BulkAddModal").catch(
      () => new Promise<typeof import("@/components/BulkAddModal")>((res) => setTimeout(res, 300)).then(() => import("@/components/BulkAddModal"))
    ),
  { ssr: false }
);
const ShareModal = dynamic(
  () =>
    import("@/components/ShareModal").catch(
      () => new Promise<typeof import("@/components/ShareModal")>((res) => setTimeout(res, 300)).then(() => import("@/components/ShareModal"))
    ),
  { ssr: false }
);

const DEFAULT_ENTRIES: WheelEntry[] = [
  { id: "1", label: "Alice", color: "#3b82f6" },
  { id: "2", label: "Bob", color: "#ef4444" },
  { id: "3", label: "Charlie", color: "#10b981" },
  { id: "4", label: "Diana", color: "#f59e0b" },
  { id: "5", label: "Eve", color: "#8b5cf6" },
];

const WEIGHT_STEPS = [1, 2, 3, 5] as const;

export interface WheelPresetMode {
  id: string;
  label: string;
  entries: WheelEntry[];
}

export interface HomeWheelProps {
  defaultEntries?: WheelEntry[];
  storageKey?: string;
  disableStorage?: boolean;
  showAd?: boolean;
  showWheelNameInput?: boolean;
  showClearAll?: boolean;
  showFullEditorLink?: boolean;
  shareTargetPath?: string;
  locale?: keyof typeof WHEEL_UI_LOCALES;
  presetModes?: WheelPresetMode[];
  showColorHexCopy?: boolean;
  fullEditorHref?: string;
  defaultOpenCustomize?: boolean;
  toolType?: string;
}

const SPIN_DURATION_MAP: Record<WheelCustomizationPrefs["spinSpeed"], number> = {
  fast: 1800,
  normal: 3000,
  dramatic: 4800,
};

function formatEntriesAsText(entries: WheelEntry[]): string {
  return entries
    .map((e) => {
      const w = getEntryWeight(e);
      return w > 1 ? `${e.label} *${w}` : e.label;
    })
    .join("\n");
}

function parseTextToEntries(text: string, existingEntries: WheelEntry[]): WheelEntry[] {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const colors = generateDefaultColors(Math.max(lines.length, 1));

  return lines.map((line, index) => {
    const match = line.match(/^(.*?)\s*\*(\d+)$/);
    const rawLabel = match ? match[1].trim() : line;
    const weight = match ? Math.min(100, Math.max(1, parseInt(match[2], 10))) : 1;
    const preservedColor = existingEntries[index]?.color || colors[index % colors.length];
    return {
      id: existingEntries[index]?.id || generateEntryId(),
      label: rawLabel || line,
      color: preservedColor,
      ...(weight > 1 ? { weight } : {}),
    };
  });
}

export default function HomeWheel({
  defaultEntries,
  storageKey = "homeWheelState",
  disableStorage = false,
  showAd = true,
  showWheelNameInput = false,
  showClearAll = false,
  showFullEditorLink = true,
  shareTargetPath,
  locale = "en",
  presetModes,
  showColorHexCopy = false,
  fullEditorHref = "/wheel",
  defaultOpenCustomize = false,
  toolType = "custom_wheel",
}: HomeWheelProps = {}) {
  const ui: WheelUILabels = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const initialEntries = defaultEntries || DEFAULT_ENTRIES;

  const [entries, setEntries] = useState<WheelEntry[]>(initialEntries);
  const [wheelName, setWheelName] = useState("");
  const [newEntry, setNewEntry] = useState("");
  const [inputMode, setInputMode] = useState<"list" | "text">("list");
  const [rawText, setRawText] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [results, setResults] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [activeTab, setActiveTab] = useState<"entries" | "results">("entries");
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [obsUrl, setObsUrl] = useState("");
  const [showConfetti, setShowConfetti] = useState(false);
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const [removedHistory, setRemovedHistory] = useState<WheelEntry[]>([]);
  const [darkStage, setDarkStage] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [quickSaveName, setQuickSaveName] = useState("");
  const [isSharedView, setIsSharedView] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(defaultOpenCustomize);
  const [wheelPrefs, setWheelPrefs] = useState<WheelCustomizationPrefs>(DEFAULT_WHEEL_PREFS);
  const [entryFilter, setEntryFilter] = useState("");
  const [showAllEntries, setShowAllEntries] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => { },
  });

  const { isMuted, toggleMute, playTick, playWinFanfare, playClick } = useSoundEffects();
  const newEntryTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const persistTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textParseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const newEntryInputRef = useRef<HTMLInputElement>(null);

  // Sync ?share= param or localStorage on client mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    setWheelPrefs(getWheelPrefs());

    const params = new URLSearchParams(window.location.search);
    const shareData = params.get("share");
    if (shareData) {
      const decoded = decodeWheelFromShare(shareData);
      if (decoded && decoded.entries.length > 0) {
        setIsSharedView(true);
        setEntries(decoded.entries);
        if (decoded.wheelName) setWheelName(decoded.wheelName);
        if (decoded.results && decoded.results.length > 0) {
          setResults(decoded.results);
          setResult(decoded.results[decoded.results.length - 1]);
        }
        hasHydratedRef.current = true;
        trackEvent("shared_wheel_opened", {
          tool_type: toolType,
          locale,
          entry_count_bucket: getEntryCountBucket(decoded.entries.length),
        });
        setToast({ message: ui.sharedLoadedToast, type: "success" });
        return;
      } else {
        setToast({ message: ui.shareLinkFailedToast, type: "error" });
      }
    }

    if (disableStorage) {
      hasHydratedRef.current = true;
      return;
    }

    const saved = loadWheelFromStorage(storageKey);
    if (saved && saved.entries.length > 0) {
      setEntries(saved.entries);
      if (saved.results && saved.results.length > 0) {
        setResults(saved.results);
      }
      if (saved.wheelName) {
        setWheelName(saved.wheelName);
      }
    }
    hasHydratedRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, disableStorage, toolType, locale]);

  // Debounced wheel state persistence (never overwrites user's saved wheel while viewing ?share=!)
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !hasHydratedRef.current ||
      entries.length === 0 ||
      disableStorage ||
      isSharedView
    ) {
      return;
    }

    if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current);
    persistTimeoutRef.current = setTimeout(() => {
      safeLocalStorageSet(
        storageKey,
        JSON.stringify({ entries, results, ...(wheelName ? { wheelName } : {}) })
      );
    }, 280);

    return () => {
      if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current);
    };
  }, [entries, results, wheelName, storageKey, disableStorage, isSharedView]);

  useEffect(() => {
    return () => {
      if (newEntryTimeoutRef.current) clearTimeout(newEntryTimeoutRef.current);
      if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current);
      if (textParseTimeoutRef.current) clearTimeout(textParseTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  useSavedWheelsEvents({
    entries,
    results,
    setEntries,
    setResults,
    setResult,
    setWheelName,
    setIsSharedView,
    setToast,
  });

  const totalWeight = useMemo(
    () => entries.reduce((sum, entry) => sum + getEntryWeight(entry), 0),
    [entries]
  );
  const hasCustomWeights = useMemo(
    () => entries.some((e) => getEntryWeight(e) > 1),
    [entries]
  );

  const recordCurrentRecentWheel = useCallback(
    (nextEntries: WheelEntry[], nextName?: string) => {
      if (disableStorage || isSharedView || nextEntries.length === 0 || typeof window === "undefined") {
        return;
      }
      recordRecentWheel({
        storageKey,
        name: (nextName || wheelName || document.title.split(/[–|-]/)[0] || "Custom Wheel").trim().slice(0, 48),
        path: window.location.pathname || "/",
        entryCount: nextEntries.length,
        previewColors: nextEntries.slice(0, 5).map((e) => e.color),
        updatedAt: new Date().toISOString(),
      });
    },
    [disableStorage, isSharedView, storageKey, wheelName]
  );

  const shareWheel = () => {
    playClick();
    if (entries.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "error" });
      return;
    }
    const url = generateShareUrl(entries, wheelName || undefined, results, shareTargetPath);
    if (!url) {
      setToast({ message: ui.shareLinkFailedToast, type: "error" });
      trackEvent("share_failed", { tool_type: toolType, locale, error_category: "url_encode_failed" });
      return;
    }
    setShareUrl(url);
    setEmbedUrl(generateEmbedUrl(entries, { wheelName: wheelName || undefined, darkMode: darkStage }));
    setObsUrl(generateEmbedUrl(entries, { wheelName: wheelName || undefined, darkMode: true, obsOverlay: true }));
    setShowShareModal(true);
    trackEvent("wheel_share_open", {
      tool_type: toolType,
      locale,
      entry_count_bucket: getEntryCountBucket(entries.length),
      source_surface: "action_bar",
    });
    trackEvent("share_link_created", {
      tool_type: toolType,
      locale,
      entry_count_bucket: getEntryCountBucket(entries.length),
    });
  };

  const makeIndependentCopy = () => {
    playClick();
    const clonedEntries = entries.map((e) => ({ ...e, id: generateEntryId() }));
    const copyTitle = wheelName ? `Copy of ${wheelName}` : "";
    setEntries(clonedEntries);
    setResults([]);
    setResult(null);
    if (copyTitle) setWheelName(copyTitle);
    setIsSharedView(false);
    setShowModal(false);

    if (typeof window !== "undefined") {
      try {
        const cleanUrl = `${window.location.origin}${window.location.pathname}`;
        window.history.replaceState({}, "", cleanUrl);
      } catch {
        // Ignore history restriction
      }
    }

    if (!disableStorage) {
      safeLocalStorageSet(
        storageKey,
        JSON.stringify({ entries: clonedEntries, results: [], ...(copyTitle ? { wheelName: copyTitle } : {}) })
      );
      recordCurrentRecentWheel(clonedEntries, copyTitle || undefined);
    }

    trackEvent("shared_wheel_duplicated", {
      tool_type: toolType,
      locale,
      entry_count_bucket: getEntryCountBucket(clonedEntries.length),
    });
    setToast({ message: ui.copiedOwnWheelToast, type: "success" });
  };

  const applyColorPalette = (paletteId: string) => {
    const palette = WHEEL_COLOR_PALETTES.find((p) => p.id === paletteId);
    if (!palette) return;
    playClick();
    const updated = entries.map((entry, idx) => ({
      ...entry,
      color: palette.colors[idx % palette.colors.length],
    }));
    setEntries(updated);
    const nextPrefs = { ...wheelPrefs, paletteId };
    setWheelPrefs(nextPrefs);
    saveWheelPrefs(nextPrefs);
    trackEvent("customization_applied", {
      tool_type: toolType,
      locale,
      action: `palette_${paletteId}`,
      entry_count_bucket: getEntryCountBucket(updated.length),
    });
    setToast({ message: ui.customizationAppliedToast, type: "success" });
  };

  const updateWheelPref = <K extends keyof WheelCustomizationPrefs>(
    key: K,
    value: WheelCustomizationPrefs[K]
  ) => {
    playClick();
    const nextPrefs = { ...wheelPrefs, [key]: value };
    setWheelPrefs(nextPrefs);
    saveWheelPrefs(nextPrefs);
    trackEvent("customization_applied", {
      tool_type: toolType,
      locale,
      action: `${String(key)}_${String(value)}`,
    });
  };

  const addEntry = () => {
    const trimmed = newEntry.trim();
    if (!trimmed) {
      setToast({ message: ui.emptyEntryToast, type: "info" });
      newEntryInputRef.current?.focus();
      return;
    }

    playClick();
    const activePalette =
      WHEEL_COLOR_PALETTES.find((p) => p.id === wheelPrefs.paletteId)?.colors ||
      generateDefaultColors(entries.length + 1);
    const newId = generateEntryId();
    const newEntries: WheelEntry[] = [
      ...entries,
      {
        id: newId,
        label: trimmed,
        color: activePalette[entries.length % activePalette.length],
      },
    ];

    setEntries(newEntries);
    setNewEntry("");
    setNewlyAddedId(newId);
    recordCurrentRecentWheel(newEntries);

    if (newEntries.length >= 2) {
      trackEvent("wheel_created", {
        tool_type: toolType,
        locale,
        action: "entry_added",
        entry_count_bucket: getEntryCountBucket(newEntries.length),
      });
    }

    if (newEntryTimeoutRef.current) clearTimeout(newEntryTimeoutRef.current);
    newEntryTimeoutRef.current = setTimeout(() => setNewlyAddedId(null), 400);
  };

  const handleBulkAdd = (newLabels: string[]) => {
    const cleaned = newLabels.map((l) => l.trim()).filter((l) => l.length > 0);
    if (cleaned.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "info" });
      return;
    }

    playClick();
    const activePalette =
      WHEEL_COLOR_PALETTES.find((p) => p.id === wheelPrefs.paletteId)?.colors ||
      generateDefaultColors(entries.length + cleaned.length);
    const addedEntries: WheelEntry[] = cleaned.map((label, index) => ({
      id: generateEntryId(),
      label,
      color: activePalette[(entries.length + index) % activePalette.length] || "#3b82f6",
    }));

    const next = [...entries, ...addedEntries];
    setEntries(next);
    recordCurrentRecentWheel(next);
    trackEvent("wheel_created", {
      tool_type: toolType,
      locale,
      action: "bulk_add",
      entry_count_bucket: getEntryCountBucket(next.length),
    });
    setToast({ message: ui.itemsCount(cleaned.length) + " ✓", type: "success" });
  };

  const toggleInputMode = (nextMode: "list" | "text") => {
    playClick();
    if (nextMode === "text") {
      setRawText(formatEntriesAsText(entries));
    } else if (textParseTimeoutRef.current) {
      clearTimeout(textParseTimeoutRef.current);
      const parsed = parseTextToEntries(rawText, entries);
      if (parsed.length > 0) setEntries(parsed);
    }
    setInputMode(nextMode);
  };

  const handleTextareaChange = (nextText: string) => {
    setRawText(nextText);
    if (textParseTimeoutRef.current) clearTimeout(textParseTimeoutRef.current);
    // Debounce parsing large pastes to keep input INP snappy
    textParseTimeoutRef.current = setTimeout(() => {
      const parsed = parseTextToEntries(nextText, entries);
      if (parsed.length > 0) {
        setEntries(parsed);
        recordCurrentRecentWheel(parsed);
      }
    }, 180);
  };

  const flushTextareaParse = () => {
    if (textParseTimeoutRef.current) clearTimeout(textParseTimeoutRef.current);
    const parsed = parseTextToEntries(rawText, entries);
    if (parsed.length > 0) {
      setEntries(parsed);
      recordCurrentRecentWheel(parsed);
    }
  };

  const cycleEntryWeight = (index: number) => {
    playClick();
    const updated = [...entries];
    const current = getEntryWeight(updated[index]);
    const currentStepIdx = WEIGHT_STEPS.indexOf(current as (typeof WEIGHT_STEPS)[number]);
    const nextWeight = WEIGHT_STEPS[(currentStepIdx + 1) % WEIGHT_STEPS.length];
    updated[index] = {
      ...updated[index],
      weight: nextWeight === 1 ? undefined : nextWeight,
    };
    setEntries(updated);
  };

  const removeEntry = (id: string) => {
    playClick();
    const target = entries.find((e) => e.id === id);
    setEntries(entries.filter((e) => e.id !== id));
    if (target) {
      setRemovedHistory((prev) => [...prev, target]);
    }
    if (result && target?.label === result) {
      setResult(null);
    }
  };

  const undoLastRemoved = () => {
    if (removedHistory.length === 0) return;
    playClick();
    const last = removedHistory[removedHistory.length - 1];
    const nextEntries = [...entries, last];
    setEntries(nextEntries);
    setRemovedHistory((prev) => prev.slice(0, -1));
    if (inputMode === "text") {
      setRawText(formatEntriesAsText(nextEntries));
    }
    setToast({ message: `${ui.undoRemoved}: "${last.label}"`, type: "info" });
  };

  const restoreAllRemoved = () => {
    if (removedHistory.length === 0) return;
    playClick();
    const nextEntries = [...entries, ...removedHistory];
    const count = removedHistory.length;
    setEntries(nextEntries);
    setRemovedHistory([]);
    if (inputMode === "text") {
      setRawText(formatEntriesAsText(nextEntries));
    }
    setToast({ message: `${ui.undoRemoved} (${count})`, type: "success" });
  };

  const shuffleEntries = () => {
    playClick();
    setEntries(shuffleArraySecure(entries));
  };

  const sortEntries = () => {
    playClick();
    const nextDir = sortDirection === "asc" ? "desc" : "asc";
    const sorted = [...entries].sort((a, b) =>
      nextDir === "asc" ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label)
    );
    setEntries(sorted);
    setSortDirection(nextDir);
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
      setToast({ message: ui.emptyEntryToast, type: "info" });
      return;
    }

    playClick();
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

  const handleSegmentTick = useCallback(() => {
    playTick();
  }, [playTick]);

  const handleResult = (wheelResult: string) => {
    setResult(wheelResult);
    setResults((prev) => [...prev, wheelResult]);
    setIsSpinning(false);
    if (wheelPrefs.confettiEnabled) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 3600);
    }
    setShowModal(true);
    playWinFanfare();
    recordCurrentRecentWheel(entries);

    if (wheelPrefs.autoRemoveWinner && entries.length > 1) {
      const entryToRemove = entries.find((e) => e.label === wheelResult);
      if (entryToRemove) {
        setRemovedHistory((prev) => [...prev, entryToRemove]);
        setEntries((prev) => prev.filter((e) => e.id !== entryToRemove.id));
      }
    }

    const bucket = getEntryCountBucket(entries.length);
    trackEvent("wheel_spin_completed", {
      tool_type: toolType,
      locale,
      entry_count_bucket: bucket,
      weighted: hasCustomWeights,
      fullscreen: isFullscreen,
    });
    if (isSharedView) {
      trackEvent("shared_wheel_spun", {
        tool_type: toolType,
        locale,
        entry_count_bucket: bucket,
      });
    }
  };

  const handleSpin = () => {
    if (entries.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "error" });
      return;
    }
    if (isSpinning) return;
    playClick();
    setResult(null);
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: toolType,
      locale,
      entry_count_bucket: getEntryCountBucket(entries.length),
      weighted: hasCustomWeights,
      fullscreen: isFullscreen,
    });
  };

  const handleContinue = () => {
    setShowModal(false);
    setResult(null);
  };

  const handleRemoveAndContinue = () => {
    if (!result) return;
    const entryToRemove = entries.find((e) => e.label === result);
    const remainingCount = entryToRemove ? entries.length - 1 : entries.length;
    if (entryToRemove) {
      removeEntry(entryToRemove.id);
    }
    setShowModal(false);
    setResult(null);
    if (remainingCount > 1) {
      setTimeout(() => {
        setIsSpinning(true);
      }, 300);
    }
  };

  const toggleFullscreen = async () => {
    playClick();
    const nextState = !isFullscreen;
    setIsFullscreen(nextState);
    trackEvent("fullscreen_toggle", { enabled: nextState });

    try {
      if (nextState && stageRef.current?.requestFullscreen) {
        await stageRef.current.requestFullscreen();
      } else if (!nextState && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback CSS fixed overlay handles fullscreen seamlessly on iOS Safari
    }
  };

  const applyPresetMode = (mode: WheelPresetMode) => {
    playClick();
    setEntries(mode.entries);
    setRemovedHistory([]);
    setResult(null);
    if (inputMode === "text") {
      setRawText(formatEntriesAsText(mode.entries));
    }
    trackEvent(locale === "en" ? "preset_select" : "localized_preset_select", {
      preset_id: mode.id,
      entry_count: mode.entries.length,
      language: locale,
    });
    setToast({ message: `${mode.label} ✓`, type: "info" });
  };

  const handleQuickSaveOpen = () => {
    setShowModal(false);
    setQuickSaveName(wheelName.trim() || `${ui.wheelNamePlaceholder} (${entries.length})`);
    setSavePromptOpen(true);
  };

  const handleConfirmQuickSave = () => {
    const trimmed = quickSaveName.trim() || `${ui.wheelNamePlaceholder} (${entries.length})`;
    const saved = saveWheelById({
      id: generateWheelId(),
      name: trimmed,
      entries,
      results,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    if (saved) {
      window.dispatchEvent(new Event("wheelsUpdated"));
      trackEvent("wheel_saved", {
        tool_type: toolType,
        locale,
        entry_count_bucket: getEntryCountBucket(entries.length),
      });
      setIsSharedView(false);
      setSavePromptOpen(false);
      setToast({ message: ui.savedListToast, type: "success" });
    } else {
      setToast({ message: ui.shareLinkFailedToast, type: "error" });
    }
  };

  const clearAll = () => {
    setConfirmModal({
      isOpen: true,
      title: ui.confirmClearTitle,
      message: ui.confirmClearMessage,
      onConfirm: () => {
        setEntries([]);
        setRemovedHistory([]);
        setRawText("");
        setResult(null);
        setResults([]);
        setWheelName("");
        if (!disableStorage && !isSharedView) {
          safeLocalStorageRemove(storageKey);
        }
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        setToast({ message: ui.clearedAllToast, type: "info" });
      },
    });
  };

  const resetToDefault = () => {
    playClick();
    setConfirmModal({
      isOpen: true,
      title: ui.confirmResetTitle,
      message: ui.confirmResetMessage,
      onConfirm: () => {
        setEntries(initialEntries);
        setRemovedHistory([]);
        setRawText(formatEntriesAsText(initialEntries));
        setResult(null);
        setResults([]);
        setWheelName("");
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        setToast({ message: ui.resetSuccessToast, type: "info" });
      },
    });
  };

  const clearResultsHistory = () => {
    playClick();
    const count = results.length;
    setResults([]);
    setResult(null);
    trackEvent("results_clear", { cleared_count: count, language: locale });
    setToast({ message: `${ui.clearHistory} ✓`, type: "info" });
  };

  const copyResultsHistory = async () => {
    if (results.length === 0) return;
    playClick();
    const formatted = results.map((r, i) => `${i + 1}. ${r}`).join("\n");
    const ok = await copyToClipboard(formatted);
    if (ok) {
      trackEvent("results_copy", { result_count: results.length, language: locale });
      setToast({ message: ui.copiedBtn, type: "success" });
    }
  };

  const winningColor = useMemo(() => {
    if (!result) return null;
    const match = entries.find((e) => e.label === result);
    return match?.color || null;
  }, [entries, result]);

  const displayedEntryItems = useMemo(() => {
    const indexed = entries.map((entry, originalIndex) => ({ entry, originalIndex }));
    const needle = entryFilter.trim().toLowerCase();
    const filtered = needle
      ? indexed.filter(({ entry }) => entry.label.toLowerCase().includes(needle))
      : indexed;
    if (showAllEntries || filtered.length <= 60) {
      return { items: filtered, totalFiltered: filtered.length, truncated: false };
    }
    return { items: filtered.slice(0, 60), totalFiltered: filtered.length, truncated: true };
  }, [entries, entryFilter, showAllEntries]);

  return (
    <div className="w-full mx-auto">
      <Confetti isActive={showConfetti && wheelPrefs.confettiEnabled} />

      {/* Shared Wheel Recipient Banner (protects visitor's local wheel + Make a Copy loop) */}
      {isSharedView && (
        <div
          role="region"
          aria-label={ui.sharedBannerTitle}
          className="mb-2.5 sm:mb-5 rounded-xl sm:rounded-2xl border-2 border-indigo-200 bg-gradient-to-r from-indigo-50 via-blue-50 to-purple-50 p-2.5 sm:p-4 shadow-xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-indigo-950 flex items-center gap-1.5 sm:gap-2">
                <FiShare2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 shrink-0" />
                <span className="truncate">
                  {wheelName ? `${ui.sharedBannerTitle}: ${wheelName}` : ui.sharedBannerTitle}
                </span>
              </p>
              <p className="hidden sm:block text-xs text-indigo-900/80 mt-0.5">{ui.sharedBannerHint}</p>
            </div>
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={makeIndependentCopy}
                className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer shadow-xs transition-colors"
              >
                <FiCopy className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="truncate">{ui.makeCopyBtn}</span>
              </button>
              <Link
                href={fullEditorHref}
                onClick={() => trackEvent("create_own_wheel", { tool_type: toolType, locale })}
                className="min-h-[34px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg sm:rounded-xl bg-white border border-indigo-200 hover:border-indigo-400 text-indigo-800 text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors"
              >
                <span className="truncate">{ui.createOwnWheelBtn}</span>
                <FiArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Optional Tool Preset Pills (single scrollable strip on mobile, centered wrap on sm+) */}
      {presetModes && presetModes.length > 0 && (
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-start sm:justify-center gap-1.5 sm:gap-2 mb-3 sm:mb-5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {presetModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => applyPresetMode(mode)}
              disabled={isSpinning}
              className="min-h-[32px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 text-[11px] sm:text-sm font-semibold rounded-full bg-white border border-gray-200 text-gray-700 hover:border-blue-400 hover:text-blue-700 hover:bg-blue-50 transition-all shadow-xs cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {mode.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-5 sm:gap-6 lg:gap-12 items-start">
        {/* Left: Interactive Wheel Stage */}
        <div className="flex flex-col items-center justify-start">
          <div
            ref={stageRef}
            className={`relative w-full flex flex-col items-center transition-colors ${isFullscreen
              ? `fixed inset-0 z-50 justify-center p-4 sm:p-8 overflow-y-auto ${darkStage ? "bg-slate-950 text-white" : "bg-white text-gray-900"
              }`
              : `max-w-3xl rounded-2xl p-2 sm:p-4 ${darkStage ? "bg-slate-900 text-white shadow-xl" : ""}`
              }`}
          >

            {entries.length > 0 ? (
              <Wheel
                entries={entries}
                onResult={handleResult}
                isSpinning={isSpinning}
                result={result}
                showButton={false}
                onSpinRequest={handleSpin}
                onSegmentTick={handleSegmentTick}
                darkMode={darkStage}
                spinDurationMs={SPIN_DURATION_MAP[wheelPrefs.spinSpeed]}
              />
            ) : (
              <div className="w-full max-w-[450px] aspect-square mx-auto flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 p-6 text-center">
                <FiDisc className="text-6xl text-gray-400 mb-3" />
                <p className="text-gray-700 text-base font-semibold">{ui.noResultsTitle}</p>
                <p className="text-gray-500 text-sm mt-1">{ui.emptyEntryToast}</p>
              </div>
            )}

            {isFullscreen && (
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={entries.length === 0 || isSpinning}
                  className="min-h-[44px] lg:px-7 px-5 py-3 lg:text-base text-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:from-blue-700 hover:to-purple-700 cursor-pointer disabled:opacity-50"
                >
                  {isSpinning ? ui.spinningBtn : ui.spinBtn}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="min-h-[44px] lg:px-7 px-5 py-3 lg:text-base text-sm bg-gray-200 text-gray-800 font-semibold rounded-xl hover:bg-gray-300 cursor-pointer"
                >
                  {ui.exitFullscreen}
                </button>
              </div>
            )}
          </div>

          {/* Color Hex Quick-Copy Banner for Color Wheel Spinner */}
          {showColorHexCopy && winningColor && result && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-gray-200 shadow-sm">
              <span
                className="w-6 h-6 rounded-md border border-gray-300"
                style={{ backgroundColor: winningColor }}
              />
              <span className="text-sm font-semibold text-gray-800">{result}</span>
              <code className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-700">{winningColor}</code>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(winningColor);
                  setToast({ message: `Copied ${winningColor}`, type: "success" });
                }}
                className="min-h-[36px] px-2 text-xs font-semibold text-blue-700 hover:text-blue-900 flex items-center gap-1 cursor-pointer"
              >
                <FiCopy className="text-xs" /> Copy HEX
              </button>
            </div>
          )}

          {/* Bounded Below-Wheel AdSense Slot (Desktop only — hidden on mobile below wheel) */}
          {showAd && (
            <div className="hidden lg:block w-full max-w-2xl mt-5">
              <AdSenseDisplay slotId="6084518347" />
            </div>
          )}
        </div>

        {/* Right: Enhanced Control Panel (top-24 clears sticky Header!) */}
        <div className="bg-white rounded-2xl shadow-xl border-2 border-gray-100 overflow-hidden lg:sticky lg:top-24">
          {/* Tabs with visible sound toggle */}
          <div className="toggle-btn flex border-b-2 border-gray-100 bg-linear-to-r from-blue-50 to-purple-50">
            <button
              type="button"
              onClick={() => { setActiveTab("entries"); playClick(); }}
              className={`flex-1 sm:px-6 px-4 lg:py-4 py-3 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "entries" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <FiClipboard className="text-lg" />
                <span>{ui.entriesTab} ({entries.length})</span>
              </div>
              {activeTab === "entries" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>
              )}
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab("results"); playClick(); }}
              className={`flex-1 sm:px-6 px-4 lg:py-4 py-3 cursor-pointer text-sm font-semibold transition-all relative ${activeTab === "results" ? "text-blue-700" : "text-gray-600 hover:text-gray-900"
                }`}
            >
              <div className="flex items-center justify-center gap-2">
                <IoTrophyOutline className="text-lg" />
                <span>{ui.resultsTab} ({results.length})</span>
              </div>
              {activeTab === "results" && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-blue-600 to-purple-600"></div>
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="sound-btn min-w-[44px] min-h-[44px] px-3 cursor-pointer text-gray-700 hover:text-gray-900 transition-colors flex items-center justify-center"
              aria-label={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
              title={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
            >
              {isMuted ? (
                <FiVolumeX className="text-lg" />
              ) : (
                <FiVolume2 className="text-lg text-blue-600" />
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="lg:p-6 p-3 sm:p-4">
            {activeTab === "entries" ? (
              <div className="lg:space-y-4 space-y-2.5 sm:space-y-3">
                {showWheelNameInput && (
                  <div>
                    <label
                      htmlFor={`${storageKey}-wheelName`}
                      className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-2"
                    >
                      <FiEdit2 className="text-base text-blue-600" />
                      <span>{ui.wheelNameLabel}</span>
                    </label>
                    <input
                      id={`${storageKey}-wheelName`}
                      name="wheelName"
                      type="text"
                      value={wheelName}
                      onChange={(e) => setWheelName(e.target.value)}
                      placeholder={ui.wheelNamePlaceholder}
                      className="w-full px-3.5 lg:py-2.5 py-2 text-sm border-2 border-gray-200 rounded-lg focus:border-blue-400 transition-all"
                    />
                  </div>
                )}

                {/* Action Toolbar: Line 1 = Wheel & Stage actions; Line 2 = List/Paste mode + Customize */}
                <div className="space-y-2 sm:space-y-3">
                  {/* Line 1: Shuffle, A→Z, Reset + Dark Stage & Fullscreen */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={shuffleEntries}
                        className="min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center gap-1 lg:px-3 px-2 py-1 sm:py-1.5 text-xs sm:text-sm bg-linear-to-r from-blue-50 to-blue-100 text-blue-700 rounded-lg hover:from-blue-100 hover:to-blue-200 transition-all font-medium border border-blue-200 active:scale-95"
                        title={ui.shuffle}
                      >
                        <FiShuffle className="text-sm flex-shrink-0" />
                        <span>{ui.shuffle}</span>
                      </button>
                      <button
                        type="button"
                        onClick={sortEntries}
                        className={`min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center gap-1 lg:px-3 px-2 py-1 sm:py-1.5 text-xs sm:text-sm bg-linear-to-r from-purple-50 to-purple-100 text-purple-700 rounded-lg hover:from-purple-100 hover:to-purple-200 transition-all font-medium border active:scale-95 ${sortDirection ? "border-purple-400 ring-2 ring-purple-200" : "border-purple-200"
                          }`}
                        title={sortDirection === "asc" ? ui.sortDesc : ui.sortAsc}
                      >
                        {sortDirection === "asc" ? (
                          <FiArrowDown className="text-sm flex-shrink-0" />
                        ) : (
                          <FiArrowUp className="text-sm flex-shrink-0" />
                        )}
                        <span>{sortDirection === "asc" ? ui.sortDesc : ui.sortAsc}</span>
                      </button>
                      <button
                        type="button"
                        onClick={resetToDefault}
                        className="min-w-[36px] sm:min-w-0 min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center justify-center gap-1.5 lg:px-3 px-2 py-1 sm:py-1.5 text-xs sm:text-sm bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all font-medium border border-gray-200 active:scale-95"
                        title={ui.reset}
                      >
                        <FiRotateCcw className="text-sm flex-shrink-0" />
                        <span className="hidden sm:inline">{ui.reset}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => { setDarkStage((v) => !v); playClick(); }}
                        className={`min-w-[36px] sm:min-w-[40px] min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center justify-center px-2 sm:px-2.5 py-1 sm:py-1.5 text-xs sm:text-sm rounded-lg transition-all font-medium border active:scale-95 ${darkStage
                          ? "bg-slate-800 border-slate-600 text-amber-300 hover:bg-slate-700"
                          : "bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 hover:from-gray-100 hover:to-gray-200 border-gray-200"
                          }`}
                        title={darkStage ? ui.lightTheme : ui.darkTheme}
                        aria-label={darkStage ? ui.lightTheme : ui.darkTheme}
                      >
                        {darkStage ? <FiSun className="text-sm flex-shrink-0" /> : <FiMoon className="text-sm flex-shrink-0" />}
                      </button>
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        className="min-w-[36px] sm:min-w-[40px] min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center justify-center px-2 sm:px-2.5 py-1 sm:py-1.5 text-xs sm:text-sm bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 rounded-lg hover:from-gray-100 hover:to-gray-200 transition-all font-medium border border-gray-200 active:scale-95"
                        title={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
                        aria-label={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
                      >
                        {isFullscreen ? <FiMinimize2 className="text-sm flex-shrink-0" /> : <FiMaximize2 className="text-sm flex-shrink-0" />}
                      </button>
                    </div>
                  </div>

                  {/* Line 2: List/Paste Toggle + Customize */}
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200">
                      <button
                        type="button"
                        onClick={() => toggleInputMode("list")}
                        className={`min-h-[32px] sm:min-h-[38px] px-2 sm:px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${inputMode === "list" ? "bg-white text-blue-700 shadow-xs" : "text-gray-600 hover:text-gray-900"
                          }`}
                      >
                        <FiList className="text-xs" /> {ui.listMode}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleInputMode("text")}
                        className={`min-h-[32px] sm:min-h-[38px] px-2 sm:px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${inputMode === "text" ? "bg-white text-blue-700 shadow-xs" : "text-gray-600 hover:text-gray-900"
                          }`}
                      >
                        <FiFileText className="text-xs" /> {ui.textMode}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => { setCustomizeOpen((v) => !v); playClick(); }}
                      className={`min-h-[36px] sm:min-h-[40px] flex cursor-pointer items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs sm:text-sm rounded-lg transition-all font-medium border active:scale-95 ${customizeOpen
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                        : "bg-linear-to-r from-gray-50 to-gray-100 text-gray-700 hover:from-gray-100 hover:to-gray-200 border-gray-200"
                        }`}
                      aria-expanded={customizeOpen}
                      title={ui.customizeBtn}
                    >
                      <FiSliders className="text-sm flex-shrink-0" />
                      <span>{ui.customizeBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Customization Panel (fixes /customization dead clicks + gives full control across tools) */}
                {customizeOpen && (
                  <div className="rounded-xl border-2 border-indigo-100 bg-indigo-50/50 p-2.5 sm:p-3 space-y-2.5 sm:space-y-3 text-xs">
                    <div>
                      <span className="font-bold text-indigo-950 block mb-1.5">{ui.paletteLabel}</span>
                      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
                        {WHEEL_COLOR_PALETTES.map((palette, pIdx) => (
                          <button
                            key={palette.id}
                            type="button"
                            onClick={() => applyColorPalette(palette.id)}
                            className={`min-h-[32px] sm:min-h-[34px] px-2 sm:px-2.5 py-1 rounded-lg border font-semibold inline-flex items-center justify-center sm:justify-start gap-1.5 cursor-pointer transition-colors ${pIdx === WHEEL_COLOR_PALETTES.length - 1 && WHEEL_COLOR_PALETTES.length % 2 === 1 ? "col-span-2 sm:col-span-1" : ""
                              } ${wheelPrefs.paletteId === palette.id
                                ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                                : "bg-white text-gray-800 border-gray-200 hover:border-indigo-400"
                              }`}
                          >
                            <span className="inline-flex items-center -space-x-1 shrink-0" aria-hidden="true">
                              {palette.colors.slice(0, 3).map((hex, cIdx) => (
                                <span
                                  key={`${palette.id}-${cIdx}`}
                                  className="w-2.5 h-2.5 rounded-full border border-white/70"
                                  style={{ backgroundColor: hex }}
                                />
                              ))}
                            </span>
                            <span className="truncate">{palette.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="font-bold text-indigo-950 block mb-1.5">{ui.spinSpeedLabel}</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            ["fast", ui.speedFast],
                            ["normal", ui.speedNormal],
                            ["dramatic", ui.speedDramatic],
                          ] as const
                        ).map(([speedKey, speedLabel]) => (
                          <button
                            key={speedKey}
                            type="button"
                            onClick={() => updateWheelPref("spinSpeed", speedKey)}
                            className={`min-h-[32px] sm:min-h-[34px] px-1 sm:px-2 py-1 rounded-lg border font-semibold text-[11px] sm:text-xs whitespace-nowrap inline-flex items-center justify-center cursor-pointer transition-colors ${wheelPrefs.spinSpeed === speedKey
                              ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                              : "bg-white text-gray-700 border-gray-200 hover:border-blue-400"
                              }`}
                          >
                            {speedLabel}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-1.5 sm:gap-x-3 sm:gap-y-1.5 pt-0.5">
                      <label className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/90 border border-indigo-100 inline-flex items-center gap-2 font-medium text-gray-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wheelPrefs.confettiEnabled}
                          onChange={(e) => updateWheelPref("confettiEnabled", e.target.checked)}
                          className="w-4 h-4 rounded accent-indigo-600 border-gray-300"
                        />
                        <span>{ui.confettiLabel}</span>
                      </label>
                      <label className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/90 border border-indigo-100 inline-flex items-center gap-2 font-medium text-gray-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={wheelPrefs.autoRemoveWinner}
                          onChange={(e) => updateWheelPref("autoRemoveWinner", e.target.checked)}
                          className="w-4 h-4 rounded accent-indigo-600 border-gray-300"
                        />
                        <span>{ui.autoRemoveLabel}</span>
                      </label>
                    </div>
                  </div>
                )}

                {inputMode === "text" ? (
                  <div>
                    <label
                      htmlFor={`${storageKey}-multiline`}
                      className="block text-xs font-semibold text-gray-700 mb-1.5"
                    >
                      {ui.pasteHint}
                    </label>
                    <textarea
                      id={`${storageKey}-multiline`}
                      name="bulkEntries"
                      value={rawText}
                      onChange={(e) => handleTextareaChange(e.target.value)}
                      onBlur={flushTextareaParse}
                      rows={9}
                      placeholder={"Alice\nBob *2\nCharlie\nDiana"}
                      className="w-full px-3.5 py-2.5 text-sm border-2 border-blue-200 rounded-xl focus:border-blue-500 font-mono leading-relaxed bg-gray-50/50"
                    />
                  </div>
                ) : (
                  <>
                    {/* Single Entry Input + Bulk Add Trigger */}
                    <div className="bg-linear-to-r from-blue-50 to-purple-50 sm:p-4 p-2.5 rounded-xl border-2 border-blue-100">
                      <div className="flex items-center justify-between mb-1.5 sm:mb-2">
                        <label
                          htmlFor={`${storageKey}-newEntry`}
                          className="block text-xs sm:text-sm font-semibold text-gray-700 flex items-center gap-1.5 sm:gap-2"
                        >
                          <FiPlus className="text-sm sm:text-base text-blue-600" />
                          <span>{ui.addNewEntry}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => { setShowBulkModal(true); playClick(); }}
                          className="min-h-[28px] text-xs font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-100 px-2 py-0.5 sm:py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <FiList className="text-xs" />
                          {ui.bulkAdd}
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <input
                          ref={newEntryInputRef}
                          id={`${storageKey}-newEntry`}
                          name="newEntry"
                          type="text"
                          value={newEntry}
                          onChange={(e) => setNewEntry(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && addEntry()}
                          placeholder={ui.placeholder}
                          className="min-h-[38px] sm:min-h-[44px] flex-1 w-full sm:px-4 px-3 sm:py-2 py-1.5 text-sm border-2 border-gray-200 rounded-lg focus:border-blue-400 transition-all bg-white"
                        />
                        <button
                          type="button"
                          onClick={addEntry}
                          className="min-h-[38px] sm:min-h-[44px] sm:px-6 px-4 sm:py-2 py-1.5 cursor-pointer bg-linear-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all text-sm font-semibold shadow-md hover:shadow-lg active:scale-95"
                        >
                          {ui.addBtn}
                        </button>
                      </div>
                    </div>

                    {/* Entries List (Windowed for high-list INP performance + accessible tap targets) */}
                    {entries.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                            <FiList className="text-base text-blue-600" />
                            <span>{ui.yourEntries}</span>
                          </h2>
                          <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                            {ui.itemsCount(entries.length)}
                          </span>
                        </div>

                        {entries.length > 40 && (
                          <div className="relative mb-2.5">
                            <FiSearch className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                              type="search"
                              value={entryFilter}
                              onChange={(e) => setEntryFilter(e.target.value)}
                              placeholder={ui.filterEntriesPlaceholder}
                              className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:border-blue-400"
                              aria-label={ui.filterEntriesPlaceholder}
                            />
                          </div>
                        )}

                        <div className="max-h-72 overflow-y-auto space-y-1.5 sm:space-y-2 sm:pe-1 custom-scrollbar">
                          {displayedEntryItems.items.map(({ entry, originalIndex }) => {
                            const w = getEntryWeight(entry);
                            const pct = totalWeight > 0 ? Math.round((w / totalWeight) * 100) : 0;
                            return (
                              <div
                                key={entry.id}
                                className={`flex items-center justify-between gap-1.5 last:pb-0 pb-1.5 sm:pb-2 border-b border-gray-200 last:border-b-0 ${newlyAddedId === entry.id ? "animate-bounce-in" : ""
                                  }`}
                              >
                                {editingIndex === originalIndex ? (
                                  <div className="flex items-center gap-2 flex-1">
                                    <input
                                      type="color"
                                      value={entry.color}
                                      onChange={(e) => updateEntryColor(originalIndex, e.target.value)}
                                      className="w-8 h-8 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0"
                                      title="Change color"
                                      aria-label={`Color for ${entry.label}`}
                                    />
                                    <input
                                      type="text"
                                      value={editValue}
                                      onChange={(e) => setEditValue(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") saveEdit();
                                        if (e.key === "Escape") cancelEdit();
                                      }}
                                      className="flex-1 px-3 py-2 text-sm border-2 border-blue-300 rounded-lg w-full"
                                      aria-label={`Edit ${entry.label}`}
                                      autoFocus
                                    />
                                    <button
                                      type="button"
                                      onClick={saveEdit}
                                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 p-2 cursor-pointer bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                      title="Save"
                                      aria-label="Save entry edit"
                                    >
                                      <FiCheckCircle className="text-base" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={cancelEdit}
                                      className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 p-2 cursor-pointer bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                                      title="Cancel"
                                      aria-label="Cancel entry edit"
                                    >
                                      <FiX className="text-base" />
                                    </button>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                      <input
                                        type="color"
                                        value={entry.color}
                                        onChange={(e) => updateEntryColor(originalIndex, e.target.value)}
                                        className="w-7 h-7 rounded-sm border border-gray-300 cursor-pointer px-0.5 flex-shrink-0"
                                        title="Change color"
                                        aria-label={`Color for ${entry.label}`}
                                      />
                                      <span className="text-sm text-gray-900 font-medium truncate">
                                        {entry.label}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => cycleEntryWeight(originalIndex)}
                                        className={`min-h-[30px] sm:min-h-[36px] px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs font-bold rounded-md border transition-colors cursor-pointer ${w > 1
                                          ? "bg-blue-50 text-blue-700 border-blue-300"
                                          : "bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300"
                                          }`}
                                        title="Click to adjust odds weight (1x, 2x, 3x, 5x)"
                                        aria-label={`Weight ${w}x for ${entry.label}`}
                                      >
                                        {w}x{hasCustomWeights ? ` (${pct}%)` : ""}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => startEdit(originalIndex)}
                                        className="min-w-[32px] sm:min-w-[40px] min-h-[32px] sm:min-h-[40px] inline-flex items-center justify-center p-1 sm:p-2 rounded-lg cursor-pointer text-blue-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                                        title={ui.editLabel}
                                        aria-label={`${ui.editLabel} ${entry.label}`}
                                      >
                                        <FiEdit2 className="text-sm" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => removeEntry(entry.id)}
                                        className="min-w-[32px] sm:min-w-[40px] min-h-[32px] sm:min-h-[40px] inline-flex items-center justify-center p-1 sm:p-2 rounded-lg cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                                        title={ui.removeLabel}
                                        aria-label={`${ui.removeLabel} ${entry.label}`}
                                      >
                                        <FiTrash2 className="text-sm" />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {displayedEntryItems.truncated && (
                          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200">
                            <span>{ui.showingSubsetNotice(displayedEntryItems.items.length, displayedEntryItems.totalFiltered)}</span>
                            <button
                              type="button"
                              onClick={() => setShowAllEntries(true)}
                              className="font-semibold text-blue-700 hover:underline cursor-pointer"
                            >
                              {ui.showAllBtn}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* Knockout / Removed Entries Quick Undo Bar */}
                {removedHistory.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs">
                    <span className="font-semibold text-amber-900">
                      -{removedHistory.length} {entries.length > 0 ? `• ${ui.itemsCount(entries.length)}` : ""}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={undoLastRemoved}
                        className="px-2.5 py-1 bg-white border border-amber-300 rounded-md font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
                      >
                        {ui.undoRemoved}
                      </button>
                      {removedHistory.length > 1 && (
                        <button
                          type="button"
                          onClick={restoreAllRemoved}
                          className="px-2.5 py-1 bg-amber-600 text-white rounded-md font-semibold hover:bg-amber-700 cursor-pointer"
                        >
                          {ui.reset}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Spin Button */}
                <button
                  type="button"
                  onClick={handleSpin}
                  disabled={entries.length === 0 || isSpinning}
                  className="w-full cursor-pointer lg:text-lg text-sm lg:px-6 lg:py-3 px-4 py-3 bg-linear-to-r from-blue-600 to-purple-600 text-white font-bold rounded-xl hover:from-blue-700 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.01] active:scale-[0.98] flex items-center justify-center gap-3"
                >
                  {isSpinning ? (
                    <>
                      <FiDisc className="text-2xl animate-spin" />
                      <span>{ui.spinningBtn}</span>
                    </>
                  ) : (
                    <>
                      <FiDisc className="lg:text-2xl text-lg" />
                      <span>{ui.spinBtn}</span>
                    </>
                  )}
                </button>

                {/* Share & Quick Save Actions */}
                {entries.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={shareWheel}
                      className="w-full cursor-pointer px-2 sm:px-3 py-2.5 bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-blue-200 text-blue-700 font-semibold rounded-xl hover:from-blue-100 hover:to-purple-100 hover:border-blue-300 transition-all flex items-center justify-center sm:gap-[7px] text-xs sm:text-sm active:scale-[0.98]"
                    >
                      <FiShare2 className="hidden sm:inline text-sm shrink-0" />
                      <span>{ui.shareWheel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickSaveOpen}
                      className="w-full cursor-pointer px-2 sm:px-3 py-2.5 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center sm:gap-[7px] text-xs sm:text-sm active:scale-[0.98]"
                    >
                      <FiSave className="hidden sm:inline text-sm text-blue-600 shrink-0" />
                      <span>{ui.saveWheel}</span>
                    </button>
                  </div>
                )}

                {showClearAll && entries.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="w-full px-4 py-2.5 bg-red-50 border-2 border-red-200 text-red-700 font-semibold rounded-xl hover:bg-red-100 hover:border-red-300 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
                  >
                    <FiRotateCcw className="text-base" />
                    <span>{ui.clearAll}</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {result && (
                  <div className="lg:p-4 p-3 bg-linear-to-r from-blue-50 to-purple-50 border-2 border-blue-200 rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <IoTrophyOutline className="text-xl text-blue-600" />
                      <p className="text-sm font-semibold text-gray-700">{ui.latestResult}</p>
                    </div>
                    <p className="lg:text-2xl text-lg font-semibold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      {result}
                    </p>
                  </div>
                )}
                {results.length > 0 ? (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <FiBarChart2 className="text-base text-blue-600" />
                        <span>{ui.spinHistory}</span>
                      </h2>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={copyResultsHistory}
                          className="min-h-[32px] px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-colors"
                          aria-label="Copy spin history"
                        >
                          <FiCopy className="text-xs" />
                          <span>{ui.copyBtn}</span>
                        </button>
                        <button
                          type="button"
                          onClick={clearResultsHistory}
                          className="min-h-[32px] px-2.5 py-1 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-colors"
                          aria-label={ui.clearHistory}
                        >
                          <FiTrash2 className="text-xs" />
                          <span>{ui.clearHistory}</span>
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                      {results.slice().reverse().map((res, index) => (
                        <div
                          key={index}
                          className="lg:p-4 p-3 bg-linear-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200 hover:border-blue-300 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <IoTrophyOutline
                                className={`text-xl ${index === 0
                                  ? "text-yellow-500"
                                  : index === 1
                                    ? "text-gray-600"
                                    : index === 2
                                      ? "text-orange-600"
                                      : "text-blue-600"
                                  }`}
                              />
                              <span className="text-base font-semibold text-gray-900">{res}</span>
                            </div>
                            <span className="text-xs font-semibold text-gray-700 bg-white px-3 py-1 rounded-full border border-gray-200">
                              #{results.length - index}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 bg-linear-to-br from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300">
                    <FiDisc className="text-6xl text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-700 font-medium mb-2">{ui.noResultsTitle}</p>
                    <p className="text-sm text-gray-600">{ui.noResultsHint}</p>
                  </div>
                )}
              </div>
            )}

            {/* Inline Save Wheel Prompt */}
            {savePromptOpen && (
              <div className="mt-4 p-3.5 bg-blue-50 border border-blue-200 rounded-xl space-y-2.5">
                <label
                  htmlFor={`${storageKey}-quickSave`}
                  className="block text-xs font-semibold text-blue-900"
                >
                  {ui.wheelNameLabel}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    id={`${storageKey}-quickSave`}
                    type="text"
                    value={quickSaveName}
                    onChange={(e) => setQuickSaveName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleConfirmQuickSave()}
                    placeholder={ui.wheelNamePlaceholder}
                    className="w-full min-w-0 sm:flex-1 px-3 py-2 text-sm bg-white border border-blue-300 rounded-lg"
                    autoFocus
                  />
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleConfirmQuickSave}
                      className="flex-1 sm:flex-none px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {ui.saveWheel}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSavePromptOpen(false)}
                      className="flex-1 sm:flex-none px-3 py-2 bg-white border border-gray-300 text-gray-700 text-xs font-semibold rounded-lg cursor-pointer"
                    >
                      {ui.cancelBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {showFullEditorLink && (
              <div className="lg:mt-5 mt-3 text-center">
                <Link
                  href={fullEditorHref}
                  className="inline-flex items-center gap-2 lg:text-lg text-sm lg:px-6 lg:py-3 px-4 py-2.5 bg-white border-2 border-blue-200 text-blue-700 font-semibold rounded-xl hover:bg-blue-50 hover:border-blue-300 transition-all shadow-sm hover:shadow-md group w-full justify-center"
                >
                  <IoRocketOutline className="text-lg" />
                  <span>{ui.openFullEditor}</span>
                  <FiArrowRight className="text-base group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {result && (
        <ResultModal
          result={result}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onContinue={handleContinue}
          onRemove={handleRemoveAndContinue}
          onSaveWheel={handleQuickSaveOpen}
          onMakeCopy={makeIndependentCopy}
          isSharedView={isSharedView}
          winningColor={showColorHexCopy ? winningColor : null}
          shareWheelUrl={generateShareUrl(entries, wheelName || undefined, [], shareTargetPath)}
          locale={locale}
          toolType={toolType}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmLabel={ui.confirmBtn}
        cancelLabel={ui.cancelBtn}
        onConfirm={confirmModal.onConfirm}
        onCancel={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        type="warning"
      />

      <BulkAddModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onAdd={handleBulkAdd}
        locale={locale}
      />

      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        shareUrl={shareUrl}
        embedUrl={embedUrl}
        obsUrl={obsUrl}
        wheelName={wheelName || undefined}
        locale={locale}
        isSharedView={isSharedView}
        toolType={toolType}
      />
    </div>
  );
}
