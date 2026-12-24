"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
  type ClipboardEvent,
  type ReactNode,
} from "react";
import { WheelEntry, WheelCustomizationPrefs, SpinSpeedPreset } from "@/lib/types";
import Wheel from "@/components/Wheel";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import Toast from "@/components/Toast";
import ResultModal from "@/components/ResultModal";
import Confetti from "@/components/Confetti";
import ConfirmationModal from "@/components/ConfirmationModal";
import DrawSettingsModal, { DrawRuleSettings } from "@/components/wheel/DrawSettingsModal";
import CustomizeControls from "@/components/wheel/CustomizeControls";
import EditEntriesContent from "@/components/wheel/EditEntriesContent";
import HistoryPanelContent from "@/components/wheel/HistoryPanelContent";
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSoundEffects } from "@/lib/useSoundEffects";
import { useSavedWheelsEvents } from "@/lib/useSavedWheelsEvents";
import { trackEvent, getEntryCountBucket } from "@/lib/analytics";
import { WHEEL_UI_LOCALES, WheelUILabels } from "@/lib/wheel-locales";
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
  FiX,
  FiArrowRight,
  FiShare2,
  FiVolume2,
  FiVolumeX,
  FiDisc,
  FiMaximize2,
  FiMinimize2,
  FiBookmark,
  FiClock,
  FiCopy,
  FiChevronDown,
  FiPlay,
} from "react-icons/fi";
import { IoColorPaletteOutline, IoTrophyOutline, IoRocketOutline } from "react-icons/io5";

const BulkAddModal = dynamic(
  () =>
    import("@/components/BulkAddModal").catch(
      () =>
        new Promise<typeof import("@/components/BulkAddModal")>((res) => setTimeout(res, 300)).then(
          () => import("@/components/BulkAddModal")
        )
    ),
  { ssr: false }
);

