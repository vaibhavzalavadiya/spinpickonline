import {
  WheelEntry,
  WheelState,
  SavedWheel,
  WheelCustomizationPrefs,
  RecentWheelEntry,
} from "./types";
import { SITE_CONFIG } from "./constants";
import { bytesToBase64Url, base64UrlToBytes } from "./share-helpers";

export const DEFAULT_WHEEL_PREFS: WheelCustomizationPrefs = {
  spinSpeed: "normal",
  confettiEnabled: true,
  autoRemoveWinner: false,
  paletteId: "classic",
};

export interface WheelColorPalette {
  id: string;
  label: string;
  colors: string[];
}

export const WHEEL_COLOR_PALETTES: WheelColorPalette[] = [
  {
    id: "classic",
    label: "Classic",
    colors: ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"],
  },
  {
    id: "pastel",
    label: "Soft Pastel",
    colors: ["#93c5fd", "#fda4af", "#86efac", "#fde047", "#d8b4fe", "#fdba74", "#a5f3fc", "#f9a8d4"],
  },
  {
    id: "neon",
    label: "Vibrant Neon",
    colors: ["#00d2ff", "#ff2a85", "#84cc16", "#facc15", "#7c3aed", "#ff6d00", "#14b8a6", "#e11d48"],
  },
  {
    id: "ocean",
    label: "Ocean Blues",
    colors: ["#0284c7", "#0d9488", "#2563eb", "#06b6d4", "#4f46e5", "#0891b2", "#3b82f6", "#10b981"],
  },
  {
    id: "sunset",
    label: "Warm Sunset",
    colors: ["#dc2626", "#ea580c", "#d97706", "#ca8a04", "#db2777", "#9333ea", "#e11d48", "#f59e0b"],
  },
];

export function safeLocalStorageGet(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeLocalStorageSet(key: string, value: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeLocalStorageRemove(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore private browsing / quota exceptions
  }
}

// Generate cryptographically secure random number in [0, 1)
export function getSecureRandom(): number {
  const cryptoApi = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    const array = new Uint32Array(1);
    cryptoApi.getRandomValues(array);
    return array[0] / 4294967296;
  }
  return Math.random();
}

// Generate an unbiased cryptographically secure integer in [0, max)
export function getSecureRandomInt(max: number): number {
  if (max <= 1) return 0;
  const cryptoApi = typeof globalThis !== "undefined" ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    const range = 4294967296;
    const limit = range - (range % max);
    const array = new Uint32Array(1);
    let value = 0;
    do {
      cryptoApi.getRandomValues(array);
      value = array[0];
    } while (value >= limit);
    return value % max;
  }
  return Math.floor(Math.random() * max);
}

// Unbiased Fisher-Yates shuffle backed by Web Crypto API
export function shuffleArraySecure<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Clamp entry weight to a finite integer >= 1
export function getEntryWeight(entry: Pick<WheelEntry, "weight">): number {
  if (typeof entry.weight !== "number" || !Number.isFinite(entry.weight) || entry.weight < 1) {
    return 1;
  }
  return Math.min(100, Math.round(entry.weight));
}

// Pick winning entry index respecting segment weights via CSPRNG
export function pickWeightedEntryIndex(entries: WheelEntry[]): number {
  if (entries.length === 0) return 0;
  const totalWeight = entries.reduce((sum, entry) => sum + getEntryWeight(entry), 0);
  const target = getSecureRandom() * totalWeight;
  let cumulative = 0;
  for (let i = 0; i < entries.length; i++) {
    cumulative += getEntryWeight(entries[i]);
    if (target < cumulative) {
      return i;
    }
  }
  return entries.length - 1;
}

// Generate random result from entries
export function spinWheel(entries: WheelEntry[]): string {
  if (entries.length === 0) return "";
  return entries[pickWeightedEntryIndex(entries)].label;
}

// Generate default colors for entries
export function generateDefaultColors(count: number): string[] {
  const colors = [
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8",
    "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B739", "#52BE80",
    "#EC7063", "#5DADE2", "#58D68D", "#F4D03F", "#AF7AC5",
  ];

  const result: string[] = [];
  for (let i = 0; i < count; i++) {
    result.push(colors[i % colors.length]);
  }
  return result;
}

// Save wheel state to localStorage with optional key
export function saveWheelToStorage(state: WheelState, storageKey: string = "wheelState"): void {
  if (typeof window === "undefined") return;
  try {
    safeLocalStorageSet(storageKey, JSON.stringify(state));
  } catch {
    // ignore serialization errors
  }
}

function isValidHexOrCssColor(val: unknown): val is string {
  return typeof val === "string" && /^#[0-9a-fA-F]{3,8}$/.test(val.trim());
}

