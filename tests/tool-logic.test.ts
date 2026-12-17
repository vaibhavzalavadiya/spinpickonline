import assert from "node:assert/strict";
import {
  PREMIER_LEAGUE_2026_27_CLUBS,
  CURATED_FOOTBALL_PLAYERS,
  CAREER_CHALLENGES,
  buildValidStartingXI,
  areCareerRulesCompatible,
  generateCompatibleCareerChallenge,
  generateBalancedFootballTeams,
  FormationKey,
} from "../lib/football-data";
import {
  CHRISTMAS_PARTY_CHALLENGES,
  NEW_YEAR_RESOLUTIONS,
  disambiguateDuplicateNames,
  findDuplicateParticipantNames,
  generateSecretSantaAssignments,
} from "../lib/seasonal-data";
import { encodeToolState, decodeToolState } from "../lib/share-helpers";
import { encodeWheelForShare, decodeWheelFromShare, generateShareUrl } from "../lib/wheel-utils";
import { HOMEPAGE_HREFLANG, TOOL_HREFLANG } from "../lib/seo";
import { WHEEL_UI_LOCALES, SupportedLocale } from "../lib/wheel-locales";
import {
  TOOL_CATALOG,
  TOOL_CATEGORY_GROUPS,
  POPULAR_TOOLS,
  LANGUAGE_OPTIONS,
  detectLanguageFromPathname,
} from "../lib/tool-catalog";
import { LA_LIGA_2026_27_ENTRIES, ES_HUB_PRESETS, DE_PRESETS, ID_PRESETS, PT_PRESETS, FR_PRESETS } from "../lib/international-data";

