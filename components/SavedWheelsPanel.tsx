"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import WheelThumbnailSvg from "@/components/wheel/WheelThumbnailSvg";
import Toast from "@/components/Toast";
import {
  FiBookmark,
  FiTrash2,
  FiEdit2,
  FiCheckCircle,
  FiX,
  FiCopy,
  FiMoreHorizontal,
  FiRefreshCw,
  FiRotateCcw,
} from "react-icons/fi";

export const PENDING_LOAD_WHEEL_STORAGE_KEY = "spinpick_pending_load_wheel_id";

export default function SavedWheelsPanel() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"saved" | "recent">("saved");
  const [wheels, setWheels] = useState<SavedWheel[]>([]);
  const [recentWheels, setRecentWheels] = useState<RecentWheelEntry[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
    action?: { label: string; onClick: () => void };
  } | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const refreshAll = () => {
    setWheels(getSavedWheels());
    setRecentWheels(getRecentWheels());
  };

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    if (isOpen) {
      refreshAll();
      setMenuOpenId(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleWheelsUpdated = () => refreshAll();
    const handleOpenDrawer = () => setIsOpen(true);
    const handleOpenSaveFlow = () => {
      setActiveTab("saved");
      setIsOpen(true);
      setIsSaving(true);
    };
    window.addEventListener("wheelsUpdated", handleWheelsUpdated);
    window.addEventListener("openMyWheelsDrawer", handleOpenDrawer);
    window.addEventListener("openMyWheelsSave", handleOpenSaveFlow);
    return () => {
      window.removeEventListener("wheelsUpdated", handleWheelsUpdated);
      window.removeEventListener("openMyWheelsDrawer", handleOpenDrawer);
      window.removeEventListener("openMyWheelsSave", handleOpenSaveFlow);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (menuOpenId) {
          setMenuOpenId(null);
        } else {
          setIsOpen(false);
        }
      }
    };

    const handleDocClick = () => setMenuOpenId(null);

    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleEscape);
      document.addEventListener("click", handleDocClick);
    } else {
      document.body.style.overflow = "";
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    }

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("click", handleDocClick);
    };
  }, [isOpen, menuOpenId]);

  const hasActiveWheelWorkspace = () =>
    typeof document !== "undefined" &&
    Boolean(document.querySelector('[data-spinpick-wheel-workspace="true"]'));

  const handleSave = () => {
    const name = saveName.trim();
    if (!name) {
      setToast({ message: "Please enter a name for your wheel", type: "error" });
      return;
    }
    if (!hasActiveWheelWorkspace()) {
      setToast({
        message: "Open a wheel editor first to save its list.",
        type: "info",
        action: {
          label: "Open wheel",
          onClick: () => {
            setIsOpen(false);
            router.push("/wheel");
          },
        },
      });
      return;
    }
    window.dispatchEvent(new CustomEvent("requestSaveWheel", { detail: { name } }));
    setIsSaving(false);
    setSaveName("");
  };

  const handleLoad = (wheel: SavedWheel) => {
    if (hasActiveWheelWorkspace()) {
      window.dispatchEvent(new CustomEvent("requestLoadWheel", { detail: { wheel } }));
      setIsOpen(false);
    } else {
      try {
        sessionStorage.setItem(PENDING_LOAD_WHEEL_STORAGE_KEY, wheel.id);
      } catch {
        // ignore storage restriction
      }
      setIsOpen(false);
      router.push("/wheel");
    }
  };

  const handleDuplicate = (wheel: SavedWheel) => {
    setMenuOpenId(null);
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
    setMenuOpenId(null);
    const removed = deleteSavedWheel(id);
    refreshAll();
    if (!removed) return;
    setToast({
      message: `Deleted "${name}"`,
      type: "info",
      action: {
        label: "Undo",
        onClick: () => {
          if (restoreSavedWheel(removed)) {
            refreshAll();
            setToast({ message: `Restored "${removed.name}"`, type: "success" });
          }
        },
      },
    });
  };

  const handleRename = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      setToast({ message: "Wheel name cannot be empty", type: "info" });
      return;
    }
    const wheel = wheels.find((w) => w.id === id);
    if (wheel) {
      if (hasActiveWheelWorkspace()) {
        window.dispatchEvent(new CustomEvent("requestRenameWheel", { detail: { id, newName: trimmed } }));
      } else {
        restoreSavedWheel({ ...wheel, name: trimmed, updatedAt: new Date().toISOString() });
        refreshAll();
      }
      setEditingId(null);
      setEditName("");
    }
  };

  const handleUpdate = (wheel: SavedWheel) => {
    setMenuOpenId(null);
    if (!hasActiveWheelWorkspace()) {
      setToast({ message: "Open a wheel editor to update this saved wheel.", type: "info" });
      return;
    }
    window.dispatchEvent(new CustomEvent("requestUpdateWheel", { detail: { wheel } }));
  };

  const handleClearRecents = () => {
    clearRecentWheels();
    refreshAll();
    setToast({ message: "Recent history cleared", type: "info" });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="min-w-[40px] min-h-[44px] inline-flex items-center justify-center gap-1.5 px-2 lg:px-3 py-2 rounded-xl text-sm font-semibold text-[#10132E] hover:bg-[#F7F8FC] hover:text-[#245BFF] transition-colors cursor-pointer relative whitespace-nowrap"
        title="My saved & recent wheels"
        aria-label={`Open My wheels (${wheels.length} saved)`}
        aria-expanded={isOpen}
      >
        <span className="relative inline-flex items-center justify-center">
          <FiBookmark className="w-[18px] h-[18px] text-[#10132E] lg:text-[#59627B] shrink-0" />
          {wheels.length > 0 && (
            <span className="lg:hidden absolute -top-1.5 -right-2 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-[#245BFF] text-white text-[10px] font-bold leading-none ring-2 ring-white">
              {wheels.length}
            </span>
          )}
        </span>
        <span className="hidden lg:inline">My wheels</span>
        {wheels.length > 0 && (
          <span className="hidden lg:inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#245BFF]/10 text-[#245BFF] text-[10px] font-bold">
            {wheels.length}
          </span>
        )}
      </button>

      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              className="fixed inset-0 bg-[#10132E]/40 backdrop-blur-[2px] z-[75] animate-fade-in"
              onClick={() => setIsOpen(false)}
              aria-hidden="true"
            />

            <aside
              role="dialog"
              aria-modal="true"
              aria-label="My wheels"
              className="fixed inset-y-0 right-0 z-[80] w-full max-w-[390px] bg-white border-l border-[#E4E8F2] shadow-2xl flex flex-col animate-slide-in-right"
            >
              {/* Top bar */}
              <div className="h-14 px-4 border-b border-[#E4E8F2] flex items-center justify-between shrink-0">
                <span className="text-base font-extrabold tracking-tight bg-linear-to-r from-[#245BFF] to-[#8B2CFF] bg-clip-text text-transparent">
                  SpinPickOnline
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close My wheels"
                  className="lg:min-w-[44px] lg:min-h-[44px] min-w-[38px] min-h-[38px] -mr-2 inline-flex items-center justify-center rounded-xl text-[#10132E] hover:bg-[#F7F8FC] cursor-pointer"
                >
                  <FiX className="w-6 h-6" />
                </button>
              </div>

              {/* Heading + Save CTA */}
              <div className="px-4 pt-4 pb-3 border-b border-[#E4E8F2] shrink-0">
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#10132E]">My wheels</h2>
                    <p className="text-xs text-[#59627B]">Saved in this browser ({wheels.length}/15)</p>
                  </div>
                </div>

                {isSaving ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={saveName}
                      onChange={(e) => setSaveName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSave()}
                      placeholder="Name this wheel..."
                      className="flex-1 min-w-0 min-h-[44px] px-3 py-2 text-base sm:text-sm border border-[#245BFF] rounded-xl bg-white text-[#10132E]"
                      autoFocus
                      maxLength={40}
                    />
                    <button
                      type="button"
                      onClick={handleSave}
                      aria-label="Confirm save wheel"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center shrink-0 px-3 bg-[#245BFF] text-white rounded-xl hover:brightness-95 transition-all cursor-pointer"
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
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center shrink-0 px-3 bg-[#F7F8FC] border border-[#E4E8F2] text-[#59627B] rounded-xl hover:text-[#10132E] cursor-pointer"
                    >
                      <FiX className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsSaving(true)}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#245BFF]/35 hover:border-[#245BFF] hover:bg-[#245BFF]/5 text-[#245BFF] text-sm font-semibold transition-all cursor-pointer"
                  >
                    <FiBookmark className="w-4 h-4" />
                    <span>Save current wheel</span>
                  </button>
                )}
              </div>

              {/* Saved | Recent Tabs */}
              <div className="grid grid-cols-2 border-b border-[#E4E8F2] shrink-0" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "saved"}
                  onClick={() => setActiveTab("saved")}
                  className={`min-h-[44px] text-sm font-semibold transition-colors cursor-pointer relative ${activeTab === "saved" ? "text-[#245BFF]" : "text-[#59627B] hover:text-[#10132E]"
                    }`}
                >
                  <span>Saved{wheels.length > 0 ? ` (${wheels.length})` : ""}</span>
                  {activeTab === "saved" && (
                    <span className="absolute bottom-0 inset-x-4 h-0.5 bg-[#245BFF] rounded-full" />
                  )}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "recent"}
                  onClick={() => setActiveTab("recent")}
                  className={`min-h-[44px] text-sm font-semibold transition-colors cursor-pointer relative ${activeTab === "recent" ? "text-[#245BFF]" : "text-[#59627B] hover:text-[#10132E]"
                    }`}
                >
                  <span>Recent{recentWheels.length > 0 ? ` (${recentWheels.length})` : ""}</span>
                  {activeTab === "recent" && (
                    <span className="absolute bottom-0 inset-x-4 h-0.5 bg-[#245BFF] rounded-full" />
                  )}
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {activeTab === "saved" ? (
                  wheels.length === 0 ? (
                    <div className="text-center py-12 px-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#F7F8FC] border border-[#E4E8F2] flex items-center justify-center mx-auto mb-3">
                        <FiBookmark className="w-5 h-5 text-[#59627B]" />
                      </div>
                      <p className="text-sm font-semibold text-[#10132E]">No saved wheels yet</p>
                      <p className="text-xs text-[#59627B] mt-1 leading-relaxed">
                        Save any wheel list locally in this browser to reopen it in one tap later.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#E4E8F2]">
                      {wheels.map((wheel) => (
                        <div key={wheel.id} className="py-3 relative">
                          {editingId === wheel.id ? (
                            <div className="flex gap-2 items-center">
                              <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleRename(wheel.id);
                                  if (e.key === "Escape") {
                                    setEditingId(null);
                                    setEditName("");
                                  }
                                }}
                                className="flex-1 min-w-0 min-h-[40px] px-3 py-1.5 text-base sm:text-sm border border-[#245BFF] rounded-lg"
                                autoFocus
                                maxLength={40}
                              />
                              <button
                                type="button"
                                onClick={() => handleRename(wheel.id)}
                                aria-label="Save name"
                                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#059669] hover:bg-emerald-50 rounded-lg cursor-pointer"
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
                                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center text-[#59627B] hover:bg-[#F7F8FC] rounded-lg cursor-pointer"
                              >
                                <FiX className="w-6 h-6" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2.5">
                              <button
                                type="button"
                                onClick={() => handleLoad(wheel)}
                                className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer group py-0.5"
                              >
                                <WheelThumbnailSvg
                                  colors={wheel.entries.slice(0, 5).map((e) => e.color)}
                                  size={40}
                                />
                                <div className="min-w-0">
                                  <p className="text-sm font-bold text-[#10132E] group-hover:text-[#245BFF] transition-colors truncate">
                                    {wheel.name}
                                  </p>
                                  <p className="text-xs text-[#59627B] mt-0.5">
                                    {wheel.entries.length} {wheel.entries.length === 1 ? "entry" : "entries"}
                                    {wheel.results.length > 0 ? ` · ${wheel.results.length} spins` : ""}
                                  </p>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setMenuOpenId((prev) => (prev === wheel.id ? null : wheel.id));
                                }}
                                aria-label={`Actions for ${wheel.name}`}
                                aria-expanded={menuOpenId === wheel.id}
                                aria-haspopup="menu"
                                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl border border-[#E4E8F2] bg-[#F7F8FC] hover:bg-[#E4E8F2]/60 text-[#59627B] hover:text-[#10132E] cursor-pointer shrink-0 transition-colors"
                              >
                                <FiMoreHorizontal className="w-4 h-4" />
                              </button>
                            </div>
                          )}

                          {menuOpenId === wheel.id && (
                            <div
                              role="menu"
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 top-14 w-56 bg-white rounded-2xl border border-[#E4E8F2] shadow-xl py-1.5 z-30 animate-fade-in"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleUpdate(wheel)}
                                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#10132E] hover:bg-[#F7F8FC] flex items-center gap-2.5 cursor-pointer"
                              >
                                <FiRefreshCw className="w-4 h-4 text-[#59627B]" />
                                <span>Update from current wheel</span>
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleDuplicate(wheel)}
                                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#10132E] hover:bg-[#F7F8FC] flex items-center gap-2.5 cursor-pointer"
                              >
                                <FiCopy className="w-4 h-4 text-[#59627B]" />
                                <span>Duplicate</span>
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setMenuOpenId(null);
                                  setEditingId(wheel.id);
                                  setEditName(wheel.name);
                                }}
                                className="w-full px-3.5 py-2.5 text-left text-xs font-medium text-[#10132E] hover:bg-[#F7F8FC] flex items-center gap-2.5 cursor-pointer"
                              >
                                <FiEdit2 className="w-4 h-4 text-[#59627B]" />
                                <span>Rename</span>
                              </button>
                              <div className="my-1 border-t border-[#E4E8F2]" />
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleDelete(wheel.id, wheel.name)}
                                className="w-full px-3.5 py-2.5 text-left text-xs font-semibold text-[#DC2626] hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                              >
                                <FiTrash2 className="w-4 h-4" />
                                <span>Delete</span>
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                ) : recentWheels.length === 0 ? (
                  <div className="text-center py-12 px-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#F7F8FC] border border-[#E4E8F2] flex items-center justify-center mx-auto mb-3">
                      <FiRotateCcw className="w-5 h-5 text-[#59627B]" />
                    </div>
                    <p className="text-sm font-semibold text-[#10132E]">No recent wheels yet</p>
                    <p className="text-xs text-[#59627B] mt-1">
                      Wheels you customize or spin will appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#59627B]">
                        Recent activity
                      </span>
                      <button
                        type="button"
                        onClick={handleClearRecents}
                        className="text-xs font-semibold text-[#59627B] hover:text-[#DC2626] cursor-pointer"
                      >
                        Clear recent
                      </button>
                    </div>
                    {recentWheels.map((recent) => (
                      <Link
                        key={recent.storageKey}
                        href={recent.path}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E4E8F2] hover:border-[#245BFF]/50 hover:bg-[#F7F8FC] transition-colors"
                      >
                        <WheelThumbnailSvg colors={recent.previewColors} size={36} />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#10132E] truncate">{recent.name}</p>
                          <p className="text-xs text-[#59627B]">{recent.entryCount} entries</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </aside>
          </>,
          document.body
        )}

      {toast &&
        typeof document !== "undefined" &&
        createPortal(
          <Toast
            message={toast.message}
            type={toast.type}
            action={toast.action}
            onClose={() => setToast(null)}
          />,
          document.body
        )}
    </>
  );
}
