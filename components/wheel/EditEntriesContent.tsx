"use client";

import { useState, useMemo, useEffect, type ClipboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { WheelEntry } from "@/lib/types";
import { WheelUILabels } from "@/lib/wheel-locales";
import { getEntryWeight } from "@/lib/wheel-utils";
import {
  FiPlus,
  FiShuffle,
  FiMoreHorizontal,
  FiX,
  FiSearch,
  FiList,
  FiFileText,
  FiRotateCcw,
  FiTrash2,
  FiArrowUp,
  FiArrowDown,
  FiChevronDown,
  FiCheck,
} from "react-icons/fi";

const WEIGHT_OPTIONS = [1, 2, 3, 5, 10] as const;

interface EditEntriesContentProps {
  entries: WheelEntry[];
  wheelName: string;
  showWheelNameInput?: boolean;
  storageKey: string;
  ui: WheelUILabels;
  newEntry: string;
  newEntryInputRef?: RefObject<HTMLInputElement | null>;
  inputMode: "list" | "text";
  rawText: string;
  sortDirection: "asc" | "desc" | null;
  entryFilter: string;
  showAllEntries: boolean;
  showClearAll?: boolean;
  removedCount: number;
  satOutIds: string[];
  onWheelNameChange: (name: string) => void;
  onNewEntryChange: (value: string) => void;
  onAddEntry: () => void;
  onNewEntryPaste: (e: ClipboardEvent<HTMLInputElement>) => void;
  onToggleInputMode: (mode: "list" | "text") => void;
  onRawTextChange: (text: string) => void;
  onRawTextBlur: () => void;
  onOpenBulkModal: () => void;
  onShuffle: () => void;
  onSort: () => void;
  onReset: () => void;
  onClearAll: () => void;
  onEntryFilterChange: (q: string) => void;
  onShowAllEntries: () => void;
  onUpdateLabel: (index: number, label: string) => void;
  onUpdateColor: (index: number, color: string) => void;
  onUpdateWeight: (index: number, weight: number) => void;
  onRemoveEntry: (id: string) => void;
  onUndoLastRemoved: () => void;
  onRestoreAllRemoved: () => void;
}

export default function EditEntriesContent({
  entries,
  wheelName,
  showWheelNameInput = true,
  storageKey,
  ui,
  newEntry,
  newEntryInputRef,
  inputMode,
  rawText,
  sortDirection,
  entryFilter,
  showAllEntries,
  showClearAll = false,
  removedCount,
  satOutIds,
  onWheelNameChange,
  onNewEntryChange,
  onAddEntry,
  onNewEntryPaste,
  onToggleInputMode,
  onRawTextChange,
  onRawTextBlur,
  onOpenBulkModal,
  onShuffle,
  onSort,
  onReset,
  onClearAll,
  onEntryFilterChange,
  onShowAllEntries,
  onUpdateLabel,
  onUpdateColor,
  onUpdateWeight,
  onRemoveEntry,
  onUndoLastRemoved,
  onRestoreAllRemoved,
}: EditEntriesContentProps) {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [editingDraft, setEditingDraft] = useState<{ id: string; text: string } | null>(null);
  const [openWeightMenu, setOpenWeightMenu] = useState<{
    entryId: string;
    originalIndex: number;
    top: number;
    left: number;
    customValue: string;
  } | null>(null);

  useEffect(() => {
    if (!openWeightMenu) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenWeightMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openWeightMenu]);

  const applyCustomWeightFromMenu = () => {
    if (!openWeightMenu) return;
    const parsed = Number.parseInt(openWeightMenu.customValue, 10);
    if (Number.isFinite(parsed) && parsed >= 1) {
      onUpdateWeight(openWeightMenu.originalIndex, Math.min(100, Math.round(parsed)));
    }
    setOpenWeightMenu(null);
  };

  const totalWeight = useMemo(
    () => entries.reduce((sum, entry) => sum + getEntryWeight(entry), 0),
    [entries]
  );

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
    <div className="space-y-2.5 sm:space-y-3.5">
      {/* Wheel Name */}
      {showWheelNameInput && (
        <div>
          <label
            htmlFor={`${storageKey}-wheelName`}
            className="text-xs font-semibold text-[#59627B] block mb-1"
          >
            {ui.wheelNameLabel}
          </label>
          <input
            id={`${storageKey}-wheelName`}
            name="wheelName"
            type="text"
            value={wheelName}
            onChange={(e) => onWheelNameChange(e.target.value)}
            placeholder={ui.wheelNamePlaceholder}
            className="w-full min-h-[42px] px-3 py-2 text-base sm:text-sm bg-white border border-[#E4E8F2] rounded-xl text-[#10132E] focus:border-[#245BFF]"
          />
        </div>
      )}

      {/* Universal Type or Paste Input */}
      {inputMode === "list" && (
        <div className="flex gap-2">
          <input
            ref={newEntryInputRef}
            id={`${storageKey}-newEntry`}
            name="newEntry"
            type="text"
            value={newEntry}
            onChange={(e) => onNewEntryChange(e.target.value)}
            onPaste={onNewEntryPaste}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                onAddEntry();
              }
            }}
            placeholder={ui.typeOrPastePlaceholder}
            aria-label={ui.addNewEntry}
            className="flex-1 min-w-0 min-h-[40px] sm:min-h-[44px] px-3 sm:px-3.5 py-1.5 sm:py-2 text-[13px] sm:text-sm bg-white border border-[#E4E8F2] lg:rounded-xl rounded-lg text-[#10132E] placeholder-[#59627B] focus:border-[#245BFF]"
          />
          <button
            type="button"
            onClick={onAddEntry}
            aria-label={ui.addBtn}
            title={ui.addBtn}
            className="min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 lg:rounded-xl rounded-lg bg-[#245BFF] hover:brightness-95 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 shrink-0 cursor-pointer transition-all active:scale-95 shadow-xs whitespace-nowrap"
          >
            <FiPlus className="w-4 h-4 shrink-0" />
            <span>{ui.addBtn}</span>
          </button>
        </div>
      )}

      {/* Action Toolbar: Shuffle | A-Z | Bulk Add | Reset | More Menu (single compact row on mobile) */}
      <div className="relative flex items-center justify-between gap-1 pb-1 border-b border-[#E4E8F2]">
        <div className="flex items-center gap-0.5 sm:gap-1 min-w-0">
          <button
            type="button"
            onClick={onShuffle}
            disabled={entries.length < 2}
            className="min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-[#10132E] hover:bg-[#F7F8FC] disabled:opacity-45 inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FiShuffle className="w-3.5 h-3.5 text-[#59627B] shrink-0" />
            <span>{ui.shuffle}</span>
          </button>
          <span className="h-3.5 sm:h-4 w-px bg-[#E4E8F2] shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={onSort}
            disabled={entries.length < 2}
            className={`min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap ${sortDirection ? "text-[#245BFF] bg-[#245BFF]/5" : "text-[#10132E] hover:bg-[#F7F8FC]"
              } disabled:opacity-45`}
          >
            {sortDirection === "asc" ? (
              <FiArrowDown className="w-3.5 h-3.5 text-[#245BFF] shrink-0" />
            ) : (
              <FiArrowUp className="w-3.5 h-3.5 text-[#59627B] shrink-0" />
            )}
            <span>{sortDirection === "asc" ? ui.sortDesc : ui.sortAsc}</span>
          </button>
          <span className="h-3.5 sm:h-4 w-px bg-[#E4E8F2] shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={onOpenBulkModal}
            className="min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-[#10132E] hover:bg-[#F7F8FC] inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FiList className="w-3.5 h-3.5 shrink-0" />
            <span>{ui.bulkAdd}</span>
          </button>
          <span className="h-3.5 sm:h-4 w-px bg-[#E4E8F2] shrink-0" aria-hidden="true" />
          <button
            type="button"
            onClick={onReset}
            title={ui.reset}
            aria-label={ui.reset}
            className="min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold text-[#10132E] hover:bg-[#F7F8FC] inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FiRotateCcw className="w-3.5 h-3.5 text-[#59627B] shrink-0" />
            <span className="sm:block hidden">{ui.reset}</span>
          </button>
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setMoreMenuOpen((v) => !v)}
            aria-expanded={moreMenuOpen}
            aria-haspopup="menu"
            aria-label={ui.moreActionsLabel}
            className="min-w-[32px] sm:min-w-[38px] min-h-[32px] sm:min-h-[38px] px-1.5 sm:px-2 rounded-lg text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] inline-flex items-center justify-center cursor-pointer"
          >
            <FiMoreHorizontal className="w-4 h-4" />
          </button>

          {moreMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-20"
                onClick={() => setMoreMenuOpen(false)}
                aria-hidden="true"
              />
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 w-48 bg-white rounded-xl border border-[#E4E8F2] shadow-xl py-1 z-30"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleInputMode(inputMode === "list" ? "text" : "list");
                    setMoreMenuOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-medium text-[#10132E] hover:bg-[#F7F8FC] flex items-center gap-2 cursor-pointer"
                >
                  {inputMode === "list" ? (
                    <>
                      <FiFileText className="w-3.5 h-3.5 text-[#59627B]" />
                      <span>{ui.textMode}</span>
                    </>
                  ) : (
                    <>
                      <FiList className="w-3.5 h-3.5 text-[#59627B]" />
                      <span>{ui.listMode}</span>
                    </>
                  )}
                </button>
                {(showClearAll || entries.length > 0) && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onClearAll();
                      setMoreMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-[#DC2626] hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                    <span>{ui.clearAll}</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Paste Text Mode vs Editable Rows */}
      {inputMode === "text" ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`${storageKey}-multiline`} className="text-xs font-semibold text-[#59627B]">
              {ui.pasteHint}
            </label>
            <button
              type="button"
              onClick={() => onToggleInputMode("list")}
              className="text-xs font-semibold text-[#245BFF] hover:underline cursor-pointer"
            >
              {ui.listMode}
            </button>
          </div>
          <textarea
            id={`${storageKey}-multiline`}
            name="bulkEntries"
            value={rawText}
            onChange={(e) => onRawTextChange(e.target.value)}
            onBlur={onRawTextBlur}
            rows={8}
            placeholder={"Alice\nBob *2\nCharlie\nDiana"}
            className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-[#E4E8F2] rounded-xl focus:border-[#245BFF] font-mono leading-relaxed bg-[#F7F8FC] text-[#10132E]"
          />
        </div>
      ) : entries.length > 0 ? (
        <div className="space-y-1 sm:space-y-2">
          {entries.length > 40 && (
            <div className="relative">
              <FiSearch className="w-3.5 h-3.5 text-[#59627B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={entryFilter}
                onChange={(e) => onEntryFilterChange(e.target.value)}
                placeholder={ui.filterEntriesPlaceholder}
                aria-label={ui.filterEntriesPlaceholder}
                className="w-full pl-8 pr-3 py-1.5 text-sm sm:text-xs bg-[#F7F8FC] border border-[#E4E8F2] rounded-xl focus:border-[#245BFF]"
              />
            </div>
          )}

          {/* Column Headers */}
          <div className="flex items-center justify-between px-1 text-[11px] font-semibold text-[#59627B]">
            <span className="pl-7 sm:pl-8">{ui.columnNameHeader}</span>
            <span className="pr-10">{ui.columnChanceHeader}</span>
          </div>

          <div
            className="max-h-[250px] sm:max-h-[300px] overflow-y-auto space-y-1 sm:space-y-1.5 pr-1 custom-scrollbar"
            onScroll={() => {
              if (openWeightMenu) setOpenWeightMenu(null);
            }}
          >
            {displayedEntryItems.items.map(({ entry, originalIndex }) => {
              const currentWeight = getEntryWeight(entry);
              const pct = totalWeight > 0 ? Math.round((currentWeight / totalWeight) * 100) : 0;
              const isSittingOut = satOutIds.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className={`flex items-center gap-2 rounded-xl px-1 py-0.5 ${isSittingOut ? "opacity-50" : ""
                    }`}
                >
                  {/* Circular Color Picker Swatch */}
                  <label
                    className="relative w-5 h-5 sm:w-6 sm:h-6 rounded-full border border-black/10 shrink-0 cursor-pointer overflow-hidden shadow-2xs"
                    style={{ backgroundColor: entry.color }}
                    title="Change slice color"
                  >
                    <input
                      type="color"
                      value={entry.color}
                      onChange={(e) => onUpdateColor(originalIndex, e.target.value)}
                      aria-label={`Color for ${entry.label}`}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                    />
                  </label>

                  {/* Direct Inline Editable Input (buffered while focused for low INP & blank-label safety) */}
                  <input
                    type="text"
                    value={editingDraft && editingDraft.id === entry.id ? editingDraft.text : entry.label}
                    onFocus={() => setEditingDraft({ id: entry.id, text: entry.label })}
                    onChange={(e) => setEditingDraft({ id: entry.id, text: e.target.value })}
                    onBlur={() => {
                      if (editingDraft && editingDraft.id === entry.id) {
                        const trimmed = editingDraft.text.trim();
                        if (trimmed && trimmed !== entry.label) {
                          onUpdateLabel(originalIndex, trimmed);
                        }
                        setEditingDraft(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        (e.currentTarget as HTMLInputElement).blur();
                      } else if (e.key === "Escape") {
                        setEditingDraft(null);
                        (e.currentTarget as HTMLInputElement).blur();
                      }
                    }}
                    aria-label={`${ui.editLabel} ${entry.label}`}
                    className="flex-1 min-w-0 min-h-[34px] sm:min-h-[38px] px-2.5 py-1 sm:py-1.5 text-[13px] sm:text-sm font-medium text-[#10132E] bg-white border border-[#E4E8F2] hover:border-[#C7D2FE] focus:border-[#245BFF] rounded-xl transition-colors"
                  />

                  {/* Styled Chance / Weight Popover Trigger */}
                  <button
                    type="button"
                    onClick={(e) => {
                      if (openWeightMenu?.entryId === entry.id) {
                        setOpenWeightMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const menuW = 220;
                      const estH = 305;
                      const left = Math.max(
                        8,
                        Math.min(rect.right - menuW, window.innerWidth - menuW - 8)
                      );
                      const fitsBelow = window.innerHeight - rect.bottom >= estH + 8;
                      const top = fitsBelow ? rect.bottom + 6 : Math.max(8, rect.top - estH - 6);
                      setOpenWeightMenu({
                        entryId: entry.id,
                        originalIndex,
                        top,
                        left,
                        customValue: String(currentWeight),
                      });
                    }}
                    aria-haspopup="dialog"
                    aria-expanded={openWeightMenu?.entryId === entry.id}
                    aria-label={`${ui.weightLabel} for ${entry.label}`}
                    title={`${ui.weightLabel}: ${currentWeight}x (${pct}%)`}
                    className={`min-h-[34px] sm:min-h-[38px] px-2.5 py-1 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap ${openWeightMenu?.entryId === entry.id
                      ? "border-[#245BFF] bg-[#245BFF]/5 text-[#245BFF]"
                      : currentWeight > 1
                        ? "border-[#245BFF]/40 bg-[#245BFF]/5 text-[#245BFF] hover:border-[#245BFF]"
                        : "border-[#E4E8F2] bg-white text-[#10132E] hover:border-[#C7D2FE]"
                      }`}
                  >
                    <span>
                      {pct}%{currentWeight > 1 ? ` (${currentWeight}x)` : ""}
                    </span>
                    <FiChevronDown
                      className={`w-3.5 h-3.5 opacity-75 transition-transform ${openWeightMenu?.entryId === entry.id ? "rotate-180 text-[#245BFF]" : ""
                        }`}
                    />
                  </button>

                  {/* Remove row button */}
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    aria-label={`${ui.removeLabel} ${entry.label}`}
                    className="min-w-[32px] min-h-[34px] sm:min-w-[34px] sm:min-h-[38px] inline-flex items-center justify-center rounded-lg text-[#59627B] hover:text-[#DC2626] hover:bg-red-50 cursor-pointer shrink-0 transition-colors"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>

          {displayedEntryItems.truncated && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#59627B] bg-[#F7F8FC] px-3 py-2 rounded-xl border border-[#E4E8F2]">
              <span>
                {ui.showingSubsetNotice(displayedEntryItems.items.length, displayedEntryItems.totalFiltered)}
              </span>
              <button
                type="button"
                onClick={onShowAllEntries}
                className="font-semibold text-[#245BFF] hover:underline cursor-pointer"
              >
                {ui.showAllBtn}
              </button>
            </div>
          )}

          <p className="text-xs text-[#59627B]">{ui.tapColorChanceHint}</p>
        </div>
      ) : (
        <div className="text-center py-8 px-4 bg-[#F7F8FC] rounded-xl border border-dashed border-[#CBD5E1]">
          <p className="text-sm font-semibold text-[#10132E]">{ui.noResultsTitle}</p>
          <p className="text-xs text-[#59627B] mt-1">{ui.emptyEntryToast}</p>
        </div>
      )}

      {/* Undo removed chip when entries have been knocked out */}
      {removedCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs">
          <span className="font-semibold text-amber-900">
            -{removedCount} · {ui.itemsCount(entries.length)}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onUndoLastRemoved}
              className="px-2.5 py-1 bg-white border border-amber-300 rounded-lg font-semibold text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              {ui.undoRemoved}
            </button>
            {removedCount > 1 && (
              <button
                type="button"
                onClick={onRestoreAllRemoved}
                className="px-2.5 py-1 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 cursor-pointer"
              >
                {ui.reset}
              </button>
            )}
          </div>
        </div>
      )}
      {/* Portaled Custom Chance / Weight Popover */}
      {openWeightMenu &&
        typeof document !== "undefined" &&
        (() => {
          const activeEntry = entries[openWeightMenu.originalIndex];
          if (!activeEntry) return null;
          const activeWeight = getEntryWeight(activeEntry);
          const parsedCustom = Number.parseInt(openWeightMenu.customValue, 10);
          const validCustom =
            Number.isFinite(parsedCustom) && parsedCustom >= 1
              ? Math.min(100, Math.round(parsedCustom))
              : null;
          const customTotal = validCustom ? totalWeight - activeWeight + validCustom : 0;
          const customPct = validCustom && customTotal > 0 ? Math.round((validCustom / customTotal) * 100) : null;

          return createPortal(
            <>
              <div
                className="fixed inset-0 z-[94]"
                onClick={() => setOpenWeightMenu(null)}
                aria-hidden="true"
              />
              <div
                role="dialog"
                aria-modal="false"
                aria-label={`${ui.weightLabel} - ${activeEntry.label}`}
                style={{ top: openWeightMenu.top, left: openWeightMenu.left }}
                className="fixed z-[95] w-[220px] rounded-2xl bg-white border border-[#E4E8F2] shadow-2xl p-2 dropdown-animate"
              >
                <div className="space-y-0.5">
                  {WEIGHT_OPTIONS.map((wOpt) => {
                    const projectedTotal = totalWeight - activeWeight + wOpt;
                    const projectedPct =
                      projectedTotal > 0 ? Math.round((wOpt / projectedTotal) * 100) : 0;
                    const isSelected = activeWeight === wOpt;
                    return (
                      <button
                        key={wOpt}
                        type="button"
                        onClick={() => {
                          onUpdateWeight(openWeightMenu.originalIndex, wOpt);
                          setOpenWeightMenu(null);
                        }}
                        className={`w-full px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${isSelected
                          ? "bg-[#245BFF]/10 text-[#245BFF]"
                          : "text-[#10132E] hover:bg-[#F7F8FC]"
                          }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="w-3.5 inline-flex items-center justify-center">
                            {isSelected && <FiCheck className="w-3.5 h-3.5 text-[#245BFF]" />}
                          </span>
                          <span>{wOpt}x</span>
                        </span>
                        <span className={isSelected ? "text-[#245BFF]" : "text-[#59627B]"}>
                          {projectedPct}%
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 pt-2 border-t border-[#E4E8F2] space-y-1.5 px-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`${storageKey}-custom-weight`}
                      className="text-[11px] font-semibold text-[#59627B]"
                    >
                      {ui.customWeightLabel}
                    </label>
                    {customPct !== null && (
                      <span className="text-[11px] font-bold text-[#245BFF]">{customPct}%</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      id={`${storageKey}-custom-weight`}
                      type="number"
                      min={1}
                      max={100}
                      step={1}
                      inputMode="numeric"
                      value={openWeightMenu.customValue}
                      onChange={(e) =>
                        setOpenWeightMenu((prev) =>
                          prev ? { ...prev, customValue: e.target.value } : prev
                        )
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          applyCustomWeightFromMenu();
                        }
                      }}
                      className="flex-1 min-w-0 min-h-[34px] px-2.5 py-1 text-base sm:text-xs font-semibold text-[#10132E] bg-[#F7F8FC] border border-[#E4E8F2] focus:border-[#245BFF] rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={applyCustomWeightFromMenu}
                      disabled={!validCustom}
                      aria-label={ui.confirmBtn}
                      className="min-h-[34px] px-3 rounded-xl bg-[#245BFF] hover:brightness-95 disabled:opacity-45 text-white text-xs font-bold inline-flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <FiCheck className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>,
            document.body
          );
        })()}
    </div>
  );
}