function runAllTests(): void {
  // 1. Premier League 2026/27 clubs
  assert.equal(PREMIER_LEAGUE_2026_27_CLUBS.length, 20, "Must have 20 verified 2026/27 EPL clubs");
  const clubNames = new Set(PREMIER_LEAGUE_2026_27_CLUBS.map((c) => c.shortName));
  for (const promoted of ["Coventry City", "Ipswich Town", "Hull City"]) {
    assert.ok(clubNames.has(promoted), `Missing promoted 2026/27 club: ${promoted}`);
  }

  // 2. Football Player Pool & Starting XI Validation
  assert.ok(CURATED_FOOTBALL_PLAYERS.length >= 100, "Must contain >= 100 curated footballers");
  assert.ok(CURATED_FOOTBALL_PLAYERS.some((p) => p.era === "current"));
  assert.ok(CURATED_FOOTBALL_PLAYERS.some((p) => p.era === "legend"));

  const formations: FormationKey[] = ["4-3-3", "4-4-2", "3-5-2", "4-2-3-1"];
  for (let i = 0; i < 100; i++) {
    const formation = formations[i % formations.length];
    const xi = buildValidStartingXI(CURATED_FOOTBALL_PLAYERS, formation);
    assert.equal(xi.ok, true, `Starting XI should succeed for ${formation}`);
    if (xi.ok) {
      assert.equal(xi.allEleven.length, 11);
      assert.equal(new Set(xi.allEleven.map((p) => p.id)).size, 11, "No duplicate players in XI");
      assert.equal(xi.players.GK.length, 1, "Must include exactly 1 GK");
      assert.ok(xi.players.DEF.length >= 3 && xi.players.DEF.length <= 5);
      assert.ok(xi.players.MID.length >= 3 && xi.players.MID.length <= 5);
      assert.ok(xi.players.FWD.length >= 1 && xi.players.FWD.length <= 3);
    }
  }
  const missingGkPool = CURATED_FOOTBALL_PLAYERS.filter((p) => p.position !== "GK");
  const invalidXi = buildValidStartingXI(missingGkPool, "4-3-3");
  assert.equal(invalidXi.ok, false, "Missing GK must return clean validation error");

  // 3. Football Career Mode Challenges & Conflict Checks
  assert.ok(CAREER_CHALLENGES.length >= 40, "Must have >= 40 original Career Mode challenges");
  const embargo = CAREER_CHALLENGES.find((c) => c.id === "tr-2")!;
  const freeAgents = CAREER_CHALLENGES.find((c) => c.id === "tr-3")!;
  const academyOnly = CAREER_CHALLENGES.find((c) => c.id === "ac-2")!;
  const veteranXi = CAREER_CHALLENGES.find((c) => c.id === "rb-1")!;
  const gegenpress = CAREER_CHALLENGES.find((c) => c.id === "ta-4")!;
  const lowBlock = CAREER_CHALLENGES.find((c) => c.id === "ta-5")!;

  assert.equal(areCareerRulesCompatible(embargo, freeAgents), false);
  assert.equal(areCareerRulesCompatible(academyOnly, veteranXi), false);
  assert.equal(areCareerRulesCompatible(gegenpress, lowBlock), false);

  const difficulties = ["all", "easy", "medium", "hard"] as const;
  for (let i = 0; i < 400; i++) {
    const diff = difficulties[i % difficulties.length];
    const generated = generateCompatibleCareerChallenge({ difficulty: diff });
    assert.ok(
      areCareerRulesCompatible(
        generated.primaryChallenge,
        generated.secondaryChallenge,
        generated.objective,
        generated.club
      ),
      `Contradictory Career Mode setup generated: ${generated.primaryChallenge.id} + ${generated.secondaryChallenge.id}`
    );
  }

  // 4. Random Football Team Generator Balance & Odd Rosters
  const fiveASide = generateBalancedFootballTeams(
    ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"],
    2,
    { assignCaptains: true, targetPlayersPerTeam: 5 }
  );
  assert.equal(fiveASide.teams.length, 2);
  assert.equal(fiveASide.teams[0].players.length, 5);
  assert.equal(fiveASide.teams[1].players.length, 5);
  assert.equal(fiveASide.isUneven, false);
  assert.ok(fiveASide.teams.every((t) => t.captain && t.players.includes(t.captain)));

  const oddSquads = generateBalancedFootballTeams(
    ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11"],
    2,
    { targetPlayersPerTeam: 6 }
  );
  assert.equal(oddSquads.maxSize - oddSquads.minSize, 1);
  assert.ok(oddSquads.incompleteWarning !== null);

  // 5. Secret Santa Matching, Bijection, Exclusions & Impossibility
  const tooSmall = generateSecretSantaAssignments([
    { id: "1", name: "Alice" },
    { id: "2", name: "Bob" },
  ]);
  assert.equal(tooSmall.ok, false);

  const dups = findDuplicateParticipantNames(["Alex", "Sam", "alex"]);
  assert.equal(dups.length, 1);
  assert.equal(dups[0].toLowerCase(), "alex");
  const cleanedNames = disambiguateDuplicateNames(["Alex", "Sam", "Alex"]);
  assert.equal(new Set(cleanedNames.map((n) => n.toLowerCase())).size, 3);

  const group = [
    { id: "1", name: "Alice" },
    { id: "2", name: "Ben" },
    { id: "3", name: "Clara" },
    { id: "4", name: "David" },
    { id: "5", name: "Elena" },
    { id: "6", name: "Frank" },
  ];
  const coupleExclusions = [
    { idA: "1", idB: "2" },
    { idA: "3", idB: "4" },
  ];

  for (let i = 0; i < 150; i++) {
    const draw = generateSecretSantaAssignments(group, coupleExclusions);
    assert.equal(draw.ok, true, "Valid Secret Santa exclusions must always solve");
    if (draw.ok) {
      assert.equal(draw.assignments.length, group.length);
      const givers = new Set<string>();
      const receivers = new Set<string>();
      for (const item of draw.assignments) {
        assert.notEqual(item.giverId, item.receiverId, "Self-assignment is strictly forbidden");
        assert.equal(
          (item.giverId === "1" && item.receiverId === "2") ||
            (item.giverId === "2" && item.receiverId === "1") ||
            (item.giverId === "3" && item.receiverId === "4") ||
            (item.giverId === "4" && item.receiverId === "3"),
          false,
          "Exclusion rule violated"
        );
        givers.add(item.giverId);
        receivers.add(item.receiverId);
      }
      assert.equal(givers.size, group.length, "Every participant must give once");
      assert.equal(receivers.size, group.length, "Every participant must receive once");
    }
  }

  // Impossible exclusion constraint: 3 people where person 1 is excluded from both 2 and 3
  const impossible = generateSecretSantaAssignments(
    [
      { id: "1", name: "Alice" },
      { id: "2", name: "Ben" },
      { id: "3", name: "Clara" },
    ],
    [
      { idA: "1", idB: "2" },
      { idA: "1", idB: "3" },
    ]
  );
  assert.equal(impossible.ok, false);
  if (!impossible.ok) {
    assert.match(impossible.error, /impossible|excluded/i);
  }

  // 6. Seasonal Dataset Counts & Field Integrity
  assert.ok(CHRISTMAS_PARTY_CHALLENGES.length >= 60, "Need >= 60 Christmas party challenges");
  assert.ok(NEW_YEAR_RESOLUTIONS.length >= 60, "Need >= 60 New Year resolution ideas");
  for (const aud of ["family", "friends", "office", "kids"] as const) {
    assert.ok(CHRISTMAS_PARTY_CHALLENGES.some((c) => c.audiences.includes(aud)));
  }
  for (const res of NEW_YEAR_RESOLUTIONS) {
    assert.ok(res.firstStep.length > 10);
    assert.ok(res.sevenDayChallenge.length > 10);
    assert.ok(res.thirtyDayChallenge.length > 10);
  }

  // 7. Share Token Roundtrip & Legacy Backward Compatibility
  const sampleObj = {
    club: "Real Madrid",
    players: ["Pelé", "Martin Ødegaard", "Gerd Müller"],
    emoji: "⚽",
  };
  const token = encodeToolState(sampleObj);
  const decoded = decodeToolState<typeof sampleObj>(token);
  assert.deepEqual(decoded, sampleObj, "Unicode share payload must roundtrip identically");

  const wheelToken = encodeWheelForShare(
    [
      { id: "w1", label: "Arsenal", color: "#EF0107", weight: 2 },
      { id: "w2", label: "Liverpool", color: "#C8102E", weight: 1 },
    ],
    "EPL Match",
    ["Arsenal"]
  );
  const decodedWheel = decodeWheelFromShare(wheelToken);
  assert.ok(decodedWheel && decodedWheel.entries.length === 2);
  assert.equal(decodedWheel.entries[0].weight, 2);

  // Legacy v1 format compatibility check
  const legacyPayload = Buffer.from(
    JSON.stringify({
      entries: [
        { l: "Alice", c: "3b82f6" },
        { l: "Bob", c: "#ef4444" },
      ],
      name: "Old Wheel",
      results: ["Alice"],
    })
  ).toString("base64");
  const legacyDecoded = decodeWheelFromShare(legacyPayload);
  assert.ok(legacyDecoded && legacyDecoded.entries.length === 2);
  assert.equal(legacyDecoded.entries[0].label, "Alice");
  assert.equal(legacyDecoded.entries[0].color, "#3b82f6");

  // 8. International Hreflang Reciprocity Checks
  assert.equal(HOMEPAGE_HREFLANG.en, "https://www.spinpickonline.com");
  assert.equal(HOMEPAGE_HREFLANG.es, "https://www.spinpickonline.com/ruleta-aleatoria");
  assert.equal(HOMEPAGE_HREFLANG.de, "https://www.spinpickonline.com/zufallsrad");
  assert.equal(HOMEPAGE_HREFLANG.pt, "https://www.spinpickonline.com/roda-da-sorte");
  assert.equal(HOMEPAGE_HREFLANG.fr, "https://www.spinpickonline.com/roue-aleatoire");
  assert.equal(HOMEPAGE_HREFLANG.id, "https://www.spinpickonline.com/roda-putar");
  assert.equal(HOMEPAGE_HREFLANG["x-default"], "https://www.spinpickonline.com");

  const toolPairs = Object.values(TOOL_HREFLANG);
  assert.equal(toolPairs.length, 7, "Must define all 7 EN <-> ES tool hreflang pairs");
  for (const pair of toolPairs) {
    assert.ok(pair.en.startsWith("https://www.spinpickonline.com/"));
    assert.ok(pair.es.startsWith("https://www.spinpickonline.com/"));
    assert.equal(pair["x-default"], pair.en);
  }

  // 9. Localization Dictionaries Completeness (6 Languages)
  const langs: SupportedLocale[] = ["en", "es", "pt", "fr", "de", "id"];
  for (const lang of langs) {
    const dict = WHEEL_UI_LOCALES[lang];
    assert.ok(dict.spinBtn.length > 0, `Missing spinBtn for ${lang}`);
    assert.ok(dict.shareWheel.length > 0, `Missing shareWheel for ${lang}`);
    assert.ok(dict.winnerHeading.length > 0, `Missing winnerHeading for ${lang}`);
    assert.ok(dict.shareWhatsappBtn.length > 0, `Missing shareWhatsappBtn for ${lang}`);
    assert.ok(dict.bulkModalTitle.length > 0, `Missing bulkModalTitle for ${lang}`);
  }

  // 10. Verified 2026/27 LaLiga & International Presets
  assert.equal(LA_LIGA_2026_27_ENTRIES.length, 20, "Must have 20 verified 2026/27 LaLiga clubs");
  const laLigaNames = new Set(LA_LIGA_2026_27_ENTRIES.map((c) => c.label));
  for (const club of ["Real Madrid", "FC Barcelona", "Deportivo La Coruña", "Racing de Santander", "Málaga"]) {
    assert.ok(laLigaNames.has(club), `Missing LaLiga 2026/27 club: ${club}`);
  }
  assert.ok(ES_HUB_PRESETS.length >= 8);
  assert.ok(DE_PRESETS.length >= 7);
  assert.ok(ID_PRESETS.length >= 8);
  assert.ok(PT_PRESETS.length >= 7);
  assert.ok(FR_PRESETS.length >= 7);

  // 11. International Unicode/Emoji Share Roundtrip & Route Preservation
  const intlEntries = [
    { id: "i1", label: "José 🏆", color: "#3b82f6", weight: 2 },
    { id: "i2", label: "María", color: "#ef4444", weight: 1 },
    { id: "i3", label: "João", color: "#22c55e", weight: 1 },
    { id: "i4", label: "François", color: "#f59e0b", weight: 1 },
    { id: "i5", label: "Müller", color: "#8b5cf6", weight: 1 },
    { id: "i6", label: "Łukasz", color: "#ec4899", weight: 1 },
    { id: "i7", label: "Andrés", color: "#06b6d4", weight: 1 },
  ];
  const intlRoutes = [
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
  ];
  for (const route of intlRoutes) {
    const shareUrl = generateShareUrl(intlEntries, "Ruleta 🎉 José & Müller", ["José 🏆"], route);
    assert.ok(shareUrl && shareUrl.includes(`${route}?share=`), `Share URL must preserve ${route}`);
    const encodedPart = shareUrl!.split("?share=")[1];
    const restored = decodeWheelFromShare(encodedPart);
    assert.ok(restored && restored.entries.length === intlEntries.length);
    assert.equal(restored.entries[0].label, "José 🏆");
    assert.equal(restored.entries[0].weight, 2);
    assert.equal(restored.entries[4].label, "Müller");
    assert.equal(restored.entries[5].label, "Łukasz");
  }
  assert.equal(decodeWheelFromShare("%%%malformed-base64%%%"), null, "Malformed share payload must return null");

  // 12. Redesign UI Locales, Tool Catalog & Route Language Detection
  for (const lang of langs) {
    const dict = WHEEL_UI_LOCALES[lang];
    assert.ok(dict.drawSettingsTitle.length > 0, `Missing drawSettingsTitle for ${lang}`);
    assert.ok(dict.customWeightLabel.length > 0, `Missing customWeightLabel for ${lang}`);
    assert.ok(dict.customizeWheelTitle.length > 0, `Missing customizeWheelTitle for ${lang}`);
    assert.ok(dict.editEntriesTitle.length > 0, `Missing editEntriesTitle for ${lang}`);
    assert.ok(dict.applyRulesBtn.length > 0, `Missing applyRulesBtn for ${lang}`);
    assert.ok(dict.applyChangesBtn.length > 0, `Missing applyChangesBtn for ${lang}`);
    assert.ok(dict.winnerChipLabel(3).includes("3"), `Missing winnerChipLabel for ${lang}`);
    assert.ok(dict.winnerProgressLabel(1, 3).includes("1") && dict.winnerProgressLabel(1, 3).includes("3"));
    assert.ok(dict.sittingOutNote("Alice").includes("Alice"));
    assert.ok(dict.drawSummaryLine(3, 5).includes("3") && dict.drawSummaryLine(3, 5).includes("5"));
    assert.ok(dict.entriesBadge(5).includes("5"));
  }
  assert.equal(POPULAR_TOOLS.length, 4);
  assert.equal(LANGUAGE_OPTIONS.length, 6);
  const uniqueToolHrefs = new Set(TOOL_CATALOG.map((t) => t.href));
  assert.equal(uniqueToolHrefs.size, TOOL_CATALOG.length, "TOOL_CATALOG must have unique href paths");
  const groupedCount = TOOL_CATEGORY_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
  assert.ok(groupedCount >= TOOL_CATALOG.length - POPULAR_TOOLS.length);
  assert.equal(detectLanguageFromPathname("/").code, "en");
  assert.equal(detectLanguageFromPathname("/ruleta-aleatoria").code, "es");
  assert.equal(detectLanguageFromPathname("/generador-de-equipos").code, "es");
  assert.equal(detectLanguageFromPathname("/zufallsrad").code, "de");
  assert.equal(detectLanguageFromPathname("/roda-da-sorte").code, "pt");
  assert.equal(detectLanguageFromPathname("/roue-aleatoire").code, "fr");
  assert.equal(detectLanguageFromPathname("/roda-putar").code, "id");

  console.log("ALL UNIT TESTS PASSED: 12/12 suites green.");
}

runAllTests();
