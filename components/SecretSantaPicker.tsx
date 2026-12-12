"use client";

import { useState, useEffect, useMemo } from "react";
import Toast from "@/components/Toast";
import ToolShareBar from "@/components/ToolShareBar";
import AdSenseDisplay from "@/components/AdSenseDisplay";
import { trackEvent } from "@/lib/analytics";
import {
  SecretSantaParticipant,
  SecretSantaExclusion,
  SecretSantaAssignment,
  parseParticipantLines,
  findDuplicateParticipantNames,
  disambiguateDuplicateNames,
  generateSecretSantaAssignments,
} from "@/lib/seasonal-data";
import { generateEntryId, copyToClipboard } from "@/lib/wheel-utils";
import { buildToolShareUrl } from "@/lib/share-helpers";
import {
  FiLock,
  FiEye,
  FiEyeOff,
  FiPlus,
  FiTrash2,
  FiRefreshCw,
  FiAlertTriangle,
  FiCheckCircle,
  FiCopy,
  FiCheck,
  FiShield,
  FiCalendar,
  FiDollarSign,
} from "react-icons/fi";
import { IoGiftOutline } from "react-icons/io5";

const DEFAULT_PARTICIPANTS: SecretSantaParticipant[] = [
  { id: "ss-1", name: "Alice" },
  { id: "ss-2", name: "Ben" },
  { id: "ss-3", name: "Clara" },
  { id: "ss-4", name: "David" },
  { id: "ss-5", name: "Elena" },
  { id: "ss-6", name: "Frank" },
];