export function sanitizeWheelEntries(raw: unknown): WheelEntry[] {
  if (!Array.isArray(raw)) return [];
  const palette = generateDefaultColors(Math.min(Math.max(raw.length, 1), 15));
  const clean: WheelEntry[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as Record<string, unknown> | null;
    if (!item || typeof item !== "object") continue;
    const rawLabel = typeof item.label === "string" ? item.label : typeof item.l === "string" ? item.l : "";
    const label = rawLabel.trim().slice(0, 200);
    if (!label) continue;
    const rawColor = typeof item.color === "string" ? item.color : typeof item.c === "string" ? `#${String(item.c).replace(/^#/, "")}` : "";
    const color = isValidHexOrCssColor(rawColor) ? rawColor.trim() : palette[i % palette.length];
    const rawWeight = typeof item.weight === "number" ? item.weight : undefined;
    const weight = rawWeight && Number.isFinite(rawWeight) && rawWeight > 1 ? Math.min(100, Math.round(rawWeight)) : undefined;
    const id = typeof item.id === "string" && item.id.trim() ? item.id : `entry-${i}-${Date.now()}`;
    clean.push({
      id,
      label,
      color,
      ...(weight ? { weight } : {}),
    });
  }
  return clean;
}

// Load wheel state from localStorage with optional key (recovers safely from corrupted storage)
export function loadWheelFromStorage(storageKey: string = "wheelState"): WheelState | null {
  const stored = safeLocalStorageGet(storageKey);
  if (!stored) return null;
  try {
    const parsed = JSON.parse(stored) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return null;
    const entries = sanitizeWheelEntries(parsed.entries);
    if (entries.length === 0) return null;
    const results = Array.isArray(parsed.results)
      ? parsed.results.filter((r): r is string => typeof r === "string")
      : undefined;
    return {
      entries,
      result: typeof parsed.result === "string" ? parsed.result : null,
      results,
      isSpinning: false,
      wheelName: typeof parsed.wheelName === "string" ? parsed.wheelName.slice(0, 120) : undefined,
      description: typeof parsed.description === "string" ? parsed.description.slice(0, 500) : undefined,
    };
  } catch {
    return null;
  }
}

// Generate unique ID for wheel entries
export function generateEntryId(): string {
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

// ── Saved Wheels (multi-wheel localStorage) ──

const SAVED_WHEELS_KEY = "savedWheels";
const MAX_SAVED_WHEELS = 15;
const RECENT_WHEELS_KEY = "spinpick_recent_wheels_v1";
const MAX_RECENT_WHEELS = 6;
const WHEEL_PREFS_KEY = "spinpick_wheel_prefs_v1";

/** Get all saved wheels from localStorage with validation recovery */
export function getSavedWheels(): SavedWheel[] {
  const stored = safeLocalStorageGet(SAVED_WHEELS_KEY);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    const valid: SavedWheel[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const w = item as Record<string, unknown>;
      const entries = sanitizeWheelEntries(w.entries);
      if (typeof w.id !== "string" || entries.length === 0) continue;
      valid.push({
        id: w.id,
        name: typeof w.name === "string" && w.name.trim() ? w.name.trim().slice(0, 80) : "Saved Wheel",
        entries,
        results: Array.isArray(w.results) ? w.results.filter((r): r is string => typeof r === "string") : [],
        createdAt: typeof w.createdAt === "string" ? w.createdAt : new Date().toISOString(),
        updatedAt: typeof w.updatedAt === "string" ? w.updatedAt : new Date().toISOString(),
      });
    }
    return valid;
  } catch {
    return [];
  }
}

/** Save or update a wheel. Returns false if at max capacity (for new wheels). */
export function saveWheelById(wheel: SavedWheel): boolean {
  if (typeof window === "undefined") return false;
  try {
    const wheels = getSavedWheels();
    const existingIndex = wheels.findIndex((w) => w.id === wheel.id);

    if (existingIndex >= 0) {
      wheels[existingIndex] = { ...wheel, updatedAt: new Date().toISOString() };
    } else {
      if (wheels.length >= MAX_SAVED_WHEELS) return false;
      wheels.unshift({ ...wheel, updatedAt: new Date().toISOString() });
    }

    return safeLocalStorageSet(SAVED_WHEELS_KEY, JSON.stringify(wheels));
  } catch {
    return false;
  }
}

