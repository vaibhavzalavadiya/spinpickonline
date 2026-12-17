"use client";

interface WheelThumbnailSvgProps {
  colors?: string[];
  size?: number;
  className?: string;
}

const DEFAULT_THUMB_COLORS = ["#245BFF", "#EF4444", "#10B981", "#F59E0B", "#8B2CFF"];

export default function WheelThumbnailSvg({
  colors,
  size = 40,
  className = "",
}: WheelThumbnailSvgProps) {
  const palette = colors && colors.length >= 2 ? colors.slice(0, 6) : DEFAULT_THUMB_COLORS;
  const cx = 24;
  const cy = 24;
  const r = 20;
  const step = (2 * Math.PI) / palette.length;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <circle cx={cx} cy={cy} r={22} fill="#10132E" />
      {palette.map((color, idx) => {
        const a1 = idx * step - Math.PI / 2;
        const a2 = (idx + 1) * step - Math.PI / 2;
        const x1 = cx + r * Math.cos(a1);
        const y1 = cy + r * Math.sin(a1);
        const x2 = cx + r * Math.cos(a2);
        const y2 = cy + r * Math.sin(a2);
        const largeArc = step > Math.PI ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
        return (
          <path
            key={`${color}-${idx}`}
            d={d}
            fill={color}
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
        );
      })}
      <circle cx={cx} cy={cy} r={6.5} fill="#FFFFFF" stroke="#E4E8F2" strokeWidth="1" />
      <polygon points="22.8,21 27.5,24 22.8,27" fill="#245BFF" />
    </svg>
  );
}
