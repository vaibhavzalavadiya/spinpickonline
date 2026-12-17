"use client";

import { WheelUILabels } from "@/lib/wheel-locales";
import { FiBarChart2, FiCopy, FiTrash2, FiDisc } from "react-icons/fi";
import { IoTrophyOutline } from "react-icons/io5";

interface HistoryPanelContentProps {
  result: string | null;
  results: string[];
  ui: WheelUILabels;
  onCopyHistory: () => void;
  onClearHistory: () => void;
}

export default function HistoryPanelContent({
  result,
  results,
  ui,
  onCopyHistory,
  onClearHistory,
}: HistoryPanelContentProps) {
  return (
    <div className="space-y-4">
      {result && (
        <div className="p-3.5 rounded-xl bg-[#F0F7FF] border border-[#DCE8FA]">
          <div className="flex items-center gap-2 mb-1">
            <IoTrophyOutline className="text-lg text-[#245BFF]" />
            <p className="text-xs font-semibold uppercase tracking-wide text-[#59627B]">
              {ui.latestResult}
            </p>
          </div>
          <p className="text-xl font-extrabold text-[#10132E] break-words">{result}</p>
        </div>
      )}

      {results.length > 0 ? (
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-sm font-bold text-[#10132E] flex items-center gap-2">
              <FiBarChart2 className="text-base text-[#245BFF]" />
              <span>{ui.spinHistory}</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onCopyHistory}
                className="min-h-[34px] px-2.5 py-1 text-xs font-semibold bg-[#F7F8FC] border border-[#E4E8F2] hover:border-[#245BFF]/40 text-[#10132E] rounded-lg inline-flex items-center gap-1 cursor-pointer transition-colors"
                aria-label="Copy spin history"
              >
                <FiCopy className="text-xs" />
                <span>{ui.copyBtn}</span>
              </button>
              <button
                type="button"
                onClick={onClearHistory}
                className="min-h-[34px] px-2.5 py-1 text-xs font-semibold bg-red-50 hover:bg-red-100 text-[#DC2626] border border-red-200 rounded-lg inline-flex items-center gap-1 cursor-pointer transition-colors"
                aria-label={ui.clearHistory}
              >
                <FiTrash2 className="text-xs" />
                <span>{ui.clearHistory}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
            {results
              .slice()
              .reverse()
              .map((res, index) => (
                <div
                  key={`${index}-${res}`}
                  className="p-3 bg-[#F7F8FC] rounded-xl border border-[#E4E8F2] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <IoTrophyOutline
                      className={`text-lg shrink-0 ${
                        index === 0 ? "text-amber-500" : "text-[#245BFF]"
                      }`}
                    />
                    <span className="text-sm font-semibold text-[#10132E] truncate">{res}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#59627B] bg-white px-2.5 py-0.5 rounded-full border border-[#E4E8F2] shrink-0">
                    #{results.length - index}
                  </span>
                </div>
              ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-10 px-4 bg-[#F7F8FC] rounded-xl border border-dashed border-[#E4E8F2]">
          <FiDisc className="text-4xl text-[#94A3B8] mx-auto mb-2.5" />
          <p className="text-sm font-semibold text-[#10132E] mb-1">{ui.noResultsTitle}</p>
          <p className="text-xs text-[#59627B]">{ui.noResultsHint}</p>
        </div>
      )}
    </div>
  );
}
