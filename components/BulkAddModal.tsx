import { useState, useEffect, useRef } from "react";
import { FiX, FiCheck } from "react-icons/fi";
import { WHEEL_UI_LOCALES, SupportedLocale } from "@/lib/wheel-locales";

interface BulkAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (entries: string[]) => void;
  locale?: SupportedLocale;
}

export default function BulkAddModal({
  isOpen,
  onClose,
  onAdd,
  locale = "en",
}: BulkAddModalProps) {
  const ui = WHEEL_UI_LOCALES[locale] || WHEEL_UI_LOCALES.en;
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle escape key and body scroll lock
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => textareaRef.current?.focus());
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const detectedCount = text
    .split(/[\n,]+/)
    .filter((s) => s.trim().length > 0).length;

  const handleAdd = () => {
    const entries = text
      .split(/[\n,]+/) // Split by newline or comma
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (entries.length > 0) {
      onAdd(entries);
      setText("");
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75] animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Wrapper - Bottom sheet on mobile, centered dialog on desktop */}
      <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-add-modal-title"
          className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-[#E4E8F2] w-full sm:max-w-[440px] pointer-events-auto flex flex-col max-h-[90vh] animate-scale-in overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Compact Sheet Header */}
          <div className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-[#E4E8F2] flex items-center justify-between shrink-0">
            <h3
              id="bulk-add-modal-title"
              className="text-base sm:text-lg font-bold text-[#10132E]"
            >
              {ui.bulkModalTitle}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[36px] min-h-[36px] -mr-1 inline-flex items-center justify-center text-[#59627B] hover:text-[#10132E] hover:bg-[#F7F8FC] rounded-xl transition-colors cursor-pointer"
              aria-label={ui.closeLabel}
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 sm:p-5 overflow-y-auto custom-scrollbar space-y-2.5">
            <p className="text-xs sm:text-sm text-[#59627B]">
              {ui.bulkModalHint}
            </p>
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={"Alice\nBob\nCharlie\nDiana"}
              aria-label={ui.bulkModalTitle}
              className="w-full h-40 sm:h-48 p-3.5 bg-[#F7F8FC] border border-[#E4E8F2] rounded-xl focus:border-[#245BFF] transition-colors resize-none text-[13px] sm:text-sm leading-relaxed text-[#10132E] placeholder-[#59627B] custom-scrollbar"
            />
            <div className="text-right text-xs text-[#59627B] font-medium">
              {ui.bulkDetectedCount(detectedCount)}
            </div>
          </div>

          {/* Footer - Balanced side-by-side actions on mobile with bottom safe-area clearance */}
          <div className="px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:px-5 sm:py-3.5 border-t border-[#E4E8F2] bg-white grid grid-cols-2 sm:flex sm:justify-end gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 bg-[#F7F8FC] border border-[#E4E8F2] hover:bg-[#E4E8F2]/60 text-[#10132E] font-semibold rounded-xl transition-colors text-sm cursor-pointer"
            >
              {ui.cancelBtn}
            </button>
            <button
              type="button"
              onClick={handleAdd}
              disabled={detectedCount === 0}
              className="min-h-[42px] px-5 py-2 sp-btn-primary text-white font-bold rounded-xl disabled:opacity-45 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer text-sm"
            >
              <FiCheck className="w-4 h-4 shrink-0" />
              <span>{ui.bulkAddEntriesBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
