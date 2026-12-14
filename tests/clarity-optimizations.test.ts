import assert from "node:assert/strict";
import {
  isApprovedProductionHost,
  isProductionTelemetryEnabled,
  getEntryCountBucket,
  sanitizeAnalyticsParams,
} from "../lib/analytics";
import { generateQrCodeMatrix } from "../lib/qr-code";
import { bytesToBase64Url } from "../lib/share-helpers";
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
  W3_SHARE_PREFIX,
  W3_PERMANENT_PALETTES,
  MAX_SHARE_TOKEN_LENGTH,
  generateDefaultColors,
  encodeLegacyV2ForBenchmark,
  decodeWheelFromShare,
  encodeWheelForShare,
  generateShareUrl,
  generateEmbedUrl,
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

function runW3BinaryCodecTestsAndBenchmarks(): void {
  // Suite 6: Permanent Legacy Fixture & Multi-Version Backward Compatibility
  const originalFiveNameUrl =
    "https://www.spinpickonline.com/wheel?share=JTVCJTIydjIlMjIlMkMlMjIlMjIlMkMlNUIlMjJBbGljZSUyMiUyQyUyMjNiODJmNiUyMiUyQyUyMkJvYiUyMiUyQyUyMmVmNDQ0NCUyMiUyQyUyMkNoYXJsaWUlMjIlMkMlMjIxMGI5ODElMjIlMkMlMjJEaWFuYSUyMiUyQyUyMmY1OWUwYiUyMiUyQyUyMkV2ZSUyMiUyQyUyMjhiNWNmNiUyMiU1RCUyQyU1QiUyMkRpYW5hJTIyJTVEJTVE";
  const legacyToken = new URL(originalFiveNameUrl).searchParams.get("share")!;
  const legacyDecoded = decodeWheelFromShare(legacyToken);
  assert.ok(legacyDecoded, "Original 5-name legacy share URL must decode");
  assert.deepEqual(
    legacyDecoded.entries.map((e) => [e.label, e.color]),
    [
      ["Alice", "#3b82f6"],
      ["Bob", "#ef4444"],
      ["Charlie", "#10b981"],
      ["Diana", "#f59e0b"],
      ["Eve", "#8b5cf6"],
    ]
  );
  assert.deepEqual(legacyDecoded.results, ["Diana"]);

  // Encode exact same 5-name wheel in new w3_ binary format
  const w3FiveToken = encodeWheelForShare(legacyDecoded.entries, "", ["Diana"]);
  assert.ok(w3FiveToken.startsWith(W3_SHARE_PREFIX), "New encoder must emit w3_ prefix");
  assert.ok(w3FiveToken.length < 60, `Expected compact w3_ token < 60 chars, got ${w3FiveToken.length}`);
  const w3FiveDecoded = decodeWheelFromShare(w3FiveToken);
  assert.ok(w3FiveDecoded);
  assert.deepEqual(
    w3FiveDecoded.entries.map((e) => [e.label, e.color]),
    legacyDecoded.entries.map((e) => [e.label, e.color])
  );
  assert.deepEqual(w3FiveDecoded.results, ["Diana"]);

  // JSON v3 legacy compatibility (reason prefix MUST be w3_, never v3)
  const jsonV3Payload = ["v3", "JSON v3 Wheel", ["Alpha", "ff0000", "Beta", "00ff00"], ["Beta"], [2, 1]];
  const jsonV3Token = Buffer.from(JSON.stringify(jsonV3Payload), "utf8").toString("base64url");
  const decodedJsonV3 = decodeWheelFromShare(jsonV3Token);
  assert.ok(decodedJsonV3 && decodedJsonV3.wheelName === "JSON v3 Wheel");
  assert.equal(decodedJsonV3.entries[0].weight, 2);
  assert.equal(decodedJsonV3.entries[1].weight, undefined);
  assert.deepEqual(decodedJsonV3.results, ["Beta"]);

  // Immutable palettes & permanent IDs (every palette roundtrips cleanly)
  assert.equal(Object.isFrozen(W3_PERMANENT_PALETTES), true, "W3_PERMANENT_PALETTES must stay frozen");
  for (const [idStr, pal] of Object.entries(W3_PERMANENT_PALETTES)) {
    assert.equal(Object.isFrozen(pal), true, `Palette ${idStr} must be frozen`);
    const palEntries: WheelEntry[] = Array.from({ length: 12 }, (_, idx) => ({
      id: `p-${idx}`,
      label: `Item ${idx + 1}`,
      color: pal[idx % pal.length],
    }));
    const tok = encodeWheelForShare(palEntries);
    assert.ok(tok.startsWith(W3_SHARE_PREFIX));
    const dec = decodeWheelFromShare(tok);
    assert.ok(dec && dec.entries.length === 12);
    assert.deepEqual(dec.entries.map((e) => e.color), palEntries.map((e) => e.color));
  }

  // Lossless custom color formats: standard 6-hex, 3-hex shorthand, 4-hex & 8-hex alpha
  const mixedColorEntries: WheelEntry[] = [
    { id: "c1", label: "StdHex", color: "#12ab34" },
    { id: "c2", label: "Short3", color: "#abc" },
    { id: "c3", label: "ShortAlpha4", color: "#f0a8" },
    { id: "c4", label: "Alpha8", color: "#3b82f680" },
  ];
  const colorTok = encodeWheelForShare(mixedColorEntries, "Color Formats");
  const colorDec = decodeWheelFromShare(colorTok);
  assert.ok(colorDec && colorDec.wheelName === "Color Formats");
  assert.deepEqual(colorDec.entries.map((e) => e.color), ["#12ab34", "#abc", "#f0a8", "#3b82f680"]);

  // Duplicate names, weighted range normalization (1..100), removed winners, Unicode & emoji
  const richEntries: WheelEntry[] = [
    { id: "r1", label: "José 🏆", color: "#3b82f6", weight: 1 },
    { id: "r2", label: "José 🏆", color: "#ef4444", weight: 5 },
    { id: "r3", label: "François & Müller", color: "#10b981", weight: 100 },
    { id: "r4", label: "Łukasz • 東京 🎉", color: "#f59e0b", weight: 999 }, // normalizes to 100
    { id: "r5", label: "مرحبا", color: "#8b5cf6", weight: 0 }, // normalizes to omitted (1)
  ];
  const richResults = ["Removed Winner #1", "José 🏆", "Expired Contestant", "Łukasz • 東京 🎉"];
  const richTok = encodeWheelForShare(richEntries, "Intl 🎉 Wheel", richResults);
  assert.ok(richTok.startsWith(W3_SHARE_PREFIX));
  const richDec = decodeWheelFromShare(richTok);
  assert.ok(richDec);
  assert.equal(richDec.wheelName, "Intl 🎉 Wheel");
  assert.deepEqual(
    richDec.entries.map((e) => [e.label, e.color, e.weight ?? 1]),
    [
      ["José 🏆", "#3b82f6", 1],
      ["José 🏆", "#ef4444", 5],
      ["François & Müller", "#10b981", 100],
      ["Łukasz • 東京 🎉", "#f59e0b", 100],
      ["مرحبا", "#8b5cf6", 1],
    ]
  );
  assert.deepEqual(richDec.results, richResults);

  // Localized paths + Embed URL preservation
  const embedLink = generateEmbedUrl(mixedColorEntries, {
    wheelName: "Embed Check",
    darkMode: true,
    obsOverlay: true,
  });
  const embedParsed = new URL(embedLink);
  assert.equal(embedParsed.pathname, "/embed");
  assert.equal(embedParsed.searchParams.get("theme"), "dark");
  assert.equal(embedParsed.searchParams.get("obs"), "1");
  const embedDecoded = decodeWheelFromShare(embedParsed.searchParams.get("share")!);
  assert.ok(embedDecoded && embedDecoded.entries.length === 4 && embedDecoded.wheelName === "Embed Check");

  const localizedUrl = generateShareUrl(richEntries, "Ruleta", ["José 🏆"], "/ruleta-aleatoria");
  const locParsed = new URL(localizedUrl);
  assert.equal(locParsed.pathname, "/ruleta-aleatoria");
  assert.ok(locParsed.searchParams.get("share")!.startsWith(W3_SHARE_PREFIX));

  // Analytics PII safety with w3_ URLs
  const cleanAnalytics = sanitizeAnalyticsParams({
    tool_type: "shareable_wheels",
    entry_count_bucket: "2-5",
    name: "Alice",
    winner: "Diana",
    token: w3FiveToken,
    share_url: `https://www.spinpickonline.com/wheel?share=${w3FiveToken}`,
  });
  assert.equal("name" in cleanAnalytics, false);
  assert.equal("winner" in cleanAnalytics, false);
  assert.equal("token" in cleanAnalytics, false);
  assert.equal("share_url" in cleanAnalytics, false);
  assert.equal(cleanAnalytics.tool_type, "shareable_wheels");

  // Large 500-entry wheel + QR separation + >16000 char guard without truncation
  const palette15 = generateDefaultColors(15);
  const large200Entries: WheelEntry[] = Array.from({ length: 200 }, (_, i) => ({
    id: `l-${i}`,
    label: `Participant Number ${i + 1}`,
    color: palette15[i % 15],
  }));
  const large200Url = generateShareUrl(large200Entries, "Large 200");
  const large200Tok = new URL(large200Url).searchParams.get("share")!;
  assert.ok(large200Tok.length > 1000 && large200Tok.length <= MAX_SHARE_TOKEN_LENGTH);
  assert.equal(generateQrCodeMatrix(large200Url), null, "QR capacity stays separate and returns null cleanly");
  const large200Dec = decodeWheelFromShare(large200Tok);
  assert.ok(large200Dec && large200Dec.entries.length === 200, "URL >= QR limit must still decode cleanly");

  const hugeOverflowEntries: WheelEntry[] = Array.from({ length: 1200 }, (_, i) => ({
    id: `o-${i}`,
    label: `Very Long Participant Entry Label Number ${i + 1} With Extra Text`,
    color: `#${((i * 123457) & 0xffffff).toString(16).padStart(6, "0")}`,
    weight: (i % 5) + 1,
  }));
  assert.equal(
    encodeWheelForShare(hugeOverflowEntries),
    "",
    "Over-limit payload (>16000 chars) must return empty string rather than truncating entries"
  );

  // Giant TeamPicker-style team summary result (>2048 bytes, well inside 16000 token cap) must succeed without shrinking normal URLs
  const giantTeamSummary = `Team 1: ${Array.from({ length: 240 }, (_, i) => `Player_${i + 1}`).join(", ")}`;
  assert.ok(giantTeamSummary.length > 2500);
  const giantResTok = encodeWheelForShare(legacyDecoded.entries, "Big Team Split", [giantTeamSummary]);
  assert.ok(giantResTok.startsWith(W3_SHARE_PREFIX) && giantResTok.length <= MAX_SHARE_TOKEN_LENGTH);
  const giantResDec = decodeWheelFromShare(giantResTok);
  assert.ok(giantResDec && giantResDec.results?.[0] === giantTeamSummary);

  // Strict binary corruption rejection
  for (let cut = 1; cut < w3FiveToken.length - 1; cut++) {
    assert.equal(decodeWheelFromShare(w3FiveToken.slice(0, cut)), null, `Truncated slice(${cut}) must return null`);
  }
  const baseBodyBytes = (() => {
    // Re-encode clean 5 entries directly using Buffer from the known decoded payload test
    const b64 = w3FiveToken.slice(W3_SHARE_PREFIX.length);
    return new Uint8Array(Buffer.from(b64, "base64url"));
  })();

  const corruptedTokens = [
    W3_SHARE_PREFIX,
    `${W3_SHARE_PREFIX}A`,
    `${W3_SHARE_PREFIX}bad$token`,
    `${w3FiveToken}AA`, // extra trailing padding/data
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([...baseBodyBytes, 0x00]))}`, // trailing byte
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([baseBodyBytes[0] | 0x20, ...baseBodyBytes.slice(1)]))}`, // unsupported flag bit
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x04, 0x01, 0x01, 0x41]))}`, // EXTENDED_COLORS without CUSTOM_COLORS
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x00, 99, 0x01, 0x01, 0x41]))}`, // invalid palette ID 99
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x10, 0x01, 0x01, 0x01, 0x41, 0]))}`, // weight 0 invalid
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x10, 0x01, 0x01, 0x01, 0x41, 101]))}`, // weight 101 invalid
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x08, 0x01, 0x01, 0x01, 0x41, 0x01, 0x04]))}`, // result idx=2 out of bounds for len=1
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x00, 0x01, 0x01, 0x02, 0xff, 0xfe]))}`, // fatal invalid UTF-8
    `${W3_SHARE_PREFIX}${bytesToBase64Url(new Uint8Array([0x00, 0x01, 0x80, 0x00, 0x01, 0x41]))}`, // overlong varint
  ];
  for (const badTok of corruptedTokens) {
    assert.equal(decodeWheelFromShare(badTok), null, `Corrupted binary token must reject cleanly: ${badTok}`);
  }

  console.log("W3 BINARY CODEC & LEGACY REGRESSION TESTS PASSED: all assertions green.");

  // Suite 7: Real Before/After URL Length Benchmarks (5, 10, 20, 50, 100, 200, 500 entries)
  const counts = [5, 10, 20, 50, 100, 200, 500];
  const classic = W3_PERMANENT_PALETTES[2];
  console.log("\n=== SHARE URL SIZE BENCHMARK (Legacy v2 vs New w3_ Binary) ===");
  for (const n of counts) {
    const defEntries: WheelEntry[] = Array.from({ length: n }, (_, i) => ({
      id: `d-${i}`,
      label: i === 0 ? "Alice" : i === 1 ? "Bob" : i === 2 ? "Charlie" : i === 3 ? "Diana" : i === 4 ? "Eve" : `Player ${i + 1}`,
      color: classic[i % classic.length],
    }));
    const v2Tok = encodeLegacyV2ForBenchmark(defEntries, "", [defEntries[Math.min(3, n - 1)].label]);
    const w3Tok = encodeWheelForShare(defEntries, "", [defEntries[Math.min(3, n - 1)].label]);
    const v2Url = `https://www.spinpickonline.com/wheel?share=${v2Tok}`;
    const w3Url = `https://www.spinpickonline.com/wheel?share=${w3Tok}`;
    const reductionPct = (((v2Tok.length - w3Tok.length) / v2Tok.length) * 100).toFixed(1);
    assert.ok(w3Tok.length < v2Tok.length, `w3_ must be smaller than v2 at n=${n}`);
    assert.ok(w3Tok.length <= MAX_SHARE_TOKEN_LENGTH, `Default n=${n} must fit <= 16000 limit`);
    const roundtrip = decodeWheelFromShare(w3Tok);
    assert.ok(roundtrip && roundtrip.entries.length === n);
    console.log(
      `[Default n=${n}] token: ${v2Tok.length} -> ${w3Tok.length} chars (-${reductionPct}%) | full URL: ${v2Url.length} -> ${w3Url.length}`
    );
  }

  for (const n of counts) {
    const customWeightedEntries: WheelEntry[] = Array.from({ length: n }, (_, i) => ({
      id: `cw-${i}`,
      label: `José #${i + 1} 🎯`,
      color: `#${((0x305070 + i * 7919) & 0xffffff).toString(16).padStart(6, "0")}`,
      weight: (i % 4) + 1,
    }));
    const results = [customWeightedEntries[0].label, "Removed Winner", customWeightedEntries[n - 1].label];
    const v2Tok = encodeLegacyV2ForBenchmark(customWeightedEntries, "Weighted Custom Wheel", results);
    const w3Tok = encodeWheelForShare(customWeightedEntries, "Weighted Custom Wheel", results);
    const v2Url = `https://www.spinpickonline.com/wheel?share=${v2Tok}`;
    const w3Url = `https://www.spinpickonline.com/wheel?share=${w3Tok}`;
    const reductionPct = (((v2Tok.length - w3Tok.length) / v2Tok.length) * 100).toFixed(1);
    assert.ok(w3Tok.length < v2Tok.length && w3Tok.length <= MAX_SHARE_TOKEN_LENGTH);
    const roundtrip = decodeWheelFromShare(w3Tok);
    assert.ok(roundtrip && roundtrip.entries.length === n && roundtrip.results?.length === 3);
    console.log(
      `[Custom+Weighted+Intl+Results n=${n}] token: ${v2Tok.length} -> ${w3Tok.length} chars (-${reductionPct}%) | full URL: ${v2Url.length} -> ${w3Url.length}`
    );
  }
}

runClarityRegressionTests();
runW3BinaryCodecTestsAndBenchmarks();
