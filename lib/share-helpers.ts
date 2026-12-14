import { SITE_CONFIG } from "./constants";

const URL_SAFE_BASE64_REGEX = /^[A-Za-z0-9_-]+$/;

/**
 * Converts raw bytes into an unpadded URL-safe Base64 string.
 * Processes bytes in a loop to avoid call-stack limits on large arrays.
 */
export function bytesToBase64Url(bytes: Uint8Array): string {
  if (bytes.length === 0) return "";
  if (typeof btoa === "function") {
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(bytes).toString("base64url");
}

/**
 * Decodes a URL-safe Base64 string back into raw bytes.
 * When `strict` is true, rejects non-Base64URL characters instead of silently ignoring them.
 */
export function base64UrlToBytes(token: string, strict: boolean = false): Uint8Array | null {
  try {
    if (!token) return null;
    if (strict && !URL_SAFE_BASE64_REGEX.test(token)) {
      return null;
    }

    let base64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const mod = base64.length % 4;
    if (strict && mod === 1) {
      return null;
    }
    if (mod !== 0) {
      base64 += "=".repeat(4 - mod);
    }

    if (typeof atob === "function") {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    return new Uint8Array(Buffer.from(base64, "base64"));
  } catch {
    return null;
  }
}

/**
 * Encodes a JSON-serializable state object into a URL-safe Base64 token.
 * Safe for Unicode (accents, emojis, international football player names).
 */
export function encodeToolState<T>(payload: T): string {
  try {
    const json = JSON.stringify(payload);
    const bytes = new TextEncoder().encode(json);
    return bytesToBase64Url(bytes);
  } catch {
    return "";
  }
}

/**
 * Decodes a URL-safe Base64 token back into structured JSON state.
 */
export function decodeToolState<T>(token: string): T | null {
  try {
    if (!token || token.length > 16000) return null;
    const bytes = base64UrlToBytes(token, false);
    if (!bytes) return null;
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Builds an absolute share URL using the canonical site domain by default
 * so server render and client hydration always match deterministically.
 */
export function buildToolShareUrl(
  path: string,
  params?: Record<string, string | undefined>,
  explicitOrigin?: string
): string {
  const origin = explicitOrigin || SITE_CONFIG.url;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (!params) return `${origin}${cleanPath}`;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `${origin}${cleanPath}?${qs}` : `${origin}${cleanPath}`;
}

/**
 * Builds a clean WhatsApp share intent link.
 */
export function buildWhatsAppShareUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/**
 * Renders and downloads a high-resolution PNG result summary card using native HTML5 Canvas.
 * Zero third-party dependencies.
 */
export function downloadResultCardPng(options: {
  fileName: string;
  badge: string;
  title: string;
  lines: string[];
  accentColor?: string;
  footer?: string;
}): boolean {
  if (typeof document === "undefined") return false;
  try {
    const width = 960;
    const height = 560;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;

    const accent = options.accentColor || "#2563EB";

    // Dark sporty card background with subtle gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, "#0F172A");
    bgGrad.addColorStop(1, "#1E293B");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Top accent bar
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, width, 12);

    // Inner card frame
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 32, width - 56, height - 64);

    // Pill badge
    ctx.fillStyle = accent;
    ctx.fillRect(56, 62, 240, 34);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 15px system-ui, -apple-system, sans-serif";
    ctx.fillText(options.badge.toUpperCase().slice(0, 26), 70, 85);

    // Main title (wrapped if long)
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
    const titleLines = wrapCanvasText(ctx, options.title, width - 112);
    let y = 148;
    for (const tLine of titleLines.slice(0, 2)) {
      ctx.fillText(tLine, 56, y);
      y += 46;
    }

    // Body detail lines
    y += 12;
    ctx.font = "500 22px system-ui, -apple-system, sans-serif";
    for (const rawLine of options.lines.slice(0, 8)) {
      const wrapped = wrapCanvasText(ctx, rawLine, width - 120);
      for (const wLine of wrapped.slice(0, 2)) {
        if (y > height - 92) break;
        ctx.fillStyle = "#E2E8F0";
        ctx.fillText(wLine, 56, y);
        y += 32;
      }
      y += 6;
    }

    // Footer domain watermark
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 18px system-ui, -apple-system, sans-serif";
    ctx.fillText(options.footer || "spinpickonline.com • Free Random Tools", 56, height - 56);

    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = options.fileName.endsWith(".png") ? options.fileName : `${options.fileName}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}
