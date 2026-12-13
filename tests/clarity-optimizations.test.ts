import assert from "node:assert/strict";
import {
  isApprovedProductionHost,
  isProductionTelemetryEnabled,
  getEntryCountBucket,
  sanitizeAnalyticsParams,
} from "../lib/analytics";
import { generateQrCodeMatrix } from "../lib/qr-code";
import {
  buildWheelSegments,
  findSegmentIndexAtRotation,
  getContrastTextColor,
} from "../lib/wheel-geometry";
import {
  sanitizeWheelEntries,
  loadWheelFromStorage,
  saveWheelToStorage,
  saveWheelById,
  getSavedWheels,
  duplicateSavedWheel,
  renameSavedWheel,
  deleteSavedWheel,
  restoreSavedWheel,
  clearSavedWheels,
  recordRecentWheel,
  getRecentWheels,
  clearRecentWheels,
  getWheelPrefs,
  saveWheelPrefs,
  DEFAULT_WHEEL_PREFS,
  decodeWheelFromShare,
  encodeWheelForShare,
  generateShareUrl,
} from "../lib/wheel-utils";
import { WheelEntry } from "../lib/types";

function installMockBrowserStorage(throwOnSet: boolean = false): { cleanup: () => void } {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (throwOnSet) {
        throw new Error("QuotaExceededError");
      }
      store.set(key, String(value));
    },
    removeItem(key: string) {
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };

  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: mockLocalStorage,
    location: {
      hostname: "localhost",
      protocol: "http:",
      origin: "http://localhost:3099",
      pathname: "/",
    },
  };

  return {
    cleanup: () => {
      if (prevWindow === undefined) {
        delete (globalThis as Record<string, unknown>).window;
      } else {
        (globalThis as Record<string, unknown>).window = prevWindow;
      }
    },
  };
}