const ShareModal = dynamic(
  () =>
    import("@/components/ShareModal").catch(
      () =>
        new Promise<typeof import("@/components/ShareModal")>((res) => setTimeout(res, 300)).then(
          () => import("@/components/ShareModal")
        )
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
  titleSlot?: ReactNode;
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
  titleSlot,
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
  const [activeTab, setActiveTab] = useState<"entries" | "history" | "customize">(
    defaultOpenCustomize ? "customize" : "entries"
  );

  // Modals & Mobile Sheets
  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDrawSettingsModal, setShowDrawSettingsModal] = useState(false);
  const [mobileCustomizeOpen, setMobileCustomizeOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);

  // Multi-winner draw rules & non-destructive session sit-outs
  const [drawRules, setDrawRules] = useState<DrawRuleSettings>({
    winnerCount: 1,
    noRepeats: false,
    pauseToShowWinner: true,
  });
  const [satOutIds, setSatOutIds] = useState<string[]>([]);
  const [drawWinners, setDrawWinners] = useState<string[]>([]);
  const [lastSitOutName, setLastSitOutName] = useState<string | null>(null);

  // Sharing links
  const [shareUrl, setShareUrl] = useState("");
  const [shareUrlWithResults, setShareUrlWithResults] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [obsUrl, setObsUrl] = useState("");

  // Stage, Customization & Editor states
  const [showConfetti, setShowConfetti] = useState(false);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc" | null>(null);
  const [removedHistory, setRemovedHistory] = useState<WheelEntry[]>([]);
  const [darkStage, setDarkStage] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [savePromptOpen, setSavePromptOpen] = useState(false);
  const [quickSaveName, setQuickSaveName] = useState("");
  const [isSharedView, setIsSharedView] = useState(false);
  const [wheelPrefs, setWheelPrefs] = useState<WheelCustomizationPrefs>(DEFAULT_WHEEL_PREFS);
  const [entryFilter, setEntryFilter] = useState("");
  const [showAllEntries, setShowAllEntries] = useState(false);

  // Draft values staged inside Mobile Customize sheet
  const [draftPaletteId, setDraftPaletteId] = useState<string>(DEFAULT_WHEEL_PREFS.paletteId || "classic");
  const [draftSpeed, setDraftSpeed] = useState<SpinSpeedPreset>(DEFAULT_WHEEL_PREFS.spinSpeed);
  const [draftConfetti, setDraftConfetti] = useState<boolean>(DEFAULT_WHEEL_PREFS.confettiEnabled);
  const [draftDarkStage, setDraftDarkStage] = useState<boolean>(false);
  const [draftSoundEnabled, setDraftSoundEnabled] = useState<boolean>(false);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    action?: { label: string; onClick: () => void };
  } | null>(null);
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
  const persistTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textParseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const spinDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasHydratedRef = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const desktopEntryInputRef = useRef<HTMLInputElement>(null);

  // Active entries rendered on wheel (respects temporary multi-winner sit-outs without destroying saved list)
  const activeWheelEntries = useMemo(() => {
    if (satOutIds.length === 0) return entries;
    const filtered = entries.filter((e) => !satOutIds.includes(e.id));
    return filtered.length > 0 ? filtered : entries;
  }, [entries, satOutIds]);

  const activePalette = useMemo(
    () => WHEEL_COLOR_PALETTES.find((p) => p.id === (wheelPrefs.paletteId || "classic")) || WHEEL_COLOR_PALETTES[0],
    [wheelPrefs.paletteId]
  );

  // Sync ?share= param or localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedPrefs = getWheelPrefs();
    setWheelPrefs(storedPrefs);
    setDrawRules((prev) => ({
      ...prev,
      noRepeats: storedPrefs.autoRemoveWinner,
    }));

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

  // Debounced wheel persistence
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
      if (persistTimeoutRef.current) clearTimeout(persistTimeoutRef.current);
      if (textParseTimeoutRef.current) clearTimeout(textParseTimeoutRef.current);
      if (spinDelayRef.current) clearTimeout(spinDelayRef.current);
    };
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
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
        name: (nextName || wheelName || document.title.split(/[–|-]/)[0] || "Custom Wheel")
          .trim()
          .slice(0, 48),
        path: window.location.pathname || "/",
        entryCount: nextEntries.length,
        previewColors: nextEntries.slice(0, 5).map((e) => e.color),
        updatedAt: new Date().toISOString(),
      });
    },
    [disableStorage, isSharedView, storageKey, wheelName]
  );

  const handleSpin = useCallback(() => {
    if (activeWheelEntries.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "error" });
      return;
    }
    if (isSpinning) return;
    playClick();
    // Reset finished draw state cleanly before starting a fresh draw
    if (drawRules.winnerCount > 1 && drawWinners.length >= drawRules.winnerCount) {
      setSatOutIds([]);
      setDrawWinners([]);
      setLastSitOutName(null);
    }
    setResult(null);
    setShowConfetti(false);
    setIsSpinning(true);
    trackEvent("wheel_spin", {
      tool_type: toolType,
      locale,
      entry_count_bucket: getEntryCountBucket(activeWheelEntries.length),
      weighted: hasCustomWeights,
      fullscreen: isFullscreen,
    });
  }, [
    activeWheelEntries.length,
    isSpinning,
    playClick,
    drawRules.winnerCount,
    drawWinners.length,
    toolType,
    locale,
    hasCustomWeights,
    isFullscreen,
    ui.emptyEntryToast,
  ]);

  // Safe desktop Space / Ctrl+Enter spin shortcut
  const spinActionRef = useRef<() => void>(() => { });
  useEffect(() => {
    spinActionRef.current = handleSpin;
  }, [handleSpin]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (
        e.defaultPrevented ||
        showModal ||
        showShareModal ||
        showBulkModal ||
        showDrawSettingsModal ||
        mobileCustomizeOpen ||
        mobileHistoryOpen ||
        confirmModal.isOpen ||
        savePromptOpen ||
        isSpinning ||
        activeWheelEntries.length === 0
      ) {
        return;
      }

      const target = e.target;
      if (!(target instanceof Element) || target.closest("[role='dialog']")) return;

      const htmlTarget = target as HTMLElement;
      const tag = htmlTarget.tagName;
      const isEditable =
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        htmlTarget.isContentEditable;

      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        spinActionRef.current();
        return;
      }

      if (e.code === "Space" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
        if (
          isEditable ||
          tag === "BUTTON" ||
          tag === "A" ||
          tag === "CANVAS" ||
          target.closest("button, a, [role='button'], summary")
        ) {
          return;
        }
        e.preventDefault();
        spinActionRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    showModal,
    showShareModal,
    showBulkModal,
    showDrawSettingsModal,
    mobileCustomizeOpen,
    mobileHistoryOpen,
    confirmModal.isOpen,
    savePromptOpen,
    isSpinning,
    activeWheelEntries.length,
  ]);

  const shareWheel = () => {
    playClick();
    if (entries.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "error" });
      return;
    }
    const baseUrl = generateShareUrl(entries, wheelName || undefined, [], shareTargetPath);
    const withResultsUrl =
      results.length > 0
        ? generateShareUrl(entries, wheelName || undefined, results, shareTargetPath)
        : baseUrl;
    if (!baseUrl) {
      setToast({ message: ui.shareLinkFailedToast, type: "error" });
      trackEvent("share_failed", { tool_type: toolType, locale, error_category: "url_encode_failed" });
      return;
    }
    setShareUrl(baseUrl);
    setShareUrlWithResults(withResultsUrl || baseUrl);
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
    setSatOutIds([]);
    setDrawWinners([]);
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

  const openCustomizeSurface = () => {
    playClick();
    if (typeof window !== "undefined" && window.innerWidth >= 1024) {
      setActiveTab("customize");
      return;
    }
    setDraftPaletteId(wheelPrefs.paletteId || "classic");
    setDraftSpeed(wheelPrefs.spinSpeed);
    setDraftConfetti(wheelPrefs.confettiEnabled);
    setDraftDarkStage(darkStage);
    setDraftSoundEnabled(!isMuted);
    setMobileCustomizeOpen(true);
  };

  const commitMobileCustomize = () => {
    if (draftPaletteId !== (wheelPrefs.paletteId || "classic")) {
      applyColorPalette(draftPaletteId);
    }
    const nextPrefs: WheelCustomizationPrefs = {
      ...wheelPrefs,
      paletteId: draftPaletteId,
      spinSpeed: draftSpeed,
      confettiEnabled: draftConfetti,
    };
    setWheelPrefs(nextPrefs);
    saveWheelPrefs(nextPrefs);
    setDarkStage(draftDarkStage);
    if (draftSoundEnabled !== !isMuted) {
      toggleMute();
    }
    setMobileCustomizeOpen(false);
    setToast({ message: ui.customizationAppliedToast, type: "success" });
  };

  const addEntry = () => {
    const trimmed = newEntry.trim();
    if (!trimmed) {
      setToast({ message: ui.emptyEntryToast, type: "info" });
      return;
    }
    playClick();
    const newId = generateEntryId();
    const newEntries: WheelEntry[] = [
      ...entries,
      {
        id: newId,
        label: trimmed,
        color: activePalette.colors[entries.length % activePalette.colors.length],
      },
    ];
    setEntries(newEntries);
    setNewEntry("");
    recordCurrentRecentWheel(newEntries);

    if (newEntries.length >= 2) {
      trackEvent("wheel_created", {
        tool_type: toolType,
        locale,
        action: "entry_added",
        entry_count_bucket: getEntryCountBucket(newEntries.length),
      });
    }
  };

  const handleBulkAdd = (newLabels: string[]) => {
    const cleaned = newLabels.map((l) => l.trim()).filter((l) => l.length > 0);
    if (cleaned.length === 0) {
      setToast({ message: ui.emptyEntryToast, type: "info" });
      return;
    }

    playClick();
    const prevSnapshot = entries;
    const addedEntries: WheelEntry[] = cleaned.map((label, index) => ({
      id: generateEntryId(),
      label,
      color: activePalette.colors[(entries.length + index) % activePalette.colors.length] || "#3b82f6",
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
    setToast({
      message: `${ui.itemsCount(cleaned.length)} ✓`,
      type: "success",
      action: {
        label: ui.undoRemoved,
        onClick: () => {
          setEntries(prevSnapshot);
          if (inputMode === "text") setRawText(formatEntriesAsText(prevSnapshot));
        },
      },
    });
  };

  const handleNewEntryPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const clip = e.clipboardData?.getData("text") || "";
    if (!clip.includes("\n") && !clip.includes("\r")) return;
    const lines = clip
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return;

    e.preventDefault();
    playClick();
    const prevSnapshot = entries;
    const parsed = parseTextToEntries(lines.join("\n"), []);
    if (parsed.length === 0) return;

    const colored = parsed.map((item, idx) => ({
      ...item,
      color: activePalette.colors[(entries.length + idx) % activePalette.colors.length] || item.color,
    }));

    const next = [...entries, ...colored];
    setEntries(next);
    setNewEntry("");
    recordCurrentRecentWheel(next);
    trackEvent("wheel_created", {
      tool_type: toolType,
      locale,
      action: "inline_multiline_paste",
      entry_count_bucket: getEntryCountBucket(next.length),
    });
    setToast({
      message: `${ui.itemsCount(colored.length)} ✓`,
      type: "success",
      action: {
        label: ui.undoRemoved,
        onClick: () => {
          setEntries(prevSnapshot);
          if (inputMode === "text") setRawText(formatEntriesAsText(prevSnapshot));
        },
      },
    });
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

  const updateEntryLabel = (index: number, label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const updated = [...entries];
    updated[index] = { ...updated[index], label: trimmed };
    setEntries(updated);
  };

  const updateEntryColor = (index: number, color: string) => {
    const updated = [...entries];
    updated[index] = { ...updated[index], color };
    setEntries(updated);
  };

  const updateEntryWeight = (index: number, nextWeight: number) => {
    playClick();
    const updated = [...entries];
    updated[index] = {
      ...updated[index],
      weight: nextWeight <= 1 ? undefined : Math.min(100, nextWeight),
    };
    setEntries(updated);
  };

  const removeEntry = (id: string) => {
    playClick();
    const idx = entries.findIndex((e) => e.id === id);
    if (idx === -1) return;
    const target = entries[idx];
    setEntries(entries.filter((e) => e.id !== id));
    setRemovedHistory((prev) => [...prev, target]);
    if (result && target.label === result) {
      setResult(null);
    }
    setToast({
      message: `"${target.label}"`,
      type: "info",
      action: {
        label: ui.undoRemoved,
        onClick: () => {
          setEntries((curr) => {
            if (curr.some((item) => item.id === target.id)) return curr;
            const restored = [...curr];
            restored.splice(Math.min(idx, restored.length), 0, target);
            return restored;
          });
          setRemovedHistory((prev) => prev.filter((item) => item.id !== target.id));
        },
      },
    });
  };

  const undoLastRemoved = () => {
    if (removedHistory.length === 0) return;
    playClick();
    const last = removedHistory[removedHistory.length - 1];
    const nextEntries = [...entries, last];
    setEntries(nextEntries);
    setRemovedHistory((prev) => prev.slice(0, -1));
    if (inputMode === "text") setRawText(formatEntriesAsText(nextEntries));
    setToast({ message: `${ui.undoRemoved}: "${last.label}"`, type: "info" });
  };

  const restoreAllRemoved = () => {
    if (removedHistory.length === 0) return;
    playClick();
    const nextEntries = [...entries, ...removedHistory];
    const count = removedHistory.length;
    setEntries(nextEntries);
    setRemovedHistory([]);
    if (inputMode === "text") setRawText(formatEntriesAsText(nextEntries));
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
    playWinFanfare();
    recordCurrentRecentWheel(entries);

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

    if (drawRules.winnerCount > 1) {
      const nextDrawWinners = [...drawWinners, wheelResult];
      setDrawWinners(nextDrawWinners);

      const matchedActive = activeWheelEntries.find((e) => e.label === wheelResult);
      if (drawRules.noRepeats && matchedActive) {
        setSatOutIds((prev) => [...prev, matchedActive.id]);
        setLastSitOutName(matchedActive.label);
      } else {
        setLastSitOutName(null);
      }

      const isFinalWinner = nextDrawWinners.length >= drawRules.winnerCount;
      const hasRemainingSlice =
        !drawRules.noRepeats || activeWheelEntries.length - (matchedActive ? 1 : 0) > 0;

      if (!drawRules.pauseToShowWinner && !isFinalWinner && hasRemainingSlice) {
        setToast({
          message: `${ui.winnerProgressLabel(nextDrawWinners.length, drawRules.winnerCount)}: ${wheelResult}`,
          type: "info",
        });
        if (spinDelayRef.current) clearTimeout(spinDelayRef.current);
        spinDelayRef.current = setTimeout(() => {
          setIsSpinning(true);
        }, 650);
        return;
      }

      setShowModal(true);
      return;
    }

    // Standard single-winner flow
    setShowModal(true);
    if (wheelPrefs.autoRemoveWinner && entries.length > 1) {
      const entryToRemove = entries.find((e) => e.label === wheelResult);
      if (entryToRemove) {
        setRemovedHistory((prev) => [...prev, entryToRemove]);
        setEntries((prev) => prev.filter((e) => e.id !== entryToRemove.id));
      }
    }
  };

  const handleContinue = () => {
    setShowModal(false);
    setResult(null);
    if (drawRules.winnerCount > 1 && drawWinners.length >= drawRules.winnerCount) {
      // Completed draw -> reset cleanly for next fresh draw
      setSatOutIds([]);
      setDrawWinners([]);
      setLastSitOutName(null);
    }
    if (entries.length > 0 && !isSpinning) {
      if (spinDelayRef.current) clearTimeout(spinDelayRef.current);
      spinDelayRef.current = setTimeout(() => {
        setIsSpinning(true);
      }, 220);
    }
  };

  const handleEndDraw = () => {
    setShowModal(false);
    setSatOutIds([]);
    setDrawWinners([]);
    setLastSitOutName(null);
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
      if (spinDelayRef.current) clearTimeout(spinDelayRef.current);
      spinDelayRef.current = setTimeout(() => {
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
      // CSS fixed overlay handles fullscreen smoothly on iOS Safari
    }
  };

  const applyPresetMode = (mode: WheelPresetMode) => {
    playClick();
    const prevSnapshot = entries;
    setEntries(mode.entries);
    setRemovedHistory([]);
    setSatOutIds([]);
    setDrawWinners([]);
    setLastSitOutName(null);
    setResult(null);
    if (inputMode === "text") {
      setRawText(formatEntriesAsText(mode.entries));
    }
    trackEvent(locale === "en" ? "preset_select" : "localized_preset_select", {
      preset_id: mode.id,
      entry_count: mode.entries.length,
      language: locale,
    });
    setToast({
      message: `${mode.label} ✓`,
      type: "info",
      action: {
        label: ui.undoRemoved,
        onClick: () => {
          setEntries(prevSnapshot);
          if (inputMode === "text") setRawText(formatEntriesAsText(prevSnapshot));
        },
      },
    });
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
        const snapshot = { entries, results, wheelName };
        setEntries([]);
        setResults([]);
        setResult(null);
        setRemovedHistory([]);
        setSatOutIds([]);
        setDrawWinners([]);
        if (inputMode === "text") setRawText("");
        safeLocalStorageRemove(storageKey);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        setToast({
          message: ui.clearedAllToast,
          type: "info",
          action: {
            label: ui.undoRemoved,
            onClick: () => {
              setEntries(snapshot.entries);
              setResults(snapshot.results);
              setWheelName(snapshot.wheelName);
              if (inputMode === "text") setRawText(formatEntriesAsText(snapshot.entries));
            },
          },
        });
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
        const snapshot = { entries, results, wheelName };
        setEntries(initialEntries);
        setResult(null);
        setResults([]);
        setRemovedHistory([]);
        setSatOutIds([]);
        setDrawWinners([]);
        setWheelName("");
        setIsSharedView(false);
        setSortDirection(null);
        if (inputMode === "text") setRawText(formatEntriesAsText(initialEntries));
        safeLocalStorageRemove(storageKey);
        setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        setToast({
          message: ui.resetSuccessToast,
          type: "info",
          action: {
            label: ui.undoRemoved,
            onClick: () => {
              setEntries(snapshot.entries);
              setResults(snapshot.results);
              setWheelName(snapshot.wheelName);
              if (inputMode === "text") setRawText(formatEntriesAsText(snapshot.entries));
            },
          },
        });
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

  const draftPalette = useMemo(
    () => WHEEL_COLOR_PALETTES.find((p) => p.id === draftPaletteId) || WHEEL_COLOR_PALETTES[0],
    [draftPaletteId]
  );

  const isMultiWinnerDrawActive = drawRules.winnerCount > 1 && drawWinners.length > 0 && drawWinners.length < drawRules.winnerCount;

  const spinButtonLabel = isSpinning
    ? ui.spinningBtn
    : isMultiWinnerDrawActive
      ? `${ui.drawNextWinnerBtn} (${drawWinners.length + 1}/${drawRules.winnerCount})`
      : ui.spinBtn;

  return (
    <div className="w-full mx-auto" data-spinpick-wheel-workspace="true">
      <Confetti isActive={showConfetti && wheelPrefs.confettiEnabled} />

      {/* Top Workspace Header Bar: Title Slot on left + Mobile [Sound/FS] or Desktop [Save/Share] on right */}
      <div className="flex items-center justify-between gap-2.5 mb-2 sm:mb-4 lg:mb-5">
        <div className="min-w-0 flex-1">{titleSlot}</div>

        {/* Mobile Quick Stage Audio / Fullscreen Icons (aligned cleanly right beside H1) */}
        <div className="lg:hidden flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
            title={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
            className="min-w-[40px] min-h-[40px] rounded-xl inline-flex items-center justify-center text-[#10132E] hover:bg-white border border-transparent hover:border-[#E4E8F2] cursor-pointer transition-colors"
          >
            {isMuted ? <FiVolumeX className="w-5 h-5" /> : <FiVolume2 className="w-5 h-5 text-[#245BFF]" />}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
            title={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
            className="min-w-[40px] min-h-[40px] rounded-xl inline-flex items-center justify-center text-[#10132E] hover:bg-white border border-transparent hover:border-[#E4E8F2] cursor-pointer transition-colors"
          >
            {isFullscreen ? <FiMinimize2 className="w-5 h-5" /> : <FiMaximize2 className="w-5 h-5" />}
          </button>
        </div>

        {/* Desktop Header Actions: [ Save ] [ Share ] */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleQuickSaveOpen}
            disabled={entries.length === 0}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] font-semibold text-sm inline-flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50 transition-all"
          >
            <FiBookmark className="w-4 h-4 text-[#59627B]" />
            <span>{ui.saveWheel}</span>
          </button>
          <button
            type="button"
            onClick={shareWheel}
            disabled={entries.length === 0}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] font-semibold text-sm inline-flex items-center gap-2 shadow-2xs cursor-pointer disabled:opacity-50 transition-all"
          >
            <FiShare2 className="w-4 h-4 text-[#59627B]" />
            <span>{ui.shareTabLink}</span>
          </button>
        </div>
      </div>

      {/* Shared Wheel Recipient Banner */}
      {isSharedView && (
        <div
          role="region"
          aria-label={ui.sharedBannerTitle}
          className="mb-3.5 sm:mb-4 rounded-2xl border border-[#C7D2FE] bg-white p-3 sm:p-4 shadow-2xs"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-[#10132E] flex items-center gap-2">
                <FiShare2 className="w-4 h-4 text-[#245BFF] shrink-0" />
                <span className="truncate">
                  {wheelName ? `${ui.sharedBannerTitle}: ${wheelName}` : ui.sharedBannerTitle}
                </span>
              </p>
              <p className="hidden sm:block text-xs text-[#59627B] mt-0.5">{ui.sharedBannerHint}</p>
            </div>
            <div className="grid grid-cols-2 sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={makeIndependentCopy}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#245BFF] hover:brightness-95 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <FiCopy className="w-3.5 h-3.5 shrink-0" />
                <span>{ui.makeCopyBtn}</span>
              </button>
              <Link
                href={fullEditorHref}
                onClick={() => trackEvent("create_own_wheel", { tool_type: toolType, locale })}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>{ui.createOwnWheelBtn}</span>
                <FiArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Optional Preset Strip */}
      {presetModes && presetModes.length > 0 && (
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-start gap-1.5 sm:gap-2 mb-3.5 sm:mb-5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {presetModes.map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => applyPresetMode(mode)}
              disabled={isSpinning}
              className="min-h-[34px] sm:min-h-[38px] px-3 sm:px-3.5 py-1 text-xs sm:text-sm font-semibold rounded-full bg-white border border-[#E4E8F2] text-[#10132E] hover:border-[#245BFF] hover:text-[#245BFF] transition-all shadow-2xs cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {mode.label}
            </button>
          ))}
        </div>
      )}

      {/* Two-Column Workspace (Mobile: single card + Ad hidden | Desktop: Left Stage Card + Right Tabbed Inspector Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] xl:grid-cols-[1.16fr_1fr] gap-3 sm:gap-5 lg:gap-6 items-start">
        {/* LEFT CARD: Wheel Stage */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full rounded-2xl border transition-colors p-2.5 sm:p-5 lg:p-6 ${darkStage
              ? "bg-slate-900 border-slate-700 text-white shadow-lg"
              : "bg-white border-[#E4E8F2] text-[#10132E] shadow-[0_2px_14px_rgba(16,19,46,0.05)]"
              }`}
          >
            {/* Desktop Top-Right Utility Icons inside Wheel Card */}
            <div className="hidden lg:flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                {drawRules.winnerCount > 1 && satOutIds.length > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#245BFF]/10 text-[#245BFF] text-xs font-semibold">
                    <span>
                      {drawWinners.length}/{drawRules.winnerCount}
                    </span>
                    <button
                      type="button"
                      onClick={handleEndDraw}
                      className="hover:underline font-bold cursor-pointer"
                    >
                      {ui.reset}
                    </button>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
                  title={isMuted ? ui.soundOffLabel : ui.soundOnLabel}
                  className={`min-w-[40px] min-h-[40px] rounded-xl inline-flex items-center justify-center cursor-pointer transition-colors ${darkStage
                    ? "text-slate-200 hover:bg-slate-800"
                    : "text-[#10132E] hover:bg-[#F7F8FC]"
                    }`}
                >
                  {isMuted ? (
                    <FiVolumeX className="w-5 h-5" />
                  ) : (
                    <FiVolume2 className="w-5 h-5 text-[#245BFF]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
                  title={isFullscreen ? ui.exitFullscreen : ui.fullscreen}
                  className={`min-w-[40px] min-h-[40px] rounded-xl inline-flex items-center justify-center cursor-pointer transition-colors ${darkStage
                    ? "text-slate-200 hover:bg-slate-800"
                    : "text-[#10132E] hover:bg-[#F7F8FC]"
                    }`}
                >
                  {isFullscreen ? <FiMinimize2 className="w-5 h-5" /> : <FiMaximize2 className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Fullscreen / Regular Wheel Canvas Container */}
            <div
              ref={stageRef}
              className={`relative w-full flex flex-col items-center ${isFullscreen
                ? `fixed inset-0 z-[90] justify-center p-4 sm:p-8 overflow-y-auto ${darkStage ? "bg-slate-950 text-white" : "bg-white text-[#10132E]"
                }`
                : ""
                }`}
            >
              {activeWheelEntries.length > 0 ? (
                <Wheel
                  entries={activeWheelEntries}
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
                <div className="w-full max-w-[330px] sm:max-w-[390px] aspect-square mx-auto flex flex-col items-center justify-center border-2 border-dashed border-[#CBD5E1] rounded-full bg-[#F7F8FC] p-6 text-center">
                  <FiDisc className="text-4xl sm:text-5xl text-[#94A3B8] mb-2.5" />
                  <p className="text-[#10132E] text-sm font-bold">
                    {entries.length > 0 ? ui.itemsCount(0) : `${ui.entriesTab} (0)`}
                  </p>
                  <p className="text-[#59627B] text-xs mt-1 max-w-[220px]">{ui.emptyEntryToast}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    {entries.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          setSatOutIds([]);
                          setDrawWinners([]);
                          setLastSitOutName(null);
                        }}
                        className="min-h-[40px] px-4 py-2 rounded-xl sp-btn-primary text-white text-xs font-semibold cursor-pointer shadow-xs"
                      >
                        {ui.reset}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            setActiveTab("entries");
                            requestAnimationFrame(() => desktopEntryInputRef.current?.focus());
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl sp-btn-primary text-white text-xs font-semibold cursor-pointer shadow-xs"
                        >
                          {ui.addBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            playClick();
                            setShowBulkModal(true);
                          }}
                          className="min-h-[40px] px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#10132E] hover:bg-[#F7F8FC] text-xs font-semibold cursor-pointer"
                        >
                          {ui.bulkAdd}
                        </button>
                        {initialEntries.length > 0 && (
                          <button
                            type="button"
                            onClick={resetToDefault}
                            className="w-full min-h-[32px] text-xs font-semibold text-[#245BFF] hover:underline cursor-pointer"
                          >
                            {ui.reset}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}

              {isFullscreen && (
                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleSpin}
                    disabled={activeWheelEntries.length === 0 || isSpinning}
                    className="min-h-[48px] px-7 py-3 sp-btn-primary text-white text-base font-bold rounded-xl shadow-lg cursor-pointer disabled:opacity-50"
                  >
                    {spinButtonLabel}
                  </button>
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="min-h-[48px] px-5 py-3 bg-white border border-[#E4E8F2] text-[#10132E] font-semibold rounded-xl hover:bg-[#F7F8FC] cursor-pointer text-sm"
                  >
                    {ui.exitFullscreen}
                  </button>
                </div>
              )}
            </div>

            {/* Dual Quick Controls Directly Below Wheel: [ Customize ] | [ 1 winner ▾ ] */}
            <div
              className={`pt-1.5 mt-2 sm:pt-2.5 border-t grid grid-cols-2 divide-x ${darkStage ? "border-slate-700 divide-slate-700" : "border-[#E4E8F2] divide-[#E4E8F2]"
                }`}
            >
              <button
                type="button"
                onClick={openCustomizeSurface}
                className={`min-h-[34px] sm:min-h-[42px] px-2 flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${darkStage ? "text-slate-100 hover:text-blue-300" : "text-[#10132E] hover:text-[#245BFF]"
                  }`}
              >
                <IoColorPaletteOutline
                  className={`w-4 h-4 shrink-0 ${darkStage ? "text-blue-300" : "text-[#59627B]"}`}
                />
                <span className="truncate">{ui.customizeBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playClick();
                  setShowDrawSettingsModal(true);
                }}
                className={`min-h-[34px] sm:min-h-[42px] px-2 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors ${darkStage ? "text-slate-100 hover:text-blue-300" : "text-[#10132E] hover:text-[#245BFF]"
                  }`}
              >
                <IoTrophyOutline
                  className={`w-4 h-4 shrink-0 ${darkStage ? "text-amber-300" : "text-[#59627B]"}`}
                />
                <span className="truncate">{ui.winnerChipLabel(drawRules.winnerCount)}</span>
                <FiChevronDown className="w-3.5 h-3.5 opacity-70 shrink-0" />
              </button>
            </div>

            {/* Mobile Quick Utility Row: Results | Save List | Share Link */}
            <div
              className={`lg:hidden mt-1.5 pt-1 border-t grid grid-cols-3 divide-x text-center ${darkStage ? "border-slate-700 divide-slate-700" : "border-[#E4E8F2] divide-[#E4E8F2]"
                }`}
            >
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setMobileHistoryOpen(true);
                }}
                className={`min-h-[34px] px-1 inline-flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${darkStage ? "text-slate-200 hover:text-blue-300" : "text-[#10132E] hover:text-[#245BFF]"
                  }`}
              >
                <FiClock className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <span className="truncate">
                  {ui.historyBtn}
                  {results.length > 0 ? ` (${results.length})` : ""}
                </span>
              </button>
              <button
                type="button"
                onClick={handleQuickSaveOpen}
                className={`min-h-[34px] px-1 inline-flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${darkStage ? "text-slate-200 hover:text-blue-300" : "text-[#10132E] hover:text-[#245BFF]"
                  }`}
              >
                <FiBookmark className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <span className="truncate">{ui.saveWheel}</span>
              </button>
              <button
                type="button"
                onClick={shareWheel}
                className={`min-h-[34px] px-1 inline-flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${darkStage ? "text-slate-200 hover:text-blue-300" : "text-[#10132E] hover:text-[#245BFF]"
                  }`}
              >
                <FiShare2 className="w-3.5 h-3.5 opacity-80 shrink-0" />
                <span className="truncate">{ui.shareTabLink}</span>
              </button>
            </div>

            {/* Desktop Primary Spin CTA (Mobile spins via wheel hub above or bottom CTA below entries) */}
            <button
              type="button"
              onClick={handleSpin}
              disabled={activeWheelEntries.length === 0 || isSpinning}
              title={activeWheelEntries.length === 0 ? ui.emptyEntryToast : undefined}
              className="hidden lg:flex mt-3.5 w-full min-h-[52px] px-5 py-3 sp-btn-primary text-white font-bold text-lg rounded-xl shadow-md hover:shadow-lg disabled:opacity-45 disabled:cursor-not-allowed transition-all active:scale-[0.99] items-center justify-center gap-2.5 cursor-pointer"
            >
              {isSpinning ? (
                <>
                  <FiDisc className="text-xl animate-spin shrink-0" />
                  <span className="truncate">{ui.spinningBtn}</span>
                </>
              ) : (
                <>
                  <FiPlay className="w-4 h-4 fill-white shrink-0" />
                  <span className="truncate">{spinButtonLabel}</span>
                </>
              )}
            </button>
          </div>

          {/* Color Hex Quick-Copy Banner (for Color Wheel Spinner) */}
          {showColorHexCopy && winningColor && result && (
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-[#E4E8F2] shadow-2xs">
              <span
                className="w-6 h-6 rounded-md border border-[#E4E8F2]"
                style={{ backgroundColor: winningColor }}
              />
              <span className="text-sm font-semibold text-[#10132E]">{result}</span>
              <code className="text-xs font-mono bg-[#F7F8FC] px-2 py-0.5 rounded text-[#10132E]">
                {winningColor}
              </code>
              <button
                type="button"
                onClick={async () => {
                  await copyToClipboard(winningColor);
                  setToast({ message: `Copied ${winningColor}`, type: "success" });
                }}
                className="min-h-[36px] px-2 text-xs font-semibold text-[#245BFF] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <FiCopy className="text-xs" /> Copy HEX
              </button>
            </div>
          )}

          {/* Bounded Below-Wheel AdSense Slot (Desktop only — placement unchanged) */}
          {showAd && (
            <div className="hidden lg:block w-full max-w-2xl mt-5">
              <AdSenseDisplay slotId="6084518347" />
            </div>
          )}
        </div>

        {/* INSPECTOR CARD (Mobile: directly below wheel with inline list + bottom Spin CTA | Desktop: sticky right column) */}
        <div className="flex flex-col bg-white rounded-2xl border border-[#E4E8F2] shadow-[0_2px_14px_rgba(16,19,46,0.05)] overflow-hidden lg:sticky lg:top-20">
          {/* 3-Tab Underline Bar */}
          <div className="grid grid-cols-3 border-b border-[#E4E8F2]" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "entries"}
              onClick={() => {
                setActiveTab("entries");
                playClick();
              }}
              className={`min-h-[42px] lg:min-h-[50px] px-1.5 sm:px-2 py-2 lg:py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer relative transition-colors ${activeTab === "entries" ? "text-[#245BFF]" : "text-[#59627B] hover:text-[#10132E]"
                }`}
            >
              <span>{ui.entriesTab}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${activeTab === "entries"
                  ? "bg-[#245BFF]/10 text-[#245BFF]"
                  : "bg-[#F7F8FC] text-[#59627B]"
                  }`}
              >
                {entries.length}
              </span>
              {activeTab === "entries" && (
                <span className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#245BFF] rounded-full" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "history"}
              onClick={() => {
                setActiveTab("history");
                playClick();
              }}
              className={`min-h-[42px] lg:min-h-[50px] px-1.5 sm:px-2 py-2 lg:py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer relative transition-colors ${activeTab === "history" ? "text-[#245BFF]" : "text-[#59627B] hover:text-[#10132E]"
                }`}
            >
              <FiClock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{ui.historyBtn}</span>
              {results.length > 0 && (
                <span className="text-xs font-bold text-[#59627B]">({results.length})</span>
              )}
              {activeTab === "history" && (
                <span className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#245BFF] rounded-full" />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "customize"}
              onClick={() => {
                setActiveTab("customize");
                playClick();
              }}
              className={`min-h-[42px] lg:min-h-[50px] px-1.5 sm:px-2 py-2 lg:py-3 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer relative transition-colors ${activeTab === "customize" ? "text-[#245BFF]" : "text-[#59627B] hover:text-[#10132E]"
                }`}
            >
              <IoColorPaletteOutline className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{ui.customizeBtn}</span>
              {activeTab === "customize" && (
                <span className="absolute bottom-0 inset-x-3 h-[2.5px] bg-[#245BFF] rounded-full" />
              )}
            </button>
          </div>

          <div className="p-3 sm:p-5">
            {activeTab === "entries" && (
              <EditEntriesContent
                entries={entries}
                wheelName={wheelName}
                showWheelNameInput={showWheelNameInput}
                storageKey={storageKey}
                ui={ui}
                newEntry={newEntry}
                newEntryInputRef={desktopEntryInputRef}
                inputMode={inputMode}
                rawText={rawText}
                sortDirection={sortDirection}
                entryFilter={entryFilter}
                showAllEntries={showAllEntries}
                showClearAll={showClearAll}
                removedCount={removedHistory.length}
                satOutIds={satOutIds}
                onWheelNameChange={setWheelName}
                onNewEntryChange={setNewEntry}
                onAddEntry={addEntry}
                onNewEntryPaste={handleNewEntryPaste}
                onToggleInputMode={toggleInputMode}
                onRawTextChange={handleTextareaChange}
                onRawTextBlur={flushTextareaParse}
                onOpenBulkModal={() => {
                  setShowBulkModal(true);
                  playClick();
                }}
                onShuffle={shuffleEntries}
                onSort={sortEntries}
                onReset={resetToDefault}
                onClearAll={clearAll}
                onEntryFilterChange={setEntryFilter}
                onShowAllEntries={() => setShowAllEntries(true)}
                onUpdateLabel={updateEntryLabel}
                onUpdateColor={updateEntryColor}
                onUpdateWeight={updateEntryWeight}
                onRemoveEntry={removeEntry}
                onUndoLastRemoved={undoLastRemoved}
                onRestoreAllRemoved={restoreAllRemoved}
              />
            )}

            {activeTab === "history" && (
              <HistoryPanelContent
                result={result}
                results={results}
                ui={ui}
                onCopyHistory={copyResultsHistory}
                onClearHistory={clearResultsHistory}
              />
            )}

            {activeTab === "customize" && (
              <CustomizeControls
                ui={ui}
                paletteId={wheelPrefs.paletteId || "classic"}
                spinSpeed={wheelPrefs.spinSpeed}
                confettiEnabled={wheelPrefs.confettiEnabled}
                soundEnabled={!isMuted}
                darkStage={darkStage}
                onSelectPalette={applyColorPalette}
                onChangeSpinSpeed={(speed) => updateWheelPref("spinSpeed", speed)}
                onToggleSound={toggleMute}
                onToggleConfetti={() =>
                  updateWheelPref("confettiEnabled", !wheelPrefs.confettiEnabled)
                }
                onToggleDarkStage={() => {
                  playClick();
                  setDarkStage((v) => !v);
                }}
                onApply={() => {
                  playClick();
                  setToast({ message: ui.customizationAppliedToast, type: "success" });
                  setActiveTab("entries");
                }}
              />
            )}

            {showFullEditorLink && (
              <div className="mt-5 pt-4 border-t border-[#E4E8F2]">
                <Link
                  href={fullEditorHref}
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-[#F7F8FC] border border-[#E4E8F2] hover:border-[#245BFF]/40 hover:text-[#245BFF] text-sm font-semibold text-[#10132E] inline-flex items-center justify-center gap-2 transition-all group"
                >
                  <IoRocketOutline className="text-base text-[#245BFF]" />
                  <span>{ui.openFullEditor}</span>
                  <FiArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            )}

            {/* Mobile Bottom Primary Spin CTA (after editing entries, thumb lands directly on Spin) */}
            <div className="lg:hidden mt-4 pt-4 border-t border-[#E4E8F2]">
              <button
                type="button"
                onClick={() => {
                  stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                  handleSpin();
                }}
                disabled={activeWheelEntries.length === 0 || isSpinning}
                title={activeWheelEntries.length === 0 ? ui.emptyEntryToast : undefined}
                className="w-full min-h-[42px] lg:min-h-[50px] px-5 py-3 sp-btn-primary text-white font-bold text-base rounded-xl shadow-md hover:shadow-lg disabled:opacity-45 disabled:cursor-not-allowed transition-all active:scale-[0.99] flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {isSpinning ? (
                  <>
                    <FiDisc className="text-xl animate-spin shrink-0" />
                    <span className="truncate">{ui.spinningBtn}</span>
                  </>
                ) : (
                  <>
                    <FiPlay className="w-4 h-4 fill-white shrink-0" />
                    <span className="truncate">{spinButtonLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE SHEET: Customize Wheel */}
      {mobileCustomizeOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75] lg:hidden"
            onClick={() => setMobileCustomizeOpen(false)}
          />
          <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none lg:hidden">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ui.customizeWheelTitle}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-[420px] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] max-h-[92vh] overflow-y-auto pointer-events-auto"
            >
              <div className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-[#E4E8F2] flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-base sm:text-lg font-bold text-[#10132E]">
                  {ui.customizeWheelTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setMobileCustomizeOpen(false)}
                  aria-label={ui.closeLabel}
                  className="min-w-[36px] min-h-[36px] -mr-1 inline-flex items-center justify-center rounded-xl text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>

              <div className="p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:p-5 space-y-4">
                {/* Live Mini Preview Wheel */}
                <div
                  className={`py-2.5 rounded-2xl border flex items-center justify-center transition-colors ${draftDarkStage
                    ? "bg-slate-900 border-slate-700"
                    : "bg-[#F7F8FC] border-[#E4E8F2]"
                    }`}
                >
                  <WheelThumbnailSvg colors={draftPalette.colors.slice(0, 5)} size={104} />
                </div>

                <CustomizeControls
                  ui={ui}
                  paletteId={draftPaletteId}
                  spinSpeed={draftSpeed}
                  confettiEnabled={draftConfetti}
                  soundEnabled={draftSoundEnabled}
                  darkStage={draftDarkStage}
                  onSelectPalette={setDraftPaletteId}
                  onChangeSpinSpeed={setDraftSpeed}
                  onToggleSound={() => setDraftSoundEnabled((v) => !v)}
                  onToggleConfetti={() => setDraftConfetti((v) => !v)}
                  onToggleDarkStage={() => setDraftDarkStage((v) => !v)}
                  onApply={commitMobileCustomize}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* MOBILE SHEET: Spin Results */}
      {mobileHistoryOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75] lg:hidden"
            onClick={() => setMobileHistoryOpen(false)}
          />
          <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none lg:hidden">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ui.spinHistory}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-[440px] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] max-h-[88vh] flex flex-col pointer-events-auto"
            >
              <div className="h-14 px-5 border-b border-[#E4E8F2] flex items-center justify-between shrink-0">
                <h2 className="text-base font-bold text-[#10132E]">{ui.spinHistory}</h2>
                <button
                  type="button"
                  onClick={() => setMobileHistoryOpen(false)}
                  aria-label={ui.closeLabel}
                  className="lg:min-w-[44px] lg:min-h-[44px] min-w-[38px] min-h-[38px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>
              <div className="p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-5 overflow-y-auto flex-1 custom-scrollbar">
                <HistoryPanelContent
                  result={result}
                  results={results}
                  ui={ui}
                  onCopyHistory={copyResultsHistory}
                  onClearHistory={clearResultsHistory}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* MODAL: Quick Save Wheel Name (works cleanly on BOTH Mobile & Desktop) */}
      {savePromptOpen && (
        <>
          <div
            className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75]"
            onClick={() => setSavePromptOpen(false)}
          />
          <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={ui.saveWheel}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full sm:max-w-[400px] rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-5 pointer-events-auto space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#10132E]">{ui.saveWheel}</h3>
                <button
                  type="button"
                  onClick={() => setSavePromptOpen(false)}
                  aria-label={ui.closeLabel}
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl text-[#59627B] hover:text-[#10132E] cursor-pointer"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>
              <div>
                <label
                  htmlFor={`${storageKey}-quickSave`}
                  className="block text-xs font-semibold text-[#59627B] mb-1.5"
                >
                  {ui.wheelNameLabel}
                </label>
                <input
                  id={`${storageKey}-quickSave`}
                  type="text"
                  value={quickSaveName}
                  onChange={(e) => setQuickSaveName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleConfirmQuickSave()}
                  placeholder={ui.wheelNamePlaceholder}
                  className="w-full min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-white border border-[#E4E8F2] focus:border-[#245BFF] rounded-xl text-[#10132E]"
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSavePromptOpen(false)}
                  className="flex-1 min-h-[44px] px-4 py-2 bg-[#F7F8FC] border border-[#E4E8F2] text-[#10132E] text-sm font-semibold rounded-xl cursor-pointer"
                >
                  {ui.cancelBtn}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmQuickSave}
                  className="flex-1 min-h-[44px] px-4 py-2 sp-btn-primary text-white text-sm font-bold rounded-xl cursor-pointer shadow-sm"
                >
                  {ui.saveWheel}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Draw Settings Modal */}
      <DrawSettingsModal
        isOpen={showDrawSettingsModal}
        onClose={() => setShowDrawSettingsModal(false)}
        totalEntries={entries.length}
        initialSettings={drawRules}
        onApply={(nextRules) => {
          setDrawRules(nextRules);
          setSatOutIds([]);
          setDrawWinners([]);
          setLastSitOutName(null);
          if (nextRules.winnerCount === 1) {
            updateWheelPref("autoRemoveWinner", nextRules.noRepeats);
          }
          trackEvent("customization_applied", {
            tool_type: toolType,
            locale,
            action: `draw_winners_${nextRules.winnerCount}`,
          });
        }}
        ui={ui}
      />

      {result && (
        <ResultModal
          result={result}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          onContinue={handleContinue}
          onRemove={drawRules.winnerCount === 1 ? handleRemoveAndContinue : undefined}
          onEndDraw={drawRules.winnerCount > 1 ? handleEndDraw : undefined}
          onSaveWheel={handleQuickSaveOpen}
          onMakeCopy={makeIndependentCopy}
          isSharedView={isSharedView}
          winningColor={showColorHexCopy ? winningColor : null}
          shareWheelUrl={generateShareUrl(entries, wheelName || undefined, [], shareTargetPath)}
          locale={locale}
          toolType={toolType}
          winnerStep={drawRules.winnerCount > 1 ? Math.max(1, drawWinners.length) : 1}
          totalWinners={drawRules.winnerCount}
          drawSitOutName={lastSitOutName}
          isDrawComplete={drawRules.winnerCount > 1 && drawWinners.length >= drawRules.winnerCount}
          drawWinnersList={drawWinners}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          action={toast.action}
          onClose={() => setToast(null)}
        />
      )}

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
        shareUrlWithResults={shareUrlWithResults}
        embedUrl={embedUrl}
        obsUrl={obsUrl}
        wheelName={wheelName || undefined}
        entryCount={entries.length}
        previewColors={entries.slice(0, 5).map((e) => e.color)}
        locale={locale}
        isSharedView={isSharedView}
        toolType={toolType}
      />
    </div>
  );
}