/** Duplicate a saved wheel independently */
export function duplicateSavedWheel(id: string, copyPrefix: string = "Copy of"): SavedWheel | null {
  const source = getSavedWheelById(id);
  if (!source) return null;
  const copyName = `${copyPrefix} ${source.name}`.slice(0, 60);
  const cloned: SavedWheel = {
    id: generateWheelId(),
    name: copyName,
    entries: source.entries.map((e) => ({ ...e, id: generateEntryId() })),
    results: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return saveWheelById(cloned) ? cloned : null;
}

/** Rename a saved wheel */
export function renameSavedWheel(id: string, newName: string): boolean {
  const trimmed = newName.trim().slice(0, 80);
  if (!trimmed) return false;
  const wheel = getSavedWheelById(id);
  if (!wheel) return false;
  return saveWheelById({ ...wheel, name: trimmed });
}

/** Delete a saved wheel by ID and return the deleted item (enables Undo!) */
export function deleteSavedWheel(id: string): SavedWheel | null {
  if (typeof window === "undefined") return null;
  const all = getSavedWheels();
  const target = all.find((w) => w.id === id) || null;
  const remaining = all.filter((w) => w.id !== id);
  safeLocalStorageSet(SAVED_WHEELS_KEY, JSON.stringify(remaining));
  return target;
}

/** Restore a previously deleted saved wheel (Undo support) */
export function restoreSavedWheel(wheel: SavedWheel): boolean {
  return saveWheelById(wheel);
}

/** Clear all saved wheels */
export function clearSavedWheels(): void {
  safeLocalStorageRemove(SAVED_WHEELS_KEY);
}

/** Get a single saved wheel by ID */
export function getSavedWheelById(id: string): SavedWheel | null {
  return getSavedWheels().find((w) => w.id === id) || null;
}

// ── Recent Wheels (Continue Last Wheel support) ──

export function getRecentWheels(): RecentWheelEntry[] {
  const stored = safeLocalStorageGet(RECENT_WHEELS_KEY);
  if (!stored) return [];
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is RecentWheelEntry =>
        Boolean(item) &&
        typeof item.storageKey === "string" &&
        typeof item.path === "string" &&
        typeof item.name === "string" &&
        typeof item.entryCount === "number"
    );
  } catch {
    return [];
  }
}

export function recordRecentWheel(item: RecentWheelEntry): void {
  if (typeof window === "undefined" || !item.storageKey || !item.path) return;
  const existing = getRecentWheels().filter((r) => r.storageKey !== item.storageKey);
  const next = [item, ...existing].slice(0, MAX_RECENT_WHEELS);
  safeLocalStorageSet(RECENT_WHEELS_KEY, JSON.stringify(next));
}

export function clearRecentWheels(): void {
  safeLocalStorageRemove(RECENT_WHEELS_KEY);
}

// ── Wheel Customization Preferences ──

export function getWheelPrefs(): WheelCustomizationPrefs {
  const stored = safeLocalStorageGet(WHEEL_PREFS_KEY);
  if (!stored) return { ...DEFAULT_WHEEL_PREFS };
  try {
    const parsed = JSON.parse(stored) as Partial<WheelCustomizationPrefs>;
    const speed =
      parsed.spinSpeed === "fast" || parsed.spinSpeed === "dramatic" || parsed.spinSpeed === "normal"
        ? parsed.spinSpeed
        : DEFAULT_WHEEL_PREFS.spinSpeed;
    return {
      spinSpeed: speed,
      confettiEnabled:
        typeof parsed.confettiEnabled === "boolean"
          ? parsed.confettiEnabled
          : DEFAULT_WHEEL_PREFS.confettiEnabled,
      autoRemoveWinner:
        typeof parsed.autoRemoveWinner === "boolean"
          ? parsed.autoRemoveWinner
          : DEFAULT_WHEEL_PREFS.autoRemoveWinner,
      paletteId: typeof parsed.paletteId === "string" ? parsed.paletteId : DEFAULT_WHEEL_PREFS.paletteId,
    };
  } catch {
    return { ...DEFAULT_WHEEL_PREFS };
  }
}

export function saveWheelPrefs(prefs: WheelCustomizationPrefs): void {
  safeLocalStorageSet(WHEEL_PREFS_KEY, JSON.stringify(prefs));
}

/** Generate a unique wheel ID */
export function generateWheelId(): string {
  return `wheel-${Date.now()}-${getSecureRandomInt(1000000).toString(36)}`;
}

// Validate wheel entries (duplicates permitted so weighted odds & repeated names work cleanly)
export function validateEntries(entries: WheelEntry[]): boolean {
  if (entries.length === 0) return false;
  return entries.every((e) => e.label.trim().length > 0);
}

// Calculate wheel segment angles
export function calculateSegmentAngles(count: number): number[] {
  const anglePerSegment = 360 / count;
  const angles: number[] = [];

  for (let i = 0; i < count; i++) {
    angles.push(i * anglePerSegment);
  }

  return angles;
}

// Format wheel result for display
export function formatResult(result: string): string {
  return result.trim();
}

// ============================================
// SHARE LINK UTILITIES (v1/v2/JSON-v3 legacy + w3_ compact binary)
// ============================================

export const W3_SHARE_PREFIX = "w3_";
export const MAX_SHARE_TOKEN_LENGTH = 16000;

