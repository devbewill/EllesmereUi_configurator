import type { RGBColor } from "../unitFrames/types.ts";

export type ExtraModuleId =
  | "actionbars"
  | "raidframes"
  | "cdm"
  | "resources"
  | "aurareminders"
  | "chat"
  | "minimap"
  | "questtracker"
  | "damagemeters"
  | "databars";

export interface ActionBarSlotConfig {
  enabled: boolean;
  numIcons: number;
  numRows: number;
  buttonWidth: number;
  buttonHeight: number;
  buttonPadding: number;
  orientation: "horizontal" | "vertical";
  hideKeybind: boolean;
  keybindFontSize: number;
  hideMacroText: boolean;
  macroFontSize: number;
  countFontSize: number;
  cooldownFontSize: number;
  borderEnabled: boolean;
  borderSize: number;
  borderColor: RGBColor;
  borderClassColor: boolean;
  bgEnabled: boolean;
  bgColor: RGBColor;
  barVisibility: "always" | "combat" | "mouseover";
  mouseoverEnabled: boolean;
  mouseoverAlpha: number;
  alwaysShowButtons: boolean;
  [key: string]: any;
}

export interface ActionBarsConfig {
  squareIcons: boolean;
  iconZoom: number;
  slotBgOpacity: number;
  slotBgColor: RGBColor;
  desaturateOnCooldown: boolean;
  cdSwipeAlpha: number;
  procGlowEnabled: boolean;
  procGlowColor: RGBColor;
  procGlowUseClassColor: boolean;
  showCastHighlight: boolean;
  hideBlizzardVehicleBar: boolean;
  useBlizzardStyle: boolean;
  bars: Record<string, ActionBarSlotConfig>;
  [key: string]: any;
}

export interface RaidFramesConfig {
  frameWidth: number;
  partyFrameHeight: number;
  raidFrameHeight: number;
  partyHorizontal: boolean;
  partyHideSelf: boolean;
  partySelfLast: boolean;
  healthBarTexture: string;
  healthBarOpacity: number;
  healthClassColored: boolean;
  customFillColor: RGBColor;
  powerHeight: number;
  powerShowForTank: boolean;
  borderSize: number;
  borderAlpha: number;
  namePosition: string;
  nameFontSize: number;
  healthTextPosition: string;
  roleIconPosition: string;
  roleIconHideInCombat: boolean;
  debuffCap: number;
  debuffPerRow: number;
  showDefensives: boolean;
  showBleedsAsOverlays: boolean;
  groupGrowth: string;
  [key: string]: any;
}

export interface CdmBarItem {
  key: string;
  name: string;
  enabled: boolean;
  iconSize: number;
  spacing: number;
  numRows: number;
  iconShape: "square" | "cropped" | "circle";
  borderSize: number;
  borderTexture: string;
  borderClassColor: boolean;
  showCooldownText: boolean;
  showKeybind: boolean;
  keybindSize: number;
  growDirection: string;
  barVisibility: string;
  [key: string]: any;
}

