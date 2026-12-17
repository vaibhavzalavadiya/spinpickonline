"use client";

import { useEffect, useRef } from "react";
import { FiAlertTriangle } from "react-icons/fi";

interface ConfirmationModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
    type?: "danger" | "warning" | "info";
}

export default function ConfirmationModal({
    isOpen,
    title,
    message,
    confirmLabel = "Confirm",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    type = "warning",
}: ConfirmationModalProps) {
    const previousFocusRef = useRef<HTMLElement | null>(null);

    // Close on Escape key & restore focus/scroll cleanly
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onCancel();
        };

        if (isOpen) {
            previousFocusRef.current = document.activeElement as HTMLElement | null;
            document.addEventListener("keydown", handleEscape);
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleEscape);
            if (isOpen) {
                document.body.style.overflow = "";
                previousFocusRef.current?.focus?.();
            }
        };
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    const typeStyles = {
        danger: "bg-red-100 text-red-600",
        warning: "bg-yellow-100 text-yellow-600",
        info: "bg-blue-100 text-blue-600",
    };

    const buttonStyles = {
        danger: "bg-red-600 hover:bg-red-700",
        warning: "bg-yellow-600 hover:bg-yellow-700",
        info: "bg-blue-600 hover:bg-blue-700",
    };

    return (
        <>
            <div
                className="fixed inset-0 bg-[#10132E]/45 backdrop-blur-[2px] z-[75] animate-fade-in"
                onClick={onCancel}
                aria-hidden="true"
            />
            <div
                className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center p-0 sm:p-4 pointer-events-none"
                role="dialog"
                aria-modal="true"
                aria-labelledby="confirmation-modal-title"
            >
                <div
                    className="bg-white rounded-t-2xl sm:rounded-2xl border border-[#E4E8F2] shadow-2xl sm:max-w-sm w-full pointer-events-auto animate-scale-in overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="sm:p-6 p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-center">
                        <div className={`inline-flex items-center justify-center sm:w-16 sm:h-16 w-12 h-12 rounded-full sm:mb-4 mb-3 ${typeStyles[type]}`}>
                            <FiAlertTriangle className="sm:text-3xl text-2xl" />
                        </div>

                        <h3 id="confirmation-modal-title" className="text-lg sm:text-xl font-bold text-[#10132E] mb-2">{title}</h3>
                        <p className="text-[#59627B] mb-5 text-sm">{message}</p>

                        <div className="flex gap-2.5">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="flex-1 min-h-[42px] px-4 py-2 text-sm bg-[#F7F8FC] border border-[#E4E8F2] text-[#10132E] font-semibold rounded-xl hover:bg-[#E4E8F2]/60 transition-all cursor-pointer"
                            >
                                {cancelLabel}
                            </button>
                            <button
                                type="button"
                                onClick={onConfirm}
                                className={`flex-1 min-h-[42px] px-4 py-2 text-sm text-white font-bold rounded-xl transition-all shadow-sm cursor-pointer ${buttonStyles[type]}`}
                            >
                                {confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
