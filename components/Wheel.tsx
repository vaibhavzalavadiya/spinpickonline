"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { WheelEntry } from "@/lib/types";
import { getSecureRandom, pickWeightedEntryIndex } from "@/lib/wheel-utils";
import {
  buildWheelSegments,
  findSegmentIndexAtRotation,
  getContrastTextColor,
  SegmentGeometry,
} from "@/lib/wheel-geometry";
import { FiPlay } from "react-icons/fi";

export { buildWheelSegments, findSegmentIndexAtRotation, getContrastTextColor };
export type { SegmentGeometry };

interface WheelProps {
  entries: WheelEntry[];
  onResult: (result: string) => void;
  isSpinning: boolean;
  result: string | null;
  onSpinRequest?: () => void;
  showButton?: boolean;
  onSegmentTick?: () => void;
  darkMode?: boolean;
  spinDurationMs?: number;
  pointerColor?: string;
}

export default function Wheel({
  entries,
  onResult,
  isSpinning,
  result,
  onSpinRequest,
  onSegmentTick,
  darkMode = false,
  spinDurationMs = 3000,
  pointerColor,
}: WheelProps) {
  const resolvedPointerColor = pointerColor || (darkMode ? "#38BDF8" : "#10132E");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef(0);
  const animationRef = useRef<number | undefined>(undefined);
  const spinTriggerRef = useRef<boolean>(isSpinning);
  const [canvasSize, setCanvasSize] = useState({ width: 450, height: 450 });
  const [canvasReady, setCanvasReady] = useState(false);
  const hasDrawnRef = useRef(false);
  const prevMeasuredRef = useRef({ width: 450, height: 450 });
  const prevSegmentRef = useRef<number>(-1);

  const segments = useMemo(() => buildWheelSegments(entries), [entries]);

  // Zero-JS first-paint CSS wheel preview matching exact segment angles & colors until canvas draws
  const previewGradient = useMemo(() => {
    if (segments.length === 0) return undefined;
    const maxStops = 120;
    const step = segments.length > maxStops ? Math.ceil(segments.length / maxStops) : 1;
    const stops: string[] = [];
    for (let i = 0; i < segments.length; i += step) {
      const seg = segments[i];
      const nextSeg = segments[Math.min(i + step - 1, segments.length - 1)];
      const startDeg = ((seg.startAngle / (2 * Math.PI)) * 360).toFixed(2);
      const endDeg = ((nextSeg.endAngle / (2 * Math.PI)) * 360).toFixed(2);
      stops.push(`${seg.entry.color} ${startDeg}deg ${endDeg}deg`);
    }
    return `conic-gradient(${stops.join(", ")})`;
  }, [segments]);

  const drawCompositeFrame = useCallback(
    (rot: number) => {
      const canvas = canvasRef.current;
      const offscreen = offscreenCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const displayWidth = canvasSize.width;
      const displayHeight = canvasSize.height;
      const targetPixelW = Math.round(displayWidth * dpr);
      const targetPixelH = Math.round(displayHeight * dpr);

      if (canvas.width !== targetPixelW || canvas.height !== targetPixelH) {
        canvas.width = targetPixelW;
        canvas.height = targetPixelH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, displayWidth, displayHeight);

      const size = Math.min(displayWidth, displayHeight);
      const centerX = displayWidth / 2;
      const centerY = displayHeight / 2;
      const radius = Math.max(size / 2 - 10, 10);
      if (radius < 20) return;

      // Blit pre-rendered wheel bitmap rotated smoothly on GPU in <0.4ms
      if (offscreen && offscreen.width > 0 && offscreen.height > 0) {
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rot);
        ctx.drawImage(offscreen, -size / 2, -size / 2, size, size);
        ctx.restore();
        if (!hasDrawnRef.current) {
          hasDrawnRef.current = true;
          setCanvasReady(true);
        }
      }

      // Static Center Hub
      const hubGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 44);
      hubGradient.addColorStop(0, darkMode ? "#1e293b" : "#f7fafc");
      hubGradient.addColorStop(0.6, darkMode ? "#0f172a" : "#e2e8f0");
      hubGradient.addColorStop(1, darkMode ? "#334155" : "#cbd5e0");

      ctx.beginPath();
      ctx.arc(centerX, centerY, 44, 0, 2 * Math.PI);
      ctx.fillStyle = hubGradient;
      ctx.fill();

      // Static Top Pointer Arrow
      const arrowSize = 28;
      const arrowY = Math.max(centerY - radius - 2, 6);
      ctx.save();
      ctx.translate(centerX, arrowY);
      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;

      ctx.beginPath();
      ctx.moveTo(0, arrowSize + 2);
      ctx.lineTo(-arrowSize / 2, 0);
      ctx.lineTo(arrowSize / 2, 0);
      ctx.closePath();
      ctx.fillStyle = resolvedPointerColor;
      ctx.fill();
      ctx.restore();
    },
    [canvasSize.width, canvasSize.height, darkMode, resolvedPointerColor]
  );

  // Pre-render wheel rim + slices + labels ONLY when segments, dimensions, or theme change (NOT per frame!)
  useEffect(() => {
    if (segments.length === 0 || typeof document === "undefined") return;

    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2) : 1;
    const size = Math.min(canvasSize.width, canvasSize.height);
    const radius = Math.max(size / 2 - 10, 10);
    if (radius < 20) return;

    if (!offscreenCanvasRef.current) {
      offscreenCanvasRef.current = document.createElement("canvas");
    }
    const offscreen = offscreenCanvasRef.current;
    offscreen.width = Math.round(size * dpr);
    offscreen.height = Math.round(size * dpr);

    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    octx.clearRect(0, 0, size, size);

    const centerX = size / 2;
    const centerY = size / 2;

    // Outer rim
    octx.beginPath();
    octx.arc(centerX, centerY, radius + 6, 0, 2 * Math.PI);
    octx.fillStyle = darkMode ? "#1E293B" : "#10132E";
    octx.fill();

    octx.beginPath();
    octx.arc(centerX, centerY, radius + 2.5, 0, 2 * Math.PI);
    octx.fillStyle = darkMode ? "#334155" : "#262B4E";
    octx.fill();

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const isLargeList = segments.length > 40;
    const isUltraDense = segments.length > 100;
    const labelStep = isUltraDense ? Math.ceil(segments.length / 72) : 1;

    const fontSize = isMobile
      ? segments.length > 16
        ? Math.max(7.5, radius / 16)
        : segments.length > 8
          ? Math.max(8.5, radius / 14)
          : Math.max(10, radius / 12)
      : segments.length > 16
        ? Math.max(8, radius / 15)
        : segments.length > 8
          ? Math.max(9, radius / 13)
          : Math.max(10, radius / 11);

    octx.font = `bold ${fontSize}px Inter, Arial, sans-serif`;
    octx.textAlign = "center";
    octx.textBaseline = "middle";

    const maxLength = segments.length > 16 ? 7 : segments.length > 12 ? 8 : segments.length > 8 ? 10 : 12;
    const textRadius = radius * 0.65;

    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const startAngle = seg.startAngle - Math.PI / 2;
      const endAngle = seg.endAngle - Math.PI / 2;

      octx.beginPath();
      octx.moveTo(centerX, centerY);
      octx.arc(centerX, centerY, radius, startAngle, endAngle);
      octx.closePath();

      if (isLargeList) {
        octx.fillStyle = seg.entry.color;
      } else {
        const gradient = octx.createRadialGradient(centerX, centerY, radius * 0.2, centerX, centerY, radius);
        gradient.addColorStop(0, seg.entry.color);
        const edgeColor =
          seg.entry.color.startsWith("#") && seg.entry.color.length === 7
            ? seg.entry.color + "CC"
            : seg.entry.color;
        gradient.addColorStop(1, edgeColor);
        octx.fillStyle = gradient;
      }
      octx.fill();

      if (!isUltraDense || i % labelStep === 0) {
        octx.strokeStyle = darkMode ? "#0f172a" : "#ffffff";
        octx.lineWidth = isUltraDense ? 0.75 : isLargeList ? 1.5 : 2.5;
        octx.stroke();
      }

      if (i % labelStep === 0) {
        octx.save();
        octx.translate(centerX, centerY);
        const middleAngle = startAngle + seg.arcAngle / 2;
        octx.rotate(middleAngle);

        const textColor = getContrastTextColor(seg.entry.color);
        octx.fillStyle = textColor;

        const displayLabel = seg.weight > 1 ? `${seg.entry.label} (${seg.weight}x)` : seg.entry.label;
        const text =
          displayLabel.length > maxLength ? displayLabel.substring(0, maxLength - 2) + "..." : displayLabel;

        if (!isLargeList) {
          octx.shadowColor = textColor === "#ffffff" ? "rgba(0, 0, 0, 0.55)" : "rgba(255, 255, 255, 0.7)";
          octx.shadowBlur = 3;
        }
        octx.fillText(text, textRadius, 0);
        if (!isLargeList) {
          octx.shadowBlur = 0;
        }
        octx.restore();
      }
    }

    drawCompositeFrame(rotationRef.current);
  }, [segments, canvasSize.width, canvasSize.height, darkMode, drawCompositeFrame]);

  // Safe ResizeObserver with explicit dimension comparison and rAF scheduling (prevents RO loop errors)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;

    let rafId = 0;
    const measureAndUpdate = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      if (
        nextW > 20 &&
        nextH > 20 &&
        (Math.abs(prevMeasuredRef.current.width - nextW) > 1 ||
          Math.abs(prevMeasuredRef.current.height - nextH) > 1)
      ) {
        prevMeasuredRef.current = { width: nextW, height: nextH };
        setCanvasSize({ width: nextW, height: nextH });
      }
    };

    measureAndUpdate();

    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(measureAndUpdate);
      });
      ro.observe(el);
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
        ro.disconnect();
      };
    }

    window.addEventListener("resize", measureAndUpdate);
    return () => window.removeEventListener("resize", measureAndUpdate);
  }, []);

  const startSpinAnimation = useCallback(() => {
    if (segments.length === 0) return;
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Cryptographically fair weighted selection via Web Crypto API
    const selectedIndex = pickWeightedEntryIndex(entries);
    const selectedSeg = segments[selectedIndex];
    const jitter = (getSecureRandom() * 0.4 - 0.2) * selectedSeg.arcAngle;
    const targetPointerAngle = selectedSeg.startAngle + selectedSeg.arcAngle / 2 + jitter;

    const startRotation = rotationRef.current;
    // Land cleanly at `-targetPointerAngle (mod 2π)` relative to top pointer
    const desiredFinalMod = ((-targetPointerAngle) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    const currentMod = ((startRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    let deltaToTarget = desiredFinalMod - currentMod;
    if (deltaToTarget > 0) deltaToTarget -= 2 * Math.PI;

    const extraSpins = prefersReducedMotion ? 0 : 5;
    const effectiveDuration = prefersReducedMotion ? 320 : spinDurationMs;
    const totalRotation = deltaToTarget - extraSpins * 2 * Math.PI;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(elapsed / effectiveDuration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      const nextRotation = startRotation + totalRotation * easeOut;
      rotationRef.current = nextRotation;
      drawCompositeFrame(nextRotation);

      // Tick only on segment boundary change without React state overhead
      const currentSegmentIdx = findSegmentIndexAtRotation(segments, nextRotation);
      if (prevSegmentRef.current !== -1 && prevSegmentRef.current !== currentSegmentIdx) {
        onSegmentTick?.();
      }
      prevSegmentRef.current = currentSegmentIdx;

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        const detectedIndex = findSegmentIndexAtRotation(segments, nextRotation);
        onResult(segments[detectedIndex]?.entry.label || entries[selectedIndex].label);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  }, [entries, segments, spinDurationMs, drawCompositeFrame, onSegmentTick, onResult]);

  // Trigger spin when isSpinning transitions false -> true
  useEffect(() => {
    if (isSpinning && !spinTriggerRef.current && segments.length > 0) {
      spinTriggerRef.current = true;
      prevSegmentRef.current = -1;
      startSpinAnimation();
    } else if (!isSpinning) {
      spinTriggerRef.current = false;
    }
  }, [isSpinning, segments.length, startSpinAnimation]);

  const handleSpin = () => {
    if (entries.length === 0 || isSpinning) return;
    if (onSpinRequest) {
      onSpinRequest();
    } else {
      startSpinAnimation();
    }
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center w-full">
      <div
        ref={containerRef}
        className="relative w-full max-w-[330px] sm:max-w-[390px] md:max-w-[430px] lg:max-w-[440px] xl:max-w-[460px] aspect-square"
      >
        {!canvasReady && previewGradient && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <div
              className={`absolute inset-[10px] rounded-full ring-[6px] ${
                darkMode ? "ring-[#1E293B]" : "ring-[#10132E]"
              }`}
              style={{ backgroundImage: previewGradient }}
            />
            <div
              className="absolute top-[8px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[30px] border-l-transparent border-r-transparent drop-shadow-sm"
              style={{ borderTopColor: resolvedPointerColor }}
            />
          </div>
        )}

        <canvas
          ref={canvasRef}
          onClick={handleSpin}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleSpin();
            }
          }}
          tabIndex={entries.length > 0 ? 0 : -1}
          role="button"
          aria-disabled={isSpinning || entries.length === 0}
          aria-label={`Spin interactive wheel with ${entries.length} options`}
          className={`relative z-[1] w-full h-full select-none rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#245BFF]/50 ${
            isSpinning || entries.length === 0 ? "cursor-default" : "cursor-pointer"
          }`}
        >
          Interactive random picker wheel with {entries.length} options
        </canvas>

        <button
          type="button"
          onClick={handleSpin}
          disabled={isSpinning || entries.length === 0}
          className={`absolute cursor-pointer top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[72px] h-[72px] sm:w-20 sm:h-20 rounded-full shadow-lg border-2 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-transform hover:scale-105 active:scale-95 z-10 ${
            darkMode
              ? "bg-slate-900 border-slate-600 hover:bg-slate-800 hover:border-blue-400"
              : "bg-white border-[#E4E8F2] hover:border-[#245BFF]/50"
          }`}
          aria-label="Spin the wheel"
        >
          {isSpinning ? (
            <div className="w-7 h-7 border-[3px] border-[#245BFF] border-t-transparent rounded-full animate-spin" />
          ) : (
            <FiPlay
              className={`text-2xl sm:text-[26px] ml-0.5 ${
                darkMode ? "text-blue-400 fill-blue-400" : "text-[#245BFF] fill-[#245BFF]"
              }`}
            />
          )}
        </button>

        {/* Screen reader announcement region */}
        <span className="sr-only" role="status" aria-live="polite">
          {isSpinning ? "Spinning wheel" : result ? `Selected result: ${result}` : ""}
        </span>
      </div>
    </div>
  );
}
