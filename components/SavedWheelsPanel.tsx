"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SavedWheel, RecentWheelEntry } from "@/lib/types";
import {
  getSavedWheels,
  deleteSavedWheel,
  restoreSavedWheel,
  duplicateSavedWheel,
  getRecentWheels,
  clearRecentWheels,
} from "@/lib/wheel-utils";
import { getEntryCountBucket, trackEvent } from "@/lib/analytics";
import {
  FiSave,
  FiTrash2,
  FiEdit2,
  FiCheckCircle,
  FiX,
  FiFolder,
  FiCopy,
  FiClock,
  FiRotateCcw,
} from "react-icons/fi";
import Toast from "./Toast";

export default function SavedWheelsPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [wheels, setWheels] = useState<SavedWheel[]>([]);
  const [recentWheels, setRecentWheels] = useState<RecentWheelEntry[]>([]);
  const [lastDeleted, setLastDeleted] = useState<SavedWheel | null>(null);
  const [saveName, setSaveName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);

  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const refreshAll = () => {
    setWheels(getSavedWheels());
    setRecentWheels(getRecentWheels());
  };

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    if (isOpen) refreshAll();
  }, [isOpen]);

  useEffect(() => {
    const handleWheelsUpdated = () => refreshAll();
    window.addEventListener("wheelsUpdated", handleWheelsUpdated);
    return () => window.removeEventListener("wheelsUpdated", handleWheelsUpdated);
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  const handleSave = () => {
    const name = saveName.trim();
    if (!name) {
      setToast({ message: "Please enter a name for your wheel", type: "error" });
      return;
    }

    window.dispatchEvent(new CustomEvent("requestSaveWheel", { detail: { name } }));
    setIsSaving(false);
    setSaveName("");
  };

  const handleLoad = (wheel: SavedWheel) => {
    window.dispatchEvent(new CustomEvent("requestLoadWheel", { detail: { wheel } }));
    setIsOpen(false);
  };

  const handleDuplicate = (wheel: SavedWheel) => {
    const cloned = duplicateSavedWheel(wheel.id);
    if (cloned) {
      refreshAll();
      trackEvent("wheel_duplicated", {
        source_surface: "saved_wheels_panel",
        entry_count_bucket: getEntryCountBucket(cloned.entries.length),
      });
      setToast({ message: `Created "${cloned.name}"`, type: "success" });
    } else {
      setToast({ message: "Maximum 15 saved wheels reached.", type: "error" });
    }
  };

  const handleDelete = (id: string, name: string) => {
    const removed = deleteSavedWheel(id);
    setLastDeleted(removed);
    refreshAll();
    setToast({ message: `"${name}" deleted — use Undo below to restore`, type: "info" });
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;
    if (restoreSavedWheel(lastDeleted)) {
      refreshAll();
      setToast({ message: `Restored "${lastDeleted.name}"`, type: "success" });
      setLastDeleted(null);
    }
  };

  const handleRename = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setToast({ message: "Wheel name cannot be empty", type: "info" });
      return;
    }
    const wheel = wheels.find((w) => w.id === id);
    if (wheel) {
      window.dispatchEvent(new CustomEvent("requestRenameWheel", { detail: { id, newName: trimmed } }));
      setEditingId(null);
      setEditName("");
    }
  };

  const handleUpdate = (wheel: SavedWheel) => {
    window.dispatchEvent(new CustomEvent("requestUpdateWheel", { detail: { wheel } }));
  };

  const handleClearRecents = () => {
    clearRecentWheels();
    refreshAll();
    setToast({ message: "Recent wheel history cleared", type: "info" });
  };

  return (
    <>
      <div className="relative" ref={panelRef}>
        {/* Toggle Button (44px accessible target) */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-center px-2.5 lg:px-3 lg:py-2 lg:gap-1.5 lg:bg-gray-100 lg:hover:bg-gray-200 text-gray-700 hover:text-blue-600 lg:hover:text-gray-900 rounded-full transition-colors cursor-pointer relative text-sm font-semibold"
          title="My Saved & Recent Wheels"
          aria-label="Open saved and recent wheels"
          aria-expanded={isOpen}
        >
          <FiFolder className="w-[20px] h-[20px] lg:w-4 lg:h-4 lg:text-blue-600" />
          <span className="hidden lg:inline">Save</span>
          {wheels.length > 0 && (
            <span className="absolute top-0.5 right-0.5 lg:-top-1 lg:-right-1 bg-blue-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white">
              {wheels.length}
            </span>
          )}
        </button>

        {/* Panel Dropdown */}
        {isOpen && (
          <div
            role="dialog"
            aria-label="Saved and recent wheels"
            className="fixed right-3 top-16 w-[calc(100vw-1.5rem)] max-w-[360px] sm:absolute sm:right-0 sm:top-full sm:mt-3 sm:w-[360px] bg-white rounded-xl shadow-2xl border border-gray-200 z-[60] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 border-b border-gray-100">
              <h3 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                <FiFolder className="w-4 h-4 text-blue-600" />
                My Saved Wheels
                <span className="text-xs text-gray-500 font-normal">({wheels.length}/15)</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close saved wheels panel"
                className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-gray-500 hover:text-gray-800 cursor-pointer p-1 rounded-lg"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            {/* Save Current Wheel */}
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              {isSaving ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={saveName}
                    onChange={(e) => setSaveName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSave()}
                    placeholder="Name this wheel..."
                    className="flex-1 min-w-0 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                    maxLength={40}
                  />
                  <button
                    type="button"
                    onClick={handleSave}
                    aria-label="Confirm save wheel"
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <FiCheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsSaving(false);
                      setSaveName("");
                    }}
                    aria-label="Cancel save"
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center flex-shrink-0 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors cursor-pointer"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsSaving(true)}
                  className="w-full min-h-[42px] flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-sm cursor-pointer active:scale-[0.98]"
                >
                  <FiSave className="w-4 h-4" />
                  Save Current Wheel
                </button>
              )}

              {lastDeleted && (
                <div className="mt-2 flex items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-xs">
                  <span className="truncate text-amber-900">Removed &ldquo;{lastDeleted.name}&rdquo;</span>
                  <button
                    type="button"
                    onClick={handleUndoDelete}
                    className="font-bold text-amber-800 hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <FiRotateCcw className="w-3 h-3" />
                    Undo
                  </button>
                </div>
              )}
            </div>

            {/* Saved Wheels List */}
            <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
              {wheels.length === 0 ? (
                <div className="px-4 py-7 text-center">
                  <FiFolder className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-600">No saved wheels yet</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Save your custom wheel to reuse it anytime!
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {wheels.map((wheel) => (
                    <div
                      key={wheel.id}
                      className="group px-4 py-3 hover:bg-blue-50/50 transition-colors flex flex-col justify-center"
                    >
                      {editingId === wheel.id ? (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleRename(wheel.id)}
                            className="flex-1 min-w-0 px-2 py-1.5 text-sm border border-gray-300 rounded"
                            autoFocus
                            maxLength={40}
                          />
                          <button
                            type="button"
                            onClick={() => handleRename(wheel.id)}
                            aria-label="Save name"
                            className="text-green-600 hover:text-green-700 cursor-pointer p-1.5"
                          >
                            <FiCheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditName("");
                            }}
                            aria-label="Cancel rename"
                            className="text-gray-500 hover:text-gray-700 cursor-pointer p-1.5"
                          >
                            <FiX className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleLoad(wheel)}
                            className="flex-1 text-left cursor-pointer overflow-hidden"
                          >
                            <p className="text-sm font-bold text-gray-800 group-hover:text-blue-700 transition-colors truncate">
                              {wheel.name}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {wheel.entries.length} entries
                              {wheel.results.length > 0 && ` · ${wheel.results.length} spins`}
                            </p>
                          </button>

                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleUpdate(wheel)}
                              title="Update with current wheel"
                              aria-label={`Update ${wheel.name}`}
                              className="p-2 text-blue-600 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                            >
                              <FiSave className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(wheel)}
                              title="Duplicate wheel"
                              aria-label={`Duplicate ${wheel.name}`}
                              className="p-2 text-indigo-600 hover:bg-indigo-100 rounded transition-colors cursor-pointer"
                            >
                              <FiCopy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(wheel.id);
                                setEditName(wheel.name);
                              }}
                              title="Rename"
                              aria-label={`Rename ${wheel.name}`}
                              className="p-2 text-gray-500 hover:text-gray-800 hover:bg-gray-200 rounded transition-colors cursor-pointer"
                            >
                              <FiEdit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(wheel.id, wheel.name)}
                              title="Delete"
                              aria-label={`Delete ${wheel.name}`}
                              className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            >
                              <FiTrash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Recently Used Section for Returning Visitors */}
              {recentWheels.length > 0 && (
                <div className="border-t border-gray-200 bg-gray-50/70 px-4 py-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-gray-600 flex items-center gap-1.5">
                      <FiClock className="w-3 h-3 text-blue-600" />
                      Recent Wheels
                    </span>
                    <button
                      type="button"
                      onClick={handleClearRecents}
                      className="text-[11px] font-semibold text-gray-500 hover:text-red-600 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {recentWheels.slice(0, 4).map((recent) => (
                      <Link
                        key={recent.storageKey}
                        href={recent.path}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white border border-gray-200 hover:border-blue-400 text-xs transition-colors"
                      >
                        <span className="font-semibold text-gray-800 truncate">{recent.name}</span>
                        <span className="text-[11px] text-gray-500 shrink-0">{recent.entryCount} items</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </>
  );
}