export interface CooldownManagerConfig {
  reskinBorders: boolean;
  cdmBars: {
    enabled: boolean;
    hideBuffsWhenInactive: boolean;
    desaturateInactiveBuffs: boolean;
    showInactiveBuffIcons: boolean;
    bars: Record<string, CdmBarItem>;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ResourceBarsConfig {
  general: {
    barTexture: string;
    orientation: "horizontal" | "vertical";
    anchorX: number;
    anchorY: number;
    [key: string]: any;
  };
  primary: {
    enabled: boolean;
    width: number;
    height: number;
    classColored: boolean;
    customColored: boolean;
    fillR: number;
    fillG: number;
    fillB: number;
    fillOpacity: number;
    bgR: number;
    bgG: number;
    bgB: number;
    bgA: number;
    borderSize: number;
    borderTexture: string;
    gradientEnabled: boolean;
    textFormat: string;
    textSize: number;
    [key: string]: any;
  };
  secondary: {
    enabled: boolean;
    pipWidth: number;
    pipHeight: number;
    pipSpacing: number;
    classColored: boolean;
    resourceColored: boolean;
    showText: boolean;
    textSize: number;
    borderSize: number;
    darkenPartialPips: boolean;
    [key: string]: any;
  };
  castBar: {
    enabled: boolean;
    classColored: boolean;
    gradientEnabled: boolean;
    showLastTick: boolean;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface AuraRemindersConfig {
  raidBuffs: {
    enabled: boolean;
    whereToShow: string;
    showWhen: string;
    [key: string]: any;
  };
  consumables: {
    enabled: boolean;
    whereToShow: string;
    showWithoutItem: boolean;
    [key: string]: any;
  };
  auras: {
    enabled: boolean;
    whereToShow: string;
    [key: string]: any;
  };
  display: {
    glowType: string;
    textSize: number;
    countSize: number;
    xOffset: number;
    yOffset: number;
    showUnder: boolean;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface ChatConfig {
  chat: {
    enabled: boolean;
    fontSize: number;
    tabFontSize: number;
    bgAlpha: number;
    bgR: number;
    bgG: number;
    bgB: number;
    classColorNames: boolean;
    timestampAll: boolean;
    abbreviateChannels: boolean;
    inputOnTop: boolean;
    idleFadeEnabled: boolean;
    idleFadeDelay: number;
    hideBorders: boolean;
    panelBorderThickness: number;
    panelBorderColor: RGBColor;
    activeUnderline: boolean;
    activeUnderlineColor: RGBColor;
    showCopy: boolean;
    showScroll: boolean;
    showGuild: boolean;
    showFriends: boolean;
    persistChatHistory: boolean;
    width?: number;
    height?: number;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface MinimapConfig {
  minimap: {
    mapSize: number;
    shape: "square" | "circle";
    showClock: boolean;
    clockFormat: "24h" | "12h";
    clockInside: boolean;
    locationMode: "always" | "mouseover" | "hidden";
    zoneShowSubZone: boolean;
    coordsBelow: boolean;
    diffTextEnabled: boolean;
    borderR: number;
    borderG: number;
    borderB: number;
    borderA: number;
    hideMail: boolean;
    hideTrackingButton: boolean;
    hideAddonButtons: boolean;
    scrollZoom: boolean;
    rotateMinimap: boolean;
    fpsTextSize: number;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface QuestTrackerConfig {
  questTracker: {
    // Display & Visibility
    enabled: boolean;
    customTrackerPick?: boolean;
    useBlizzardStyle?: boolean;
    useClassicStyle?: boolean;
    forceOnScreen: boolean;
    visibility: "always" | "combat" | "ooc" | "mouseover";
    hideInRaidMode: "always" | "boss" | "never";
    visOnlyInstances: boolean;
    visHideMounted: boolean;
    visHideNoTarget: boolean;
    visHideNoEnemy: boolean;
    visHideHousing: boolean;
    skinHeaders: boolean;
    showQuestIcons: boolean;
    hideAllObjectivesHeader?: boolean;

    // Background, Border & Corner Radius
    bgR: number;
    bgG: number;
    bgB: number;
    bgAlpha: number;
    bgGradientEnabled?: boolean;
    bgGradientColor?: RGBColor;
    customBgHover?: boolean;
    customBgFade?: boolean;
    bgBorderTexture?: string;
    bgBorderSize?: number;
    bgBorderColorMode?: "custom" | "accent" | "class";
    bgBorderColor?: RGBColor;
    bgCornerRadius?: number;

    // Header & Line
    headerFontSize: number;
    headerShowClassColor?: boolean;
    headerUseAccent?: boolean;
    headerR?: number;
    headerG?: number;
    headerB?: number;
    showTopLine: boolean;
    topLinePos?: "above" | "below";
    lineAlpha?: number;
    lineShowClassColor?: boolean;
    lineUseAccent?: boolean;
    lineR?: number;
    lineG?: number;
    lineB?: number;

    // Layout (EUI Custom Tracker)
    customWidth?: number;
    customMaxHeight?: number;
    customGrowUp?: boolean;
    customScrollbar?: "always" | "hover" | "hidden";
    customQuestSpacing?: number;
    customObjSpacing?: number;

    // Quest Text & Colors
    font?: string;
    titleFontSize: number;
    objectiveFontSize: number;
    titleR: number;
    titleG: number;
    titleB: number;
    completedR: number;
    completedG: number;
    completedB: number;
    focusR: number;
    focusG: number;
    focusB: number;
    hideFocusColor?: boolean;
    hideCompletedColor?: boolean;
    objProgressColor?: boolean;
    objStartR?: number;
    objStartG?: number;
    objStartB?: number;
    objMidR?: number;
    objMidG?: number;
    objMidB?: number;
    objEndR?: number;
    objEndG?: number;
    objEndB?: number;
    objDimCompleted?: boolean;
    objDimAlpha?: number;

    // Quest List (EUI Custom Tracker)
    customGroupByZone?: boolean;
    customZoneFontSize?: number;
    customZoneUseAccent?: boolean;
    customZoneR?: number;
    customZoneG?: number;
    customZoneB?: number;
    customWrapTitles?: boolean;
    customWrapObjectives?: boolean;
    customItemButtons?: boolean;
    customFlashUpdates?: boolean;
    customCollapseCompleted?: boolean;
    customQuestIcons?: "none" | "blizzard" | "map" | "dynamic";
    customQuestClick?: "details" | "log";

    // Tracking, Sorting & Filters
    questSortMode?: string;
    questSortCompleted?: "mixed" | "top" | "bottom";
    questSortThenBy?: string;
    filterEnabled?: boolean;
    filterZone?: boolean;
    filterCompleted?: boolean;
    filterTrivial?: boolean;
    filterRepeatable?: boolean;
    filterHeaderToggle?: boolean;
    autoTrackZone?: boolean;
    announceProgress?: boolean;
    soundObjective?: string;
    soundQuest?: string;

    // Extras & QoL
    autoAccept: boolean;
    autoAcceptPreventMulti: boolean;
    autoAcceptShiftEnable?: boolean;
    autoAcceptShiftSkip: boolean;
    autoAcceptIgnoreTrivial?: boolean;
    autoAcceptIgnoreOldExpansion?: boolean;
    autoTurnIn: boolean;
    autoTurnInShiftEnable?: boolean;
    autoTurnInShiftSkip: boolean;
    autoTurnInPickItems?: boolean;
    questItemHotkey?: string;
    wowheadQuestLinks?: boolean;
    wowheadQuestClientLanguage?: boolean;
    wowheadQuestComments?: boolean;

    [key: string]: any;
  };
  [key: string]: any;
}

export interface DamageMetersConfig {
  dm: {
    barHeight: number;
    barSpacing: number;
    barTexture: string;
    leftFontSize: number;
    rightFontSize: number;
    hdrFontSize: number;
    hdrHeight: number;
    showClassColor: boolean;
    bgAlpha: number;
    bgR: number;
    bgG: number;
    bgB: number;
    hdrBgAlpha: number;
    barFillAlpha: number;
    windowBorderSize: number;
    showPinnedSelf: boolean;
    numberFormat: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface DataBarsConfig {
  bars: Array<{
    id: number;
    name: string;
    enabled: boolean;
    thickness: number;
    length: number;
    fontScale: number;
    orientation: "H" | "V";
    theme: {
      style: string;
      euiAlpha: number;
      [key: string]: any;
    };
    [key: string]: any;
  }>;
  [key: string]: any;
}

export interface MythicTimerConfig {
  enabled: boolean;
  scale: number;
  showDungeonName: boolean;
  showEnemyBar: boolean;
  showKeyLevelOnTimer: boolean;
  barTexture: string;
  timerBarColor: RGBColor;
  enemyBarColor: RGBColor;
  titleUseAccent: boolean;
  [key: string]: any;
}

export interface QoLConfig {
  battleRes: { enabled: boolean; iconSize: number; textSize: number; [key: string]: any };
  bloodlust: { enabled: boolean; iconSize: number; borderUseClass: boolean; [key: string]: any };
  cursor: { castCircle: boolean; hex?: string; [key: string]: any };
  raidTools: { scale: number; showAs: string; [key: string]: any };
  [key: string]: any;
}

export interface ExtraModulesState {
  EllesmereUIActionBars: ActionBarsConfig;
  EllesmereUIRaidFrames: RaidFramesConfig;
  EllesmereUICooldownManager: CooldownManagerConfig;
  EllesmereUIResourceBars: ResourceBarsConfig;
  EllesmereUIAuraBuffReminders: AuraRemindersConfig;
  EllesmereUIChat: ChatConfig;
  EllesmereUIMinimap: MinimapConfig;
  EllesmereUIQuestTracker: QuestTrackerConfig;
  EllesmereUIDamageMeters: DamageMetersConfig;
  EllesmereUIDataBars: DataBarsConfig;
  EllesmereUIMythicTimer: MythicTimerConfig;
  EllesmereUIQoL: QoLConfig;
}