export default function SecretSantaPicker() {
  const [participants, setParticipants] = useState<SecretSantaParticipant[]>(DEFAULT_PARTICIPANTS);
  const [exclusions, setExclusions] = useState<SecretSantaExclusion[]>([]);
  const [newName, setNewName] = useState("");
  const [bulkText, setBulkText] = useState("");
  const [showBulkBox, setShowBulkBox] = useState(false);
  const [pairA, setPairA] = useState<string>("");
  const [pairB, setPairB] = useState<string>("");
  const [giftBudget, setGiftBudget] = useState("$25");
  const [exchangeDate, setExchangeDate] = useState("");
  const [assignments, setAssignments] = useState<SecretSantaAssignment[] | null>(null);
  const [drawError, setDrawError] = useState<string | null>(null);

  // Confidential single-person reveal state (strictly local, non-persistent by design or cleared cleanly)
  const [pendingRevealGiverId, setPendingRevealGiverId] = useState<string | null>(null);
  const [activeRevealedId, setActiveRevealedId] = useState<string | null>(null);
  const [viewedGiverIds, setViewedGiverIds] = useState<string[]>([]);
  const [copiedSingle, setCopiedSingle] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    trackEvent("tool_open", { tool_type: "secret_santa_picker" });
  }, []);

  const duplicateNames = useMemo(
    () => findDuplicateParticipantNames(participants.map((p) => p.name)),
    [participants]
  );

  const addSingleParticipant = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setParticipants((prev) => [...prev, { id: generateEntryId(), name: trimmed }]);
    setNewName("");
    setAssignments(null);
    setDrawError(null);
  };

  const applyBulkImport = () => {
    const parsed = parseParticipantLines(bulkText);
    if (parsed.length === 0) {
      setToast({ message: "Paste at least one participant name.", type: "error" });
      return;
    }
    setParticipants(parsed.map((name) => ({ id: generateEntryId(), name })));
    setExclusions([]);
    setAssignments(null);
    setDrawError(null);
    setViewedGiverIds([]);
    setActiveRevealedId(null);
    setPendingRevealGiverId(null);
    setShowBulkBox(false);
    setBulkText("");
    setToast({ message: `Loaded ${parsed.length} participants!`, type: "success" });
  };

  const handleDisambiguateDuplicates = () => {
    const uniqueNames = disambiguateDuplicateNames(participants.map((p) => p.name));
    setParticipants((prev) =>
      prev.map((p, idx) => ({
        ...p,
        name: uniqueNames[idx] || p.name,
      }))
    );
    setDrawError(null);
    setToast({ message: "Duplicate names numbered safely!", type: "success" });
  };

  const removeParticipant = (id: string) => {
    setParticipants((prev) => prev.filter((p) => p.id !== id));
    setExclusions((prev) => prev.filter((ex) => ex.idA !== id && ex.idB !== id));
    setAssignments(null);
    setDrawError(null);
  };

  const addExclusionPair = () => {
    if (!pairA || !pairB || pairA === pairB) {
      setToast({ message: "Select two different people for an exclusion rule.", type: "error" });
      return;
    }
    const alreadyExists = exclusions.some(
      (ex) => (ex.idA === pairA && ex.idB === pairB) || (ex.idA === pairB && ex.idB === pairA)
    );
    if (alreadyExists) {
      setToast({ message: "This exclusion rule is already active.", type: "info" });
      return;
    }
    setExclusions((prev) => [...prev, { idA: pairA, idB: pairB }]);
    setAssignments(null);
    setDrawError(null);
  };

  const runSecretSantaDraw = () => {
    const result = generateSecretSantaAssignments(participants, exclusions);
    if (!result.ok) {
      setAssignments(null);
      setDrawError(result.error);
      setToast({ message: "Check the constraint alert before drawing.", type: "error" });
      return;
    }
    setAssignments(result.assignments);
    setDrawError(null);
    setViewedGiverIds([]);
    setActiveRevealedId(null);
    setPendingRevealGiverId(null);
    // Log strictly aggregate counts — NEVER log names or targets!
    trackEvent("team_generate", {
      tool_type: "secret_santa_picker",
      entry_count: participants.length,
      category: exclusions.length > 0 ? "with_exclusions" : "no_exclusions",
    });
    setToast({
      message: "Private Secret Santa draw ready! Pass device one guest at a time.",
      type: "success",
    });
  };

  const activeRevealAssignment = useMemo(() => {
    if (!assignments || !activeRevealedId) return null;
    return assignments.find((a) => a.giverId === activeRevealedId) || null;
  }, [assignments, activeRevealedId]);

  const confirmRevealForGiver = (giverId: string) => {
    setPendingRevealGiverId(null);
    setActiveRevealedId(giverId);
    setViewedGiverIds((prev) => (prev.includes(giverId) ? prev : [...prev, giverId]));
  };

  const hideAndLockReveal = () => {
    setActiveRevealedId(null);
    setPendingRevealGiverId(null);
    setCopiedSingle(false);
  };

  const copySingleAssignment = async () => {
    if (!activeRevealAssignment) return;
    const details = [
      `Secret Santa Match for ${activeRevealAssignment.giverName}:`,
      `You are buying a gift for: ${activeRevealAssignment.receiverName}`,
      giftBudget ? `Budget: ${giftBudget}` : "",
      exchangeDate ? `Exchange Date: ${exchangeDate}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const ok = await copyToClipboard(details);
    if (ok) {
      setCopiedSingle(true);
      setToast({ message: "Your personal match copied! Remember to clear clipboard if sharing this device.", type: "success" });
      setTimeout(() => setCopiedSingle(false), 2500);
    }
  };

  const participantNameById = (id: string) =>
    participants.find((p) => p.id === id)?.name || "Unknown";

  const publicInviteUrl = buildToolShareUrl("/secret-santa-name-picker");

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Compact Privacy Mode Notice */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2.5 flex items-center gap-2.5 text-xs text-emerald-950">
        <FiShield className="w-4 h-4 text-emerald-700 flex-shrink-0" />
        <p className="leading-snug">
          <strong>Local Private Mode:</strong> Matches stay strictly in your browser (zero backend,
          analytics, or leaked URLs). Pass the screen one guest at a time to reveal privately.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
        {/* LEFT COLUMN: Setup Participants, Exclusions & Event Info */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-100 p-3.5 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <IoGiftOutline className="w-5 h-5 text-red-600" />
              <span>1. Add Participants ({participants.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowBulkBox((v) => !v)}
              className="text-xs font-bold text-blue-700 hover:underline cursor-pointer"
            >
              {showBulkBox ? "Hide Bulk Paste" : "Paste Bulk List"}
            </button>
          </div>

          {showBulkBox && (
            <div className="rounded-xl bg-blue-50/70 border border-blue-200 p-3 space-y-2">
              <label htmlFor="ss-bulk" className="text-xs font-bold text-gray-800 block">
                Paste names (one per line or comma-separated):
              </label>
              <textarea
                id="ss-bulk"
                rows={4}
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={"Alice\nBen\nClara\nDavid"}
                className="w-full p-2.5 text-sm rounded-lg border border-gray-300 bg-white"
              />
              <button
                type="button"
                onClick={applyBulkImport}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                Replace List With Pasted Names
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSingleParticipant()}
              placeholder="Enter participant name..."
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl bg-white"
            />
            <button
              type="button"
              onClick={addSingleParticipant}
              className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold cursor-pointer"
            >
              <FiPlus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>

          {duplicateNames.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
              <span>
                Duplicate name detected: <strong>{duplicateNames.join(", ")}</strong>. Add initials
                or auto-number them cleanly.
              </span>
              <button
                type="button"
                onClick={handleDisambiguateDuplicates}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
              >
                Auto-Number Duplicates
              </button>
            </div>
          )}

          {participants.length < 3 && (
            <p className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              Need at least 3 participants for a genuine Secret Santa draw.
            </p>
          )}

          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
            {participants.map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-200 bg-gray-50"
              >
                <span className="text-sm font-semibold text-gray-900 truncate">
                  {idx + 1}. {p.name}
                </span>
                <button
                  type="button"
                  onClick={() => removeParticipant(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="p-1 text-gray-400 hover:text-red-600 cursor-pointer flex-shrink-0"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* 2. Exclusions (Couples / Family) */}
          <div className="pt-3 border-t border-gray-200 space-y-3">
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                2. Optional Exclusions (Couples / Family)
              </h3>
              <p className="text-xs text-gray-600">
                Prevent two people from drawing each other.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
              <select
                value={pairA}
                onChange={(e) => setPairA(e.target.value)}
                aria-label="First person in exclusion pair"
                className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white"
              >
                <option value="">Person A...</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={pairB}
                onChange={(e) => setPairB(e.target.value)}
                aria-label="Second person in exclusion pair"
                className="px-2.5 py-2 text-xs font-semibold rounded-lg border border-gray-300 bg-white"
              >
                <option value="">Person B...</option>
                {participants.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addExclusionPair}
                className="px-3.5 py-2 rounded-lg bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold cursor-pointer"
              >
                Exclude Pair
              </button>
            </div>

            {exclusions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {exclusions.map((ex) => (
                  <span
                    key={`${ex.idA}-${ex.idB}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800"
                  >
                    <span>
                      {participantNameById(ex.idA)} ≠ {participantNameById(ex.idB)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setExclusions((prev) =>
                          prev.filter((item) => !(item.idA === ex.idA && item.idB === ex.idB))
                        )
                      }
                      aria-label="Remove exclusion rule"
                      className="text-rose-700 hover:text-rose-950 font-bold cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 3. Optional Gift Budget & Exchange Date */}
          <div className="pt-3 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="ss-budget" className="text-xs font-bold text-gray-700 flex items-center gap-1 mb-1">
                <FiDollarSign className="w-3.5 h-3.5 text-emerald-700" />
                Optional Gift Budget
              </label>
              <input
                id="ss-budget"
                type="text"
                value={giftBudget}
                onChange={(e) => setGiftBudget(e.target.value)}
                placeholder="e.g. $25 or £20"
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white"
              />
            </div>
            <div>
              <label htmlFor="ss-date" className="text-xs font-bold text-gray-700 flex items-center gap-1 mb-1">
                <FiCalendar className="w-3.5 h-3.5 text-red-600" />
                Exchange Date (Optional)
              </label>
              <input
                id="ss-date"
                type="date"
                value={exchangeDate}
                onChange={(e) => setExchangeDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white"
              />
            </div>
          </div>

          {drawError && (
            <div className="rounded-xl border-2 border-red-300 bg-red-50 p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-red-900">
              <FiAlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <span>{drawError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={runSecretSantaDraw}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-emerald-700 hover:from-red-700 hover:to-emerald-800 text-white font-bold text-sm sm:text-base shadow-lg cursor-pointer flex items-center justify-center gap-2"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>{assignments ? "Generate New Secret Santa Draw" : "Draw Secret Santa Matches"}</span>
          </button>
        </div>

        {/* RIGHT COLUMN: Confidential Private Reveal Stage */}
        <div className="bg-white rounded-2xl shadow-lg border-2 border-emerald-100 p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold text-gray-900 flex items-center gap-2">
              <FiLock className="w-5 h-5 text-emerald-700" />
              <span>Private Individual Reveal</span>
            </h2>
            {assignments && (
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                {viewedGiverIds.length}/{assignments.length} revealed
              </span>
            )}
          </div>

          {!assignments ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-8 text-center space-y-2">
              <FiLock className="w-10 h-10 text-gray-400 mx-auto" />
              <p className="text-sm font-bold text-gray-800">
                No active matches visible
              </p>
              <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
                Click <strong>Draw Secret Santa Matches</strong> on the left. Every participant
                will stay locked and hidden until they tap their own card privately.
              </p>
            </div>
          ) : activeRevealAssignment ? (
            /* Single Person Active Confidential Card */
            <div className="rounded-2xl border-2 border-emerald-500 bg-gradient-to-br from-emerald-900 to-slate-900 text-white p-6 space-y-4 shadow-xl text-center">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
                <FiEye className="w-3.5 h-3.5" />
                Viewing Private Match for {activeRevealAssignment.giverName}
              </span>

              <div className="py-3 space-y-1">
                <p className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                  You Are Buying A Gift For
                </p>
                <p className="text-2xl sm:text-3xl font-black text-white">
                  {activeRevealAssignment.receiverName}
                </p>
              </div>

              {(giftBudget || exchangeDate) && (
                <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-emerald-100">
                  {giftBudget && <span>Budget: <strong>{giftBudget}</strong></span>}
                  {exchangeDate && <span>Date: <strong>{exchangeDate}</strong></span>}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="button"
                  onClick={copySingleAssignment}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  {copiedSingle ? <FiCheck className="w-4 h-4 text-emerald-300" /> : <FiCopy className="w-4 h-4" />}
                  <span>{copiedSingle ? "Match Copied!" : "Copy My Match"}</span>
                </button>
                <button
                  type="button"
                  onClick={hideAndLockReveal}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  <FiEyeOff className="w-4 h-4" />
                  <span>Hide &amp; Lock Screen</span>
                </button>
              </div>
            </div>
          ) : pendingRevealGiverId ? (
            /* Privacy confirmation gate before exposing the match */
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-6 text-center space-y-4">
              <FiLock className="w-8 h-8 text-amber-700 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-gray-900">
                  Is {participantNameById(pendingRevealGiverId)} holding the screen alone?
                </h3>
                <p className="text-xs text-gray-700">
                  Make sure no other participants can see your screen before unlocking this card.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 justify-center">
                <button
                  type="button"
                  onClick={() => confirmRevealForGiver(pendingRevealGiverId)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Yes, I am {participantNameById(pendingRevealGiverId)} — Reveal
                </button>
                <button
                  type="button"
                  onClick={() => setPendingRevealGiverId(null)}
                  className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            /* Locked Cards List */
            <div className="space-y-2.5">
              <p className="text-xs text-gray-600">
                Pass the phone or laptop around. Each person taps only their own name to unlock
                their secret giftee, then hides the screen before handing it over.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {assignments.map((a) => {
                  const seen = viewedGiverIds.includes(a.giverId);
                  return (
                    <button
                      key={a.giverId}
                      type="button"
                      onClick={() => setPendingRevealGiverId(a.giverId)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                        seen
                          ? "bg-emerald-50/70 border-emerald-200 hover:border-emerald-400"
                          : "bg-gray-50 border-gray-200 hover:border-red-400 hover:bg-red-50/30"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-gray-900 text-sm block truncate">
                          {a.giverName}
                        </span>
                        <span className="text-[11px] text-gray-600">
                          {seen ? "Viewed (tap to check)" : "Tap to view match"}
                        </span>
                      </div>
                      {seen ? (
                        <FiCheckCircle className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                      ) : (
                        <FiLock className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Privacy-safe Share Bar — shares ONLY the blank tool URL, never matches */}
          <ToolShareBar
            toolType="secret_santa_picker"
            shareUrl={publicInviteUrl}
            shareTitle="Free Private Secret Santa Name Picker"
            resultText="Run a fair local Secret Santa draw with exclusion rules on SpinPickOnline:"
            privacyNotice="Privacy Guard: Share links never include participant names or confidential Secret Santa assignments. Only the public tool link is shared."
            onFeedback={(msg, type) => setToast({ message: msg, type: type || "info" })}
          />
        </div>
      </div>

      <div className="hidden lg:block w-full max-w-3xl mx-auto pt-4">
        <AdSenseDisplay slotId="6084518347" />
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
