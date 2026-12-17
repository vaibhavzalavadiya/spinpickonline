import { useEffect, useRef } from "react";
import { SavedWheel, WheelEntry } from "./types";
import { generateWheelId, saveWheelById, getSavedWheelById } from "./wheel-utils";
import { getEntryCountBucket, trackEvent } from "./analytics";

const PENDING_LOAD_KEY = "spinpick_pending_load_wheel_id";

interface UseSavedWheelsEventsProps {
  entries: WheelEntry[];
  results: string[];
  setEntries: (entries: WheelEntry[]) => void;
  setResults: (results: string[]) => void;
  setResult: (result: string | null) => void;
  setWheelName?: (name: string) => void;
  setIsSharedView?: (shared: boolean) => void;
  setToast: (toast: { message: string; type: "success" | "error" | "info" }) => void;
}

export function useSavedWheelsEvents({
  entries,
  results,
  setEntries,
  setResults,
  setResult,
  setWheelName,
  setIsSharedView,
  setToast,
}: UseSavedWheelsEventsProps) {
  // Use refs so event listeners always access the latest state without rebinding
  const stateRef = useRef({ entries, results });
  useEffect(() => {
    stateRef.current = { entries, results };
  }, [entries, results]);

  useEffect(() => {
    const handleSaveReq = (e: Event) => {
      const customEvent = e as CustomEvent<{ name: string }>;
      const { entries: currentEntries, results: currentResults } = stateRef.current;

      if (currentEntries.length === 0) {
        setToast({ message: "Add some entries before saving", type: "error" });
        return;
      }

      const success = saveWheelById({
        id: generateWheelId(),
        name: customEvent.detail.name,
        entries: currentEntries,
        results: currentResults,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      if (success) {
        if (setIsSharedView) setIsSharedView(false);
        window.dispatchEvent(new Event("wheelsUpdated"));
        trackEvent("wheel_saved", {
          action: "save_from_header",
          entry_count_bucket: getEntryCountBucket(currentEntries.length),
        });
        setToast({ message: `"${customEvent.detail.name}" saved!`, type: "success" });
      } else {
        setToast({ message: "Maximum 15 saved wheels. Delete one to save a new one.", type: "error" });
      }
    };

    const handleLoadReq = (e: Event) => {
      const customEvent = e as CustomEvent<{ wheel: SavedWheel }>;
      const w = customEvent.detail.wheel;
      setEntries(w.entries);
      setResults(w.results);
      setResult(w.results.length > 0 ? w.results[w.results.length - 1] : null);
      if (setWheelName) setWheelName(w.name);
      if (setIsSharedView) setIsSharedView(false);
      trackEvent("wheel_restored", {
        action: "load_saved_wheel",
        entry_count_bucket: getEntryCountBucket(w.entries.length),
      });
      setToast({ message: `Loaded "${w.name}"`, type: "success" });
    };

    const handleUpdateReq = (e: Event) => {
      const customEvent = e as CustomEvent<{ wheel: SavedWheel }>;
      const w = customEvent.detail.wheel;
      const { entries: currentEntries, results: currentResults } = stateRef.current;

      if (currentEntries.length === 0) {
        setToast({ message: "Cannot update with empty wheel", type: "error" });
        return;
      }

      saveWheelById({
        ...w,
        entries: currentEntries,
        results: currentResults,
        updatedAt: new Date().toISOString(),
      });
      window.dispatchEvent(new Event("wheelsUpdated"));
      trackEvent("wheel_saved", {
        action: "update_saved_wheel",
        entry_count_bucket: getEntryCountBucket(currentEntries.length),
      });
      setToast({ message: `"${w.name}" updated`, type: "success" });
    };

    const handleRenameReq = (e: Event) => {
      const customEvent = e as CustomEvent<{ id: string; newName: string }>;
      const { id, newName } = customEvent.detail;
      const wheel = getSavedWheelById(id);
      if (wheel) {
        saveWheelById({ ...wheel, name: newName });
        window.dispatchEvent(new Event("wheelsUpdated"));
        setToast({ message: `Renamed to "${newName}"`, type: "success" });
      }
    };

    window.addEventListener("requestSaveWheel", handleSaveReq);
    window.addEventListener("requestLoadWheel", handleLoadReq);
    window.addEventListener("requestUpdateWheel", handleUpdateReq);
    window.addEventListener("requestRenameWheel", handleRenameReq);

    try {
      const pendingId = window.sessionStorage?.getItem(PENDING_LOAD_KEY);
      if (pendingId) {
        window.sessionStorage.removeItem(PENDING_LOAD_KEY);
        const pendingWheel = getSavedWheelById(pendingId);
        if (pendingWheel) {
          setEntries(pendingWheel.entries);
          setResults(pendingWheel.results);
          setResult(pendingWheel.results.length > 0 ? pendingWheel.results[pendingWheel.results.length - 1] : null);
          if (setWheelName) setWheelName(pendingWheel.name);
          if (setIsSharedView) setIsSharedView(false);
          setToast({ message: `Loaded "${pendingWheel.name}"`, type: "success" });
        }
      }
    } catch {
      // ignore sessionStorage exceptions
    }

    return () => {
      window.removeEventListener("requestSaveWheel", handleSaveReq);
      window.removeEventListener("requestLoadWheel", handleLoadReq);
      window.removeEventListener("requestUpdateWheel", handleUpdateReq);
      window.removeEventListener("requestRenameWheel", handleRenameReq);
    };
  }, [setEntries, setResults, setResult, setWheelName, setIsSharedView, setToast]);
}
