export type GameResolutionKey = "5k" | "4k" | "2k" | "1080p";

export interface ResolutionSpec {
  key: GameResolutionKey;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  /** Exact official EllesmereUI PP.PixelBestSize() = max(0.4, min(768 / height, 1.15)) */
  recommendedScale: number;
  recommendedNote: string;
  /** Relative density factor for previewing 5K vs 4K vs 2K vs 1080p at the same uiScale */
  densityFactor: number;
  quickScales: Array<{ value: number; label: string }>;
}

export const GAME_RESOLUTIONS: Record<GameResolutionKey, ResolutionSpec> = {
  "5k": {
    key: "5k",
    label: "5K Retina (5120×2880)",
    shortLabel: "5K",
    width: 5120,
    height: 2880,
    recommendedScale: 0.4,
    recommendedNote: "PP.PixelBestSize 0.40 (clamp min WoW) • 0.53 per Retina comodo",
    densityFactor: 0.88,
    quickScales: [
      { value: 0.4, label: "0.40 Min EUI" },
      { value: 0.5333, label: "0.53 Retina" },
      { value: 0.64, label: "0.64 Comodo" },
    ],
  },
  "4k": {
    key: "4k",
    label: "4K UHD (3840×2160)",
    shortLabel: "4K",
    width: 3840,
    height: 2160,
    recommendedScale: 0.4,
    recommendedNote: "PP.PixelBestSize 0.40 (ufficiale EUI 4K) • 0.53 bilanciato",
    densityFactor: 1.0,
    quickScales: [
      { value: 0.4, label: "0.40 EUI 4K" },
      { value: 0.5333, label: "0.53 Bilanciato" },
      { value: 0.7111, label: "0.71 2× Crisp" },
    ],
  },
  "2k": {
    key: "2k",
    label: "2K QHD (2560×1440)",
    shortLabel: "2K",
    width: 2560,
    height: 1440,
    recommendedScale: 0.5333,
    recommendedNote: "Pixel-Perfect 1:1 (768 / 1440)",
    densityFactor: 1.0,
    quickScales: [
      { value: 0.5333, label: "0.53 Pixel-Perfect" },
      { value: 0.64, label: "0.64 Standard EUI" },
      { value: 0.7111, label: "0.71 Comodo" },
    ],
  },
  "1080p": {
    key: "1080p",
    label: "Full HD (1920×1080)",
    shortLabel: "1080p",
    width: 1920,
    height: 1080,
    recommendedScale: 0.7111,
    recommendedNote: "Pixel-Perfect 1:1 (768 / 1080)",
    densityFactor: 1.0,
    quickScales: [
      { value: 0.64, label: "0.64 Compatto" },
      { value: 0.7111, label: "0.71 Pixel-Perfect" },
      { value: 0.85, label: "0.85 Grande" },
    ],
  },
};

export function detectResolutionKey(screenH?: number): GameResolutionKey {
  if (!screenH) return "4k";
  if (screenH >= 2600) return "5k";
  if (screenH >= 1900) return "4k";
  if (screenH >= 1300) return "2k";
  return "1080p";
}

/**
 * Computes exact WoW UI virtual resolution & visual widget scale inside the 16:9 HUD preview.
 * Baseline 1.0x = 2K @ 0.5333 (virtual height 1440).
 * - 1080p @ 0.7111 -> ~1.22x (larger UI, tighter margins)
 * - 2K    @ 0.5333 ->  1.00x (balanced reference)
 * - 4K    @ 0.40   -> ~0.78x (crisp, spacious 4K viewport)
 * - 5K    @ 0.40   -> ~0.69x (ultra-spacious 5K Retina viewport)
 */
export function computeHudWidgetScale(resolution: GameResolutionKey, uiScale: number): number {
  const spec = GAME_RESOLUTIONS[resolution] ?? GAME_RESOLUTIONS["4k"];
  const scaleRatio = uiScale / 0.5333;
  // Blend linear ratio so extreme scales stay clean while every resolution & scale change is unmistakably visible
  const visual = (1 + (scaleRatio - 1) * 0.82) * spec.densityFactor;
  return Math.max(0.62, Math.min(1.38, Number(visual.toFixed(3))));
}

export function computeVirtualViewport(resolution: GameResolutionKey, uiScale: number) {
  const spec = GAME_RESOLUTIONS[resolution] ?? GAME_RESOLUTIONS["4k"];
  const safeScale = Math.max(0.4, Math.min(1.15, uiScale));
  const virtualH = Math.round(768 / safeScale);
  const virtualW = Math.round((virtualH * spec.width) / spec.height);
  const ppPerfect = 768 / spec.height;
  const ppMult = ppPerfect / safeScale;
  return { virtualW, virtualH, ppPerfect, ppMult };
}