const W3_FLAG_HAS_NAME = 1 << 0;
const W3_FLAG_CUSTOM_COLORS = 1 << 1;
const W3_FLAG_EXTENDED_COLORS = 1 << 2;
const W3_FLAG_HAS_RESULTS = 1 << 3;
const W3_FLAG_HAS_WEIGHTS = 1 << 4;
const W3_SUPPORTED_FLAGS_MASK =
  W3_FLAG_HAS_NAME |
  W3_FLAG_CUSTOM_COLORS |
  W3_FLAG_EXTENDED_COLORS |
  W3_FLAG_HAS_RESULTS |
  W3_FLAG_HAS_WEIGHTS;

const W3_COLOR_MODE_RGB = 0;
const W3_COLOR_MODE_RGBA = 1;
const W3_COLOR_MODE_LITERAL = 2;

const MAX_W3_ENTRIES = 5000;
const MAX_W3_RESULTS = 5000;
const MAX_W3_NAME_BYTES = 1024;
const MAX_W3_LABEL_BYTES = 4096;
const MAX_W3_RESULT_BYTES = 8192;
const MAX_W3_LITERAL_COLOR_BYTES = 32;

const utf8Encoder = new TextEncoder();
const utf8FatalDecoder = new TextDecoder("utf-8", { fatal: true });

/**
 * Immutable, version-locked palettes keyed by permanent numeric IDs.
 * Never reorder, mutate, or repurpose existing IDs so older shared links
 * always keep their original slice colors even if UI palettes evolve.
 */
export const W3_PERMANENT_PALETTES: Readonly<Record<number, readonly string[]>> = Object.freeze({
  1: Object.freeze([
    "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#98D8C8",
    "#F7DC6F", "#BB8FCE", "#85C1E2", "#F8B739", "#52BE80",
    "#EC7063", "#5DADE2", "#58D68D", "#F4D03F", "#AF7AC5",
  ]),
  2: Object.freeze([
    "#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316",
  ]),
  3: Object.freeze([
    "#93c5fd", "#fda4af", "#86efac", "#fde047", "#d8b4fe", "#fdba74", "#a5f3fc", "#f9a8d4",
  ]),
  4: Object.freeze([
    "#00d2ff", "#ff2a85", "#84cc16", "#facc15", "#7c3aed", "#ff6d00", "#14b8a6", "#e11d48",
  ]),
  5: Object.freeze([
    "#0284c7", "#0d9488", "#2563eb", "#06b6d4", "#4f46e5", "#0891b2", "#3b82f6", "#10b981",
  ]),
  6: Object.freeze([
    "#dc2626", "#ea580c", "#d97706", "#ca8a04", "#db2777", "#9333ea", "#e11d48", "#f59e0b",
  ]),
  7: Object.freeze([
    "#3b82f6", "#ef4444", "#22c55e", "#f59e0b", "#8b5cf6",
  ]),
});

const W3_PALETTE_IDS = Object.keys(W3_PERMANENT_PALETTES).map(Number);

interface ShareableWheelData {
  entries: { l: string; c: string }[]; // l=label, c=color (shortened for URL)
  name?: string;
  results?: string[]; // All spin results to share with other users
}

function toUrlSafeBase64(input: string): string {
  return btoa(encodeURIComponent(input))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeBase64Flexible(encodedData: string): string {
  let normalized = encodedData.trim();
  // Restore space-mangled "+" if legacy URL wasn't percent-encoded
  if (!normalized.includes("-") && !normalized.includes("_")) {
    normalized = normalized.replace(/ /g, "+");
  } else {
    normalized = normalized.replace(/-/g, "+").replace(/_/g, "/");
  }
  while (normalized.length % 4 !== 0) {
    normalized += "=";
  }
  const binary = atob(normalized);
  try {
    return decodeURIComponent(binary);
  } catch {
    // Support raw UTF-8 JSON Base64 tokens without percent-escaping
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return utf8FatalDecoder.decode(bytes);
  }
}

function writeVarint(out: number[], value: number): void {
  let v = value >>> 0;
  while (v >= 0x80) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
}

function readVarint(bytes: Uint8Array, state: { cursor: number }): number | null {
  let result = 0;
  let shift = 0;
  while (true) {
    if (state.cursor >= bytes.length || shift > 21) return null;
    const b = bytes[state.cursor++];
    // Reject non-canonical overlong varints
    if (shift > 0 && b === 0) return null;
    result |= (b & 0x7f) << shift;
    if ((b & 0x80) === 0) {
      return result >>> 0;
    }
    shift += 7;
  }
}

function byteToHex(b: number): string {
  return b.toString(16).padStart(2, "0");
}

function normalizeShareColor(rawColor: string, fallback: string): string {
  const trimmed = typeof rawColor === "string" ? rawColor.trim() : "";
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function findMatchingPermanentPaletteId(colors: string[]): number | null {
  for (const id of W3_PALETTE_IDS) {
    const palette = W3_PERMANENT_PALETTES[id];
    if (colors.length === 0) continue;
    let matches = true;
    for (let i = 0; i < colors.length; i++) {
      const target = palette[i % palette.length];
      if (colors[i].toLowerCase() !== target.toLowerCase()) {
        matches = false;
        break;
      }
    }
    if (matches) return id;
  }
  return null;
}

function isStandardLower6Hex(color: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(color);
}

function is8HexColor(color: string): boolean {
  return /^#[0-9a-fA-F]{8}$/.test(color);
}

function pushColorBytes(out: number[], color: string, extendedMode: boolean): void {
  if (!extendedMode) {
    const hex = color.slice(1);
    out.push(
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16)
    );
    return;
  }

  if (isStandardLower6Hex(color)) {
    out.push(W3_COLOR_MODE_RGB);
    const hex = color.slice(1);
    out.push(
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16)
    );
  } else if (is8HexColor(color)) {
    out.push(W3_COLOR_MODE_RGBA);
    const hex = color.slice(1);
    out.push(
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
      parseInt(hex.slice(6, 8), 16)
    );
  } else {
    const colorBytes = utf8Encoder.encode(color);
    out.push(W3_COLOR_MODE_LITERAL);
    writeVarint(out, colorBytes.length);
    for (let i = 0; i < colorBytes.length; i++) {
      out.push(colorBytes[i]);
    }
  }
}

