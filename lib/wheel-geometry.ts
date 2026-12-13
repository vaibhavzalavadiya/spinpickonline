import { WheelEntry } from "./types";
import { getEntryWeight } from "./wheel-utils";

export interface SegmentGeometry {
  entry: WheelEntry;
  startAngle: number; // relative to wheel rotation 0 (radians in [0, 2π))
  endAngle: number;
  arcAngle: number;
  weight: number;
}

/** Choose crisp high-contrast dark or light label ink for any hex slice color. */
export function getContrastTextColor(hexColor: string): string {
  const clean = hexColor.replace("#", "").trim();
  if (clean.length !== 6) return "#0f172a";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return "#0f172a";
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq < 135 ? "#ffffff" : "#0f172a";
}

/** Precompute normalized radian intervals for all weighted/unweighted wheel slices. */
export function buildWheelSegments(entries: WheelEntry[]): SegmentGeometry[] {
  if (entries.length === 0) return [];
  const totalWeight = entries.reduce((sum, entry) => sum + getEntryWeight(entry), 0);
  if (totalWeight <= 0) return [];
  let cursor = 0;
  return entries.map((entry) => {
    const weight = getEntryWeight(entry);
    const arcAngle = (weight / totalWeight) * 2 * Math.PI;
    const startAngle = cursor;
    cursor += arcAngle;
    return {
      entry,
      startAngle,
      endAngle: cursor,
      arcAngle,
      weight,
    };
  });
}

/** Binary search the winning slice directly beneath the top pointer in O(log n). */
export function findSegmentIndexAtRotation(segments: SegmentGeometry[], rot: number): number {
  if (segments.length === 0) return 0;
  let normalized = (-rot) % (2 * Math.PI);
  if (normalized < 0) normalized += 2 * Math.PI;

  let low = 0;
  let high = segments.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const seg = segments[mid];
    if (normalized < seg.startAngle) {
      high = mid - 1;
    } else if (normalized >= seg.endAngle) {
      low = mid + 1;
    } else {
      return mid;
    }
  }
  return segments.length - 1;
}
