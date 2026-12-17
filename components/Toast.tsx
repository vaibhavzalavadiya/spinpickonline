"use client";

import { useEffect } from "react";
import { FiCheck, FiX, FiAlertCircle, FiInfo } from "react-icons/fi";

interface ToastProps {
  message: string;
  type?: "success" | "error" | "info" | "warning";
  onClose: () => void;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export default function Toast({
  message,
  type = "info",
  onClose,
  duration,
  action,
}: ToastProps) {
  const effectiveDuration = duration ?? (action ? 4500 : 3000);

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, effectiveDuration);

    return () => clearTimeout(timer);
  }, [effectiveDuration, onClose, message]);

  const styles = {
    success: "bg-[#059669] text-white",
    error: "bg-[#DC2626] text-white",
    info: "bg-[#10132E] text-white",
    warning: "bg-amber-600 text-white",
  };

  const icons = {
    success: <FiCheck className="text-lg shrink-0" />,
    error: <FiX className="text-lg shrink-0" />,
    info: <FiInfo className="text-lg shrink-0" />,
    warning: <FiAlertCircle className="text-lg shrink-0" />,
  };

  return (
    <div className="fixed top-16 sm:top-20 right-3 left-3 sm:left-auto sm:right-4 z-[80] animate-slide-in-right pointer-events-none flex justify-end">
      <div
        role="status"
        aria-live="polite"
        className={`${styles[type]} pointer-events-auto sm:px-4 sm:py-3 px-3.5 py-2.5 rounded-xl shadow-2xl flex items-center gap-2.5 w-full sm:w-auto sm:min-w-72 sm:max-w-md border border-white/15`}
      >
        {icons[type]}
        <p className="flex-1 font-medium text-xs sm:text-sm break-words">{message}</p>
        {action && (
          <button
            type="button"
            onClick={() => {
              action.onClick();
              onClose();
            }}
            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
          >
            {action.label}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer shrink-0"
          aria-label="Close"
        >
          <FiX className="text-base" />
        </button>
      </div>
    </div>
  );
}