/**
 * Legacy v2 JSON+URL-safe Base64 encoder kept strictly for benchmark/regression tests.
 */
export function encodeLegacyV2ForBenchmark(entries: WheelEntry[], wheelName?: string, results?: string[]): string {
  const compactEntries: string[] = [];
  const weights: number[] = [];
  let hasCustomWeights = false;

  entries.forEach((e) => {
    compactEntries.push(e.label);
    compactEntries.push(e.color.replace("#", ""));
    const w = getEntryWeight(e);
    weights.push(w);
    if (w !== 1) hasCustomWeights = true;
  });

  const data: unknown[] = [
    "v2",
    wheelName || "",
    compactEntries,
    results || [],
  ];
  if (hasCustomWeights) {
    data.push(weights);
  }

  return toUrlSafeBase64(JSON.stringify(data));
}

// Encode wheel data using compact w3_ binary framing (lossless & 100% client-side)
export function encodeWheelForShare(entries: WheelEntry[], wheelName?: string, results?: string[]): string {
  if (!Array.isArray(entries) || entries.length === 0 || entries.length > MAX_W3_ENTRIES) {
    return "";
  }

  try {
    const defaultPalette = generateDefaultColors(entries.length);
    const normalizedEntries: { label: string; color: string; weight: number }[] = [];
    for (let i = 0; i < entries.length; i++) {
      const raw = entries[i];
      const label = typeof raw?.label === "string" ? raw.label.trim() : "";
      if (!label) continue;
      const color = normalizeShareColor(raw.color, defaultPalette[i % defaultPalette.length]);
      const weight = getEntryWeight(raw);
      normalizedEntries.push({ label, color, weight });
    }

    if (normalizedEntries.length === 0) return "";

    const colors = normalizedEntries.map((e) => e.color);
    const matchedPaletteId = findMatchingPermanentPaletteId(colors);
    const hasCustomColors = matchedPaletteId === null;
    const hasExtendedColors =
      hasCustomColors && colors.some((c) => !isStandardLower6Hex(c));

    const cleanName = typeof wheelName === "string" ? wheelName.trim() : "";
    const hasName = cleanName.length > 0;

    const cleanResults = Array.isArray(results)
      ? results.filter((r): r is string => typeof r === "string")
      : [];
    const hasResults = cleanResults.length > 0 && cleanResults.length <= MAX_W3_RESULTS;
    if (Array.isArray(results) && results.length > MAX_W3_RESULTS) {
      return "";
    }

    const hasWeights = normalizedEntries.some((e) => e.weight !== 1);

    let flags = 0;
    if (hasName) flags |= W3_FLAG_HAS_NAME;
    if (hasCustomColors) flags |= W3_FLAG_CUSTOM_COLORS;
    if (hasExtendedColors) flags |= W3_FLAG_EXTENDED_COLORS;
    if (hasResults) flags |= W3_FLAG_HAS_RESULTS;
    if (hasWeights) flags |= W3_FLAG_HAS_WEIGHTS;

    const out: number[] = [flags];

    if (!hasCustomColors && matchedPaletteId !== null) {
      out.push(matchedPaletteId);
    }

    if (hasName) {
      const nameBytes = utf8Encoder.encode(cleanName);
      if (nameBytes.length > MAX_W3_NAME_BYTES) return "";
      writeVarint(out, nameBytes.length);
      for (let i = 0; i < nameBytes.length; i++) {
        out.push(nameBytes[i]);
      }
    }

    writeVarint(out, normalizedEntries.length);

    // Map exact label strings to first entry index for compact winner history references
    const labelToIndex = new Map<string, number>();
    for (let i = 0; i < normalizedEntries.length; i++) {
      const entry = normalizedEntries[i];
      if (!labelToIndex.has(entry.label)) {
        labelToIndex.set(entry.label, i);
      }
      const labelBytes = utf8Encoder.encode(entry.label);
      if (labelBytes.length === 0 || labelBytes.length > MAX_W3_LABEL_BYTES) return "";
      writeVarint(out, labelBytes.length);
      for (let j = 0; j < labelBytes.length; j++) {
        out.push(labelBytes[j]);
      }

      if (hasCustomColors) {
        if (hasExtendedColors && !isStandardLower6Hex(entry.color) && !is8HexColor(entry.color)) {
          if (utf8Encoder.encode(entry.color).length > MAX_W3_LITERAL_COLOR_BYTES) return "";
        }
        pushColorBytes(out, entry.color, hasExtendedColors);
      }

      if (hasWeights) {
        out.push(entry.weight);
      }
    }

    if (hasResults) {
      writeVarint(out, cleanResults.length);
      for (let i = 0; i < cleanResults.length; i++) {
        const resLabel = cleanResults[i];
        const matchedIdx = labelToIndex.get(resLabel);
        if (matchedIdx !== undefined) {
          writeVarint(out, (matchedIdx << 1) | 0);
        } else {
          const resBytes = utf8Encoder.encode(resLabel);
          if (resBytes.length > MAX_W3_RESULT_BYTES) return "";
          writeVarint(out, (resBytes.length << 1) | 1);
          for (let j = 0; j < resBytes.length; j++) {
            out.push(resBytes[j]);
          }
        }
      }
    }

    const token = `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array(out))}`;
    // Enforce decoder token limit strictly — never generate truncated/unusable URLs
    if (token.length > MAX_SHARE_TOKEN_LENGTH) {
      return "";
    }
    return token;
  } catch (error) {
    console.error("Failed to encode wheel data:", error);
    return "";
  }
}

