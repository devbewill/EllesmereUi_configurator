export interface RGBColor {
  r: number;
  g: number;
  b: number;
  a?: number;
}

export interface FramePosition {
  point: string;
  relPoint: string;
  x: number;
  y: number;
}

export type MainUnitKey = "player" | "target" | "focus";
export type MiniUnitKey = "targettarget" | "focustarget" | "pet";
export type AllUnitKey = MainUnitKey | MiniUnitKey | "boss";

export type UnitFramesSubPage =
  | "main"
  | "boss"
  | "mini"
  | "aurabars"
  | "unlock"
  | "presets";

export type EUIThemeKey =
  | "EllesmereUI Forever"
  | "EllesmereUI"
  | "Horde"
  | "Alliance"
  | "Midnight"
  | "Dark";

export interface PreviewSimulationState {
  playerClass: string;
  hpPercent: number;
  powerPercent: number;
  absorbPercent: number;
  healAbsorbPercent: number;
  inCombat: boolean;
  casting: boolean;
  uninterruptible: boolean;
  targetReaction: "hostile" | "neutral" | "friendly";
  targetClassification: "normal" | "elite" | "rare" | "rareelite";
  comboPoints: number;
  threatPercent: number;
  /** Optional JiberishIcons addon overlay style (e.g. "none" or "ji:fabledclass") */
  jiberishIconPack: string;
}

export type UnitSettings = Record<string, any>;
export type UnitFramesProfile = Record<string, any>;
