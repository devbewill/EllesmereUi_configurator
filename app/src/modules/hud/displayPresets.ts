export type GameResolutionKey = "4k" | "2k" | "1080p";

export interface ResolutionSpec {
  key: GameResolutionKey;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  recommendedScale: number;
  recommendedNote: string;
  quickScales: Array<{ value: number; label: string }>;
}

export const GAME_RESOLUTIONS: Record<GameResolutionKey, ResolutionSpec> = {
  "4k": {
    key: "4k",
    label: "4K UHD (3840×2160)",
    shortLabel: "4K",
    width: 3840,
    height: 2160,
    recommendedScale: 0.5333,
    recommendedNote: "1.5× nitido 4K (leggibilità ideale stile 1440p)",
    quickScales: [
      { value: 0.4, label: "0.40 Min EUI" },
      { value: 0.5333, label: "0.53 Consigliato" },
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
    quickScales: [
      { value: 0.64, label: "0.64 Compatto" },
      { value: 0.7111, label: "0.71 Pixel-Perfect" },
      { value: 0.85, label: "0.85 Grande" },
    ],
  },
};

export function detectResolutionKey(screenH?: number): GameResolutionKey {
  if (!screenH) return "4k";
  if (screenH >= 1900) return "4k";
  if (screenH >= 1300) return "2k";
  return "1080p";
}

/**
 * Computes visual widget scale factor inside the 1280x720 preview canvas so
 * changing UI Scale or switching 4K / 2K / 1080p reflects real WoW proportions.
 * Baseline 1.0x corresponds to 4K/2K at 0.5333 (virtual height = 1440).
 */
export function computeHudWidgetScale(uiScale: number): number {
  const ratio = uiScale / 0.5333;
  // Softly dampened so the 16:9 preview always stays legible while clearly reacting
  const visual = 1 + (ratio - 1) * 0.65;
  return Math.max(0.72, Math.min(1.32, Number(visual.toFixed(3))));
}