function decodeW3BinaryWheel(tokenBody: string): { entries: WheelEntry[]; wheelName?: string; results?: string[] } | null {
  try {
    const bytes = base64UrlToBytes(tokenBody, true);
    if (!bytes || bytes.length < 3) return null;

    const state = { cursor: 0 };
    const flags = bytes[state.cursor++];
    if ((flags & ~W3_SUPPORTED_FLAGS_MASK) !== 0) return null;

    const hasName = (flags & W3_FLAG_HAS_NAME) !== 0;
    const hasCustomColors = (flags & W3_FLAG_CUSTOM_COLORS) !== 0;
    const hasExtendedColors = (flags & W3_FLAG_EXTENDED_COLORS) !== 0;
    const hasResults = (flags & W3_FLAG_HAS_RESULTS) !== 0;
    const hasWeights = (flags & W3_FLAG_HAS_WEIGHTS) !== 0;

    if (hasExtendedColors && !hasCustomColors) return null;

    let palette: readonly string[] | null = null;
    if (!hasCustomColors) {
      if (state.cursor >= bytes.length) return null;
      const paletteId = bytes[state.cursor++];
      palette = W3_PERMANENT_PALETTES[paletteId] ?? null;
      if (!palette) return null;
    }

    let wheelName: string | undefined;
    if (hasName) {
      const nameLen = readVarint(bytes, state);
      if (nameLen === null || nameLen < 1 || nameLen > MAX_W3_NAME_BYTES || state.cursor + nameLen > bytes.length) {
        return null;
      }
      const decodedName = utf8FatalDecoder.decode(bytes.subarray(state.cursor, state.cursor + nameLen)).trim();
      state.cursor += nameLen;
      if (!decodedName) return null;
      wheelName = decodedName;
    }

    const entryCount = readVarint(bytes, state);
    if (entryCount === null || entryCount < 1 || entryCount > MAX_W3_ENTRIES) {
      return null;
    }

    const entries: WheelEntry[] = [];
    for (let i = 0; i < entryCount; i++) {
      const labelLen = readVarint(bytes, state);
      if (labelLen === null || labelLen < 1 || labelLen > MAX_W3_LABEL_BYTES || state.cursor + labelLen > bytes.length) {
        return null;
      }
      const label = utf8FatalDecoder.decode(bytes.subarray(state.cursor, state.cursor + labelLen)).trim();
      state.cursor += labelLen;
      if (!label) return null;

      let color: string;
      if (!hasCustomColors) {
        color = palette![i % palette!.length];
      } else if (!hasExtendedColors) {
        if (state.cursor + 3 > bytes.length) return null;
        color = `#${byteToHex(bytes[state.cursor])}${byteToHex(bytes[state.cursor + 1])}${byteToHex(bytes[state.cursor + 2])}`;
        state.cursor += 3;
      } else {
        if (state.cursor >= bytes.length) return null;
        const colorMode = bytes[state.cursor++];
        if (colorMode === W3_COLOR_MODE_RGB) {
          if (state.cursor + 3 > bytes.length) return null;
          color = `#${byteToHex(bytes[state.cursor])}${byteToHex(bytes[state.cursor + 1])}${byteToHex(bytes[state.cursor + 2])}`;
          state.cursor += 3;
        } else if (colorMode === W3_COLOR_MODE_RGBA) {
          if (state.cursor + 4 > bytes.length) return null;
          color = `#${byteToHex(bytes[state.cursor])}${byteToHex(bytes[state.cursor + 1])}${byteToHex(bytes[state.cursor + 2])}${byteToHex(bytes[state.cursor + 3])}`;
          state.cursor += 4;
        } else if (colorMode === W3_COLOR_MODE_LITERAL) {
          const colorLen = readVarint(bytes, state);
          if (
            colorLen === null ||
            colorLen < 2 ||
            colorLen > MAX_W3_LITERAL_COLOR_BYTES ||
            state.cursor + colorLen > bytes.length
          ) {
            return null;
          }
          const rawColor = utf8FatalDecoder.decode(bytes.subarray(state.cursor, state.cursor + colorLen));
          state.cursor += colorLen;
          if (!/^#[0-9a-fA-F]{3,8}$/.test(rawColor)) return null;
          color = rawColor;
        } else {
          return null;
        }
      }

      let weight: number | undefined;
      if (hasWeights) {
        if (state.cursor >= bytes.length) return null;
        const w = bytes[state.cursor++];
        if (w < 1 || w > 100) return null;
        if (w > 1) weight = w;
      }

      entries.push({
        id: generateEntryId(),
        label,
        color,
        ...(weight ? { weight } : {}),
      });
    }

    let results: string[] | undefined;
    if (hasResults) {
      const resultCount = readVarint(bytes, state);
      if (resultCount === null || resultCount < 1 || resultCount > MAX_W3_RESULTS) {
        return null;
      }
      const parsedResults: string[] = [];
      for (let i = 0; i < resultCount; i++) {
        const tag = readVarint(bytes, state);
        if (tag === null) return null;
        if ((tag & 1) === 0) {
          const entryIdx = tag >>> 1;
          if (entryIdx < 0 || entryIdx >= entries.length) return null;
          parsedResults.push(entries[entryIdx].label);
        } else {
          const resLen = tag >>> 1;
          if (resLen > MAX_W3_RESULT_BYTES || state.cursor + resLen > bytes.length) return null;
          const resStr = utf8FatalDecoder.decode(bytes.subarray(state.cursor, state.cursor + resLen));
          state.cursor += resLen;
          parsedResults.push(resStr);
        }
      }
      results = parsedResults;
    }

    // Strict EOF validation — reject any unexpected trailing bytes
    if (state.cursor !== bytes.length) {
      return null;
    }

    return { entries, wheelName, results };
  } catch {
    return null;
  }
}

// Decode wheel data from shared URL with strict validation (supports w3_ binary + legacy v1/v2/JSON-v3)
export function decodeWheelFromShare(encodedData: string): { entries: WheelEntry[]; wheelName?: string; results?: string[] } | null {
  try {
    if (!encodedData || encodedData.length > MAX_SHARE_TOKEN_LENGTH) return null;

    const trimmed = encodedData.trim();
    if (trimmed.startsWith(W3_SHARE_PREFIX)) {
      return decodeW3BinaryWheel(trimmed.slice(W3_SHARE_PREFIX.length));
    }

    const jsonString = decodeBase64Flexible(trimmed);
    const data = JSON.parse(jsonString);

    // Handle v2 (compact array format, with optional v2[4] weights)
    if (Array.isArray(data) && (data[0] === "v2" || data[0] === "v3")) {
      const wheelName = typeof data[1] === "string" && data[1].trim() ? data[1].trim().slice(0, 120) : undefined;
      const compactEntries = Array.isArray(data[2]) ? (data[2] as unknown[]) : [];
      const results = Array.isArray(data[3])
        ? (data[3] as unknown[]).filter((r): r is string => typeof r === "string")
        : [];
      const weights = Array.isArray(data[4]) ? (data[4] as unknown[]) : undefined;

      const palette = generateDefaultColors(Math.max(1, Math.floor(compactEntries.length / 2)));
      const entries: WheelEntry[] = [];
      for (let i = 0; i + 1 < compactEntries.length; i += 2) {
        const rawLabel = compactEntries[i];
        const rawColor = compactEntries[i + 1];
        const label = typeof rawLabel === "string" ? rawLabel.trim().slice(0, 200) : "";
        if (!label) continue;
        const cleanHex = typeof rawColor === "string" ? rawColor.trim().replace(/^#/, "") : "";
        const color = /^[0-9a-fA-F]{3,8}$/.test(cleanHex) ? `#${cleanHex}` : palette[(i / 2) % palette.length];
        const entryIdx = i / 2;
        const rawWeight = weights?.[entryIdx];
        const weight =
          typeof rawWeight === "number" && Number.isFinite(rawWeight) && rawWeight > 1
            ? Math.min(100, Math.round(rawWeight))
            : undefined;
        entries.push({
          id: generateEntryId(),
          label,
          color,
          ...(weight ? { weight } : {}),
        });
      }

      if (entries.length === 0) return null;
      return {
        entries,
        wheelName,
        results: results.length > 0 ? results : undefined,
      };
    }

    // Handle v1 (legacy object format)
    const legacyData = data as ShareableWheelData;
    if (!legacyData || !Array.isArray(legacyData.entries)) return null;
    const entries = sanitizeWheelEntries(legacyData.entries);
    if (entries.length === 0) return null;

    return {
      entries,
      wheelName: typeof legacyData.name === "string" ? legacyData.name.slice(0, 120) : undefined,
      results: Array.isArray(legacyData.results)
        ? legacyData.results.filter((r): r is string => typeof r === "string")
        : undefined,
    };
  } catch {
    return null;
  }
}

const SHARE_PRESERVED_PATHS = new Set<string>([
  "/wheel",
  "/shareable-wheels",
  "/wheel-of-names",
  "/name-picker",
  "/name-spinner",
  "/random-picker-wheel",
  "/random-choice-picker",
  "/decision-wheel",
  "/picker-wheel",
  "/wheel-spinner",
  "/randomizer-wheel",
  "/customization",
  "/color-wheel-spinner",
  "/food-picker-wheel",
  "/lunch-decisions",
  "/lucky-spin",
  "/prize-wheel",
  "/raffle-wheel",
  "/lucky-draw-wheel",
  "/spin-wheel-for-giveaway",
  "/instagram-giveaway-picker",
  "/giveaway-winner",
  "/classroom-activities",
  "/presentation-picker",
  "/task-assignment",
  "/chore-assignment",
  "/fair-randomization",
  "/mobile-friendly",
  "/random-group-generator",
  "/random-letter-generator",
  "/team-name-generator",
  "/random-number-wheel",
  "/team-picker",
  "/yes-no-wheel",
  "/football-club-picker",
  "/premier-league-team-wheel",
  "/random-football-team-generator",
  "/random-football-player-picker",
  "/football-career-mode-challenge-wheel",
  "/christmas-gift-exchange-wheel",
  "/christmas-party-challenge-wheel",
  "/new-year-resolution-wheel",
  "/cricket-team-picker",
  "/ipl-team-wheel",
  "/nba-team-wheel",
  "/nfl-team-wheel",
  "/random-sports-team-generator",
  "/tournament-draw-generator",
  "/ruleta-aleatoria",
  "/zufallsrad",
  "/roda-putar",
  "/roda-da-sorte",
  "/roue-aleatoire",
  "/ruleta-de-nombres",
  "/ruleta-para-sorteos",
  "/ruleta-si-o-no",
  "/generador-de-equipos",
  "/ruleta-para-compartir",
  "/ruleta-de-futbol",
  "/ruleta-de-numeros",
]);

// Generate share URL (preserves current path when requested, defaults to /wheel)
export function generateShareUrl(
  entries: WheelEntry[],
  wheelName?: string,
  results?: string[],
  targetPath?: string
): string {
  if (!Array.isArray(entries) || entries.length === 0) return "";
  const encoded = encodeWheelForShare(entries, wheelName, results);
  if (!encoded) return "";

  const origin = typeof window !== "undefined" ? window.location.origin : SITE_CONFIG.url;
  const currentPathname = typeof window !== "undefined" ? window.location.pathname : "";
  const resolvedPath =
    targetPath ||
    (currentPathname && currentPathname !== "/" && SHARE_PRESERVED_PATHS.has(currentPathname)
      ? currentPathname
      : "/wheel");

  const cleanPath = resolvedPath.startsWith("/") ? resolvedPath : `/${resolvedPath}`;
  const params = new URLSearchParams({ share: encoded });
  return `${origin}${cleanPath}?${params.toString()}`;
}

export function generateEmbedUrl(
  entries: WheelEntry[],
  options?: { wheelName?: string; darkMode?: boolean; obsOverlay?: boolean }
): string {
  const encoded = encodeWheelForShare(entries, options?.wheelName, []);
  const origin = typeof window !== "undefined" ? window.location.origin : SITE_CONFIG.url;
  const params = new URLSearchParams();
  if (encoded) params.set("share", encoded);
  if (options?.darkMode) params.set("theme", "dark");
  if (options?.obsOverlay) params.set("obs", "1");
  const query = params.toString();
  return query ? `${origin}/embed?${query}` : `${origin}/embed`;
}

// Robust copy to clipboard function (handles HTTP/HTTPS & restricted webviews)
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    if (typeof document === "undefined") return false;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.setAttribute("readonly", "true");
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand("copy");
    document.body.removeChild(textArea);
    return successful;
  } catch {
    return false;
  }
}