function runClarityRegressionTests(): void {
  // 1. Analytics Hostname & Environment Gating
  assert.equal(isApprovedProductionHost("www.spinpickonline.com"), true);
  assert.equal(isApprovedProductionHost("spinpickonline.com"), true);
  assert.equal(isApprovedProductionHost("WWW.SPINPICKONLINE.COM:443"), true);

  for (const blocked of [
    "localhost",
    "localhost:3099",
    "127.0.0.1",
    "127.0.0.1:3000",
    "[::1]",
    "preview.spinpickonline.com",
    "staging.spinpickonline.com",
    "spinpickonline.vercel.app",
    "",
    null,
    undefined,
  ]) {
    assert.equal(isApprovedProductionHost(blocked), false, `Must reject host: ${String(blocked)}`);
  }

  assert.equal(isProductionTelemetryEnabled("production", "www.spinpickonline.com"), true);
  assert.equal(isProductionTelemetryEnabled("production", "localhost:3099"), false);
  assert.equal(isProductionTelemetryEnabled("development", "www.spinpickonline.com"), false);
  assert.equal(isProductionTelemetryEnabled("test", "spinpickonline.com"), false);

  // 2. Privacy-safe Parameter Sanitization & Buckets
  assert.equal(getEntryCountBucket(0), "0");
  assert.equal(getEntryCountBucket(1), "1");
  assert.equal(getEntryCountBucket(5), "2-5");
  assert.equal(getEntryCountBucket(15), "6-15");
  assert.equal(getEntryCountBucket(50), "16-50");
  assert.equal(getEntryCountBucket(250), "51+");

  const clean = sanitizeAnalyticsParams({
    tool_type: "shareable_wheels",
    entry_bucket: "6-15",
    name: "Secret Name",
    winner: "Alice",
    entries: "Alice,Bob",
    wheel_name: "Team List",
    url: "https://www.spinpickonline.com/wheel?share=abc",
    custom: "ok?teams=xyz",
    count: 10,
  });
  assert.equal(clean.tool_type, "shareable_wheels");
  assert.equal(clean.entry_bucket, "6-15");
  assert.equal(clean.count, 10);
  assert.equal("name" in clean, false);
  assert.equal("winner" in clean, false);
  assert.equal("entries" in clean, false);
  assert.equal("wheel_name" in clean, false);
  assert.equal("url" in clean, false);
  assert.equal("custom" in clean, false);

  // 3. Offline Local QR Code Generation (ISO/IEC 18004)
  const qrShort = generateQrCodeMatrix("https://www.spinpickonline.com/shareable-wheels");
  assert.ok(qrShort, "Should generate QR matrix for standard URL");
  assert.equal(qrShort.size, 17 + 4 * qrShort.version);
  // Finder pattern corners (top-left, top-right, bottom-left 7x7 outer border) must be dark modules
  assert.equal(qrShort.modules[0][0], true);
  assert.equal(qrShort.modules[0][6], true);
  assert.equal(qrShort.modules[6][0], true);
  assert.equal(qrShort.modules[0][qrShort.size - 1], true);
  assert.equal(qrShort.modules[qrShort.size - 1][0], true);

  const longShare = generateShareUrl(
    Array.from({ length: 12 }, (_, i) => ({
      id: `id-${i}`,
      label: `Participant ${i + 1}`,
      color: "#3b82f6",
    })),
    "Large Classroom Wheel",
    [],
    "/shareable-wheels"
  );
  assert.ok(longShare && longShare.length > 200);
  const qrShare = generateQrCodeMatrix(longShare!);
  assert.ok(qrShare && qrShare.version >= 8 && qrShare.version <= 20, "Must encode realistic shareable URLs");

  assert.equal(generateQrCodeMatrix(""), null, "Empty string must return null");
  assert.equal(generateQrCodeMatrix("x".repeat(1200)), null, "Oversized URL must return null instead of crashing");

  // 4. Wheel Geometry, Pointer Alignment & 2,000-Entry Performance
  assert.equal(getContrastTextColor("#000000"), "#ffffff");
  assert.equal(getContrastTextColor("#ffffff"), "#0f172a");

  const weightedEntries: WheelEntry[] = [
    { id: "w1", label: "Heavy", color: "#3b82f6", weight: 3 },
    { id: "w2", label: "Light", color: "#ef4444", weight: 1 },
  ];
  const weightedSegs = buildWheelSegments(weightedEntries);
  assert.equal(weightedSegs.length, 2);
  // Segment 0 covers [0, 1.5π), Segment 1 covers [1.5π, 2π)
  assert.ok(Math.abs(weightedSegs[0].arcAngle - 1.5 * Math.PI) < 1e-9);
  assert.equal(findSegmentIndexAtRotation(weightedSegs, -0.5), 0);
  assert.equal(findSegmentIndexAtRotation(weightedSegs, -(1.75 * Math.PI)), 1);

  const largeEntries: WheelEntry[] = Array.from({ length: 2000 }, (_, i) => ({
    id: `n-${i}`,
    label: `Student #${i + 1}`,
    color: i % 2 === 0 ? "#3b82f6" : "#ef4444",
  }));
  const t0 = performance.now();
  const largeSegs = buildWheelSegments(largeEntries);
  let matched = 0;
  for (let i = 0; i < 2000; i++) {
    const midAngle = (largeSegs[i].startAngle + largeSegs[i].endAngle) / 2;
    const picked = findSegmentIndexAtRotation(largeSegs, -midAngle);
    if (picked === i) matched++;
  }
  const elapsedMs = performance.now() - t0;
  assert.equal(matched, 2000, "Every slice midpoint must resolve identically to its index");
  assert.ok(elapsedMs < 150, `2,000-entry build + 2,000 lookups took too long: ${elapsedMs.toFixed(2)}ms`);

  // 5. Corrupted Input Recovery, Backward Compatibility & Persistence Roundtrip
  const sanitized = sanitizeWheelEntries([
    { label: "Valid", color: "#123456", weight: 4 },
    { label: "BadHex", color: "javascript:alert(1)" },
    { label: "   " },
    null,
    { label: "ClampWeight", color: "#abc", weight: 9999 },
  ]);
  assert.equal(sanitized.length, 3);
  assert.equal(sanitized[0].weight, 4);
  assert.ok(sanitized[1].color.startsWith("#"), "Invalid color must fall back safely to hex palette");
  assert.equal(sanitized[2].weight, 100, "Weight must clamp safely to <= 100");

  // Backward compatible v1 payload + v2 payload
  const legacyV1Obj = {
    entries: [{ id: "1", label: "Legacy One", color: "#ff0000" }],
    name: "Legacy Wheel",
    results: ["Legacy One"],
  };
  const v1B64 = Buffer.from(JSON.stringify(legacyV1Obj), "utf8").toString("base64");
  const decodedV1 = decodeWheelFromShare(v1B64);
  assert.ok(decodedV1 && decodedV1.entries[0].label === "Legacy One" && decodedV1.wheelName === "Legacy Wheel");

  const v2Token = encodeWheelForShare(weightedEntries, "Weight Share", ["Heavy"]);
  const decodedV2 = decodeWheelFromShare(v2Token);
  assert.ok(decodedV2 && decodedV2.entries[0].weight === 3 && decodedV2.results?.[0] === "Heavy");

  assert.equal(decodeWheelFromShare("x".repeat(17000)), null, "Oversized share payload must safely return null");

  const storageCtx = installMockBrowserStorage(false);
  try {
    (globalThis.window as unknown as { localStorage: Storage }).localStorage.setItem(
      "brokenWheel",
      "{not-valid-json"
    );
    assert.equal(loadWheelFromStorage("brokenWheel"), null, "Corrupted storage must recover as null");

    saveWheelToStorage({ entries: weightedEntries, result: "Heavy", isSpinning: false }, "goodWheel");
    const loadedGood = loadWheelFromStorage("goodWheel");
    assert.ok(loadedGood && loadedGood.entries.length === 2 && loadedGood.result === "Heavy");

    const saved = {
      id: "wheel-a",
      name: "Lunch List",
      entries: weightedEntries,
      results: [],
      createdAt: "2026-12-13T00:00:00.000Z",
      updatedAt: "2026-12-13T00:00:00.000Z",
    };
    assert.equal(saveWheelById(saved), true);
    assert.equal(renameSavedWheel("wheel-a", "Office Lunch"), true);
    assert.equal(getSavedWheels()[0].name, "Office Lunch");

    const dup = duplicateSavedWheel("wheel-a", "Copy of");
    assert.ok(dup && dup.id !== "wheel-a" && dup.name === "Copy of Office Lunch");
    assert.equal(getSavedWheels().length, 2);

    const deleted = deleteSavedWheel("wheel-a");
    assert.ok(deleted && deleted.id === "wheel-a");
    assert.equal(getSavedWheels().length, 1);

    assert.equal(restoreSavedWheel(deleted!), true);
    assert.equal(getSavedWheels().length, 2);
    clearSavedWheels();
    assert.equal(getSavedWheels().length, 0);

    recordRecentWheel({
      storageKey: "goodWheel",
      path: "/shareable-wheels",
      name: "Good Wheel",
      entryCount: 2,
      previewColors: ["#3b82f6", "#ef4444"],
      updatedAt: "2026-12-13T00:00:00.000Z",
    });
    assert.equal(getRecentWheels().length, 1);
    clearRecentWheels();
    assert.equal(getRecentWheels().length, 0);

    saveWheelPrefs({
      spinSpeed: "dramatic",
      confettiEnabled: false,
      autoRemoveWinner: true,
      paletteId: "neon",
    });
    const prefs = getWheelPrefs();
    assert.equal(prefs.spinSpeed, "dramatic");
    assert.equal(prefs.confettiEnabled, false);
    assert.equal(prefs.autoRemoveWinner, true);
    assert.equal(prefs.paletteId, "neon");
  } finally {
    storageCtx.cleanup();
  }

  // Quota-exceeded localStorage must not throw uncaught exceptions
  const quotaCtx = installMockBrowserStorage(true);
  try {
    saveWheelToStorage({ entries: weightedEntries, result: null, isSpinning: false }, "quotaWheel");
    saveWheelPrefs({ ...DEFAULT_WHEEL_PREFS, spinSpeed: "fast" });
    assert.equal(saveWheelById({
      id: "fail-1",
      name: "Fail",
      entries: weightedEntries,
      results: [],
      createdAt: "2026-12-13T00:00:00.000Z",
      updatedAt: "2026-12-13T00:00:00.000Z",
    }), false);
  } finally {
    quotaCtx.cleanup();
  }

  console.log("ALL CLARITY OPTIMIZATION TESTS PASSED: 5/5 suites green.");
}

runClarityRegressionTests();
