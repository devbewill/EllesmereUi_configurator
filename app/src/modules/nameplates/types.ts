import type { RGBColor as RGBA } from "../unitFrames/types.ts";

export type NameplatesSubPage =
  | "display"
  | "colors"
  | "tfh"
  | "friendly"
  | "general"
  | "presets";

export type NameplateComponentId =
  | "style"
  | "healthBar"
  | "castBar"
  | "castIcon"
  | "classPower"
  | "debuffs"
  | "buffs"
  | "cc"
  | "raidMarker"
  | "classification"
  | "textTop"
  | "textRight"
  | "textLeft"
  | "textCenter"
  | "textCorners"
  | "targetEffects"
  | "targetArrows"
  | "focusEffects"
  | "threatColors"
  | "enemyColors"
  | "friendlyPlate";

export interface NameplatesProfile {
  // Style & borders
  useBlizzardStyle: boolean;
  useClassicStyle: boolean;
  healthBarTexture: string;
  castBarTexture: string;
  healthTextureBg: boolean;
  castTextureBg: boolean;
  showBorder: boolean;
  borderSize: number;
  borderColor: RGBA;
  wrapBorderCastbar: boolean;
  wrapBorderSeam: boolean;
  customBorderEnabled: boolean;
  customBorderTexture: string;
  customBorderSize: number;
  customBorderColor: RGBA;
  customBorderAlpha: number;
  customBorderBehind: boolean;
  castIconCustomBorder: boolean;
  auraIconCustomBorder: boolean;

  // Health Bar geometry & bg
  /** Offset added to 150px base width (e.g. 6 -> 156px, 10 -> 160px) */
  healthBarWidth: number;
  healthBarHeight: number;
  bgAlpha: number;
  bgColor: RGBA;
  absorbStyle: string;
  absorbCleanAlpha: number;
  absorbColor: RGBA;
  absorbEdgeMode: string;

  // Cast Bar
  castBarHeight: number;
  castBarOffsetX: number;
  castBarOffsetY: number;
  castScale: number;
  focusCastHeight: number;
  castBarSparkEnabled: boolean;
  castOverlayEnabled: boolean;
  hideEnemyNameWhileCasting: boolean;
  castBgAlpha: number;
  castBgColor: RGBA;
  castBorderSize: number;
  castBorderColor: RGBA;
  castBar: RGBA;
  castBarUninterruptible: RGBA;
  castBarImportant: RGBA;
  importantCastColorEnabled: boolean;
  importantCastKickReadyAsInterruptible: boolean;
  castBarShieldEnabled: boolean;
  interruptReady: RGBA;
  interruptReadyColorEnabled: boolean;
  interruptMidCastEnabled: boolean;
  interruptMidCastColor: RGBA;
  interruptedFlashEnabled: boolean;
  interruptedFlashColor: RGBA;
  kickTickEnabled: boolean;
  kickTickColor: RGBA;
  importantCastGlow: boolean;
  importantCastGlowColor: RGBA;
  castTargetGlow: boolean;
  castTargetGlowColor: RGBA;

  // Cast Icon & Texts
  showCastIcon: boolean;
  castIconScale: number;
  castIconOffsetX: number;
  castIconOffsetY: number;
  castbarIconInWidth: boolean;
  castIconOnRight: boolean;
  castIconFullSize: boolean;
  castIconTargetBorder: boolean;
  hideCastIconBorder: boolean;
  castNameSide: string;
  castNameSize: number;
  castNameColor: RGBA;
  castNameOffsetX: number;
  castNameOffsetY: number;
  castNameWidthPct: number;
  castNameWrap: boolean;
  castCombineNameTarget: boolean;
  castTargetSide: string;
  castTargetSize: number;
  castTargetClassColor: boolean;
  castTargetColor: RGBA;
  castTargetOffsetX: number;
  castTargetOffsetY: number;
  showCastTimer: boolean;
  castTimerSide: string;
  castTimerSize: number;
  castTimerColor: RGBA;
  castTimerOffsetX: number;
  castTimerOffsetY: number;

  // Class Power on Target Nameplate
  showClassPower: boolean;
  classPowerPos: "top" | "bottom";
  classPowerYOffset: number;
  classPowerXOffset: number;
  classPowerScale: number;
  classPowerClassColors: boolean;
  classPowerCustomColor: RGBA;
  classPowerBgColor: RGBA;
  classPowerEmptyColor: RGBA;
  classPowerGap: number;
  classPowerShape: string;
  classPowerBorder: boolean;
  classPowerBorderColor: RGBA;
  classPowerBorderSize: number;
  classPowerEnergyBar: boolean;
  classPowerEnergyHeight: number;
  classPowerEnergyWidth: number;
  classPowerEnergyAnchor: "outer" | "inner";

  // Core Text Slots (8 slots)
  font: string;
  textSlotTop: string;
  textSlotTopSize: number;
  textSlotTopXOffset: number;
  textSlotTopYOffset: number;
  textSlotTopColor: RGBA;
  textSlotTopClassColor: boolean;
  textSlotRight: string;
  textSlotRightSize: number;
  textSlotRightXOffset: number;
  textSlotRightYOffset: number;
  textSlotRightColor: RGBA;
  textSlotRightClassColor: boolean;
  textSlotRightPctDecimal?: boolean;
  textSlotLeft: string;
  textSlotLeftSize: number;
  textSlotLeftXOffset: number;
  textSlotLeftYOffset: number;
  textSlotLeftColor: RGBA;
  textSlotLeftClassColor: boolean;
  textSlotCenter: string;
  textSlotCenterSize: number;
  textSlotCenterXOffset: number;
  textSlotCenterYOffset: number;
  textSlotCenterColor: RGBA;
  textSlotCenterClassColor: boolean;
  textSlotTopLeft: string;
  textSlotTopLeftSize: number;
  textSlotTopLeftXOffset: number;
  textSlotTopLeftYOffset: number;
  textSlotTopLeftColor: RGBA;
  textSlotTopLeftClassColor: boolean;
  textSlotTopRight: string;
  textSlotTopRightSize: number;
  textSlotTopRightXOffset: number;
  textSlotTopRightYOffset: number;
  textSlotTopRightColor: RGBA;
  textSlotTopRightClassColor: boolean;
  textSlotBottomLeft: string;
  textSlotBottomLeftSize: number;
  textSlotBottomLeftXOffset: number;
  textSlotBottomLeftYOffset: number;
  textSlotBottomLeftColor: RGBA;
  textSlotBottomLeftClassColor: boolean;
  textSlotBottomRight: string;
  textSlotBottomRightSize: number;
  textSlotBottomRightXOffset: number;
  textSlotBottomRightYOffset: number;
  textSlotBottomRightColor: RGBA;
  textSlotBottomRightClassColor: boolean;
  enemyNameTextSize: number;
  enemyNameTextReactionColor: boolean;
  enemyNameWidthPct: number;
  enemyNameWrap: boolean;
  nameYOffset: number;

  // Core Element Slots & Auras
  debuffSlot: string;
  buffSlot: string;
  ccSlot: string;
  raidMarkerPos: string;
  raidMarkerSize: number;
  nameRaidMarkerEnabled: boolean;
  nameRaidMarkerSize: number;
  classificationSlot: string;
  classificationHideRare: boolean;
  classificationHideQuest: boolean;
  rareEliteIconSize: number;
  factionSlot: string;
  topSlotSize: number;
  topSlotXOffset: number;
  topSlotYOffset: number;
  leftSlotSize: number;
  leftSlotXOffset: number;
  leftSlotYOffset: number;
  rightSlotSize: number;
  rightSlotXOffset: number;
  rightSlotYOffset: number;
  topleftSlotSize: number;
  topleftSlotXOffset: number;
  topleftSlotYOffset: number;
  toprightSlotSize: number;
  toprightSlotXOffset: number;
  toprightSlotYOffset: number;
  bottomSlotSize: number;
  bottomSlotXOffset: number;
  bottomSlotYOffset: number;
  maxDebuffs: number;
  showAllDebuffs: boolean;
  debuffIconSize: number;
  buffIconSize: number;
  ccIconSize: number;
  auraSpacing: number;
  debuffSpacing: number;
  buffSpacing: number;
  ccSpacing: number;
  debuffYOffset: number;
  sideAuraXOffset: number;
  debuffCropIcons: boolean;
  buffCropIcons: boolean;
  ccCropIcons: boolean;
  hideDebuffIconBorder: boolean;
  hideBuffIconBorder: boolean;
  hideCCIconBorder: boolean;
  auraDurationTextSize: number;
  auraDurationTextColor: RGBA;
  auraStackTextSize: number;
  auraStackTextColor: RGBA;
  auraStackTextPosition: string;
  debuffTimerPosition: string;
  pandemicGlow: boolean;
  pandemicGlowColor: RGBA;
  dispelGlow: boolean;
  dispelGlowColor: RGBA;
  dispelGlowUseTypeColor: boolean;

  // Enemy & Threat Colors
  enemyInCombat: RGBA;
  hostile: RGBA;
  neutral: RGBA;
  tapped: RGBA;
  caster: RGBA;
  miniboss: RGBA;
  boss: RGBA;
  questMobColorEnabled: boolean;
  questMobColor: RGBA;
  owBasicColoring: boolean;
  owBasicColor: RGBA;
  darkenEnemiesOOC: boolean;
  darkenOOCRecolor: boolean;
  darkenOOCColor: RGBA;
  castingEnemyColors: boolean;
  castingIntColor: RGBA;
  castingUnintColor: RGBA;
  enemyPlayerEnemyColor: boolean;
  threatColorMode: "never" | "instances" | "always";
  threatColorHealth: boolean;
  threatColorBorder: boolean;
  threatColorName: boolean;
  tankHasAggroEnabled: boolean;
  tankHasAggro: RGBA;
  tankLosingAggro: RGBA;
  tankNoAggro: RGBA;
  offTankAggroEnabled: boolean;
  offTankAggro: RGBA;
  dpsNoAggroEnabled: boolean;
  dpsNoAggro: RGBA;
  dpsNearAggro: RGBA;
  dpsHasAggro: RGBA;
  threatNearAggroGlow: boolean;
  threatPctEnabled: boolean;
  threatPctPosition: string;
  threatPctColorByThreat: boolean;
  threatPctSize: number;
  threatPctMode: "percent" | "gap";
  debuffColorsEnabled: boolean;
  debuffColorsBorder: boolean;

  // Target, Focus & Hover
  targetScale: number;
  minorEnemyScale: number;
  nonEliteEnemyScale: number;
  nonTargetAlpha: number;
  nonTargetKeepFocus: boolean;
  nonTargetCastFull: boolean;
  showTargetArrows: boolean;
  targetArrowStyle?: string;
  targetArrowDouble: boolean;
  targetArrowScale: number;
  targetArrowColor: RGBA;
  targetArrowClassColor: boolean;
  targetGlowStyle: string;
  targetGlowEllesmereUI?: boolean;
  targetGlowBorderColor?: boolean;
  targetGlowHighlight?: boolean;
  targetGlowBorderSize?: boolean;
  targetBorderSizeValue?: number;
  targetBorderColor: RGBA;
  targetGlowColor: RGBA;
  targetGlowAlpha: number;
  targetHighlightColor: RGBA;
  targetHighlightAlpha: number;
  targetColorEnabled: boolean;
  target: RGBA;
  targetOverlayTexture: string;
  targetOverlayAlpha: number;
  targetOverlayColor: RGBA;
  targetOverlayNoTint: boolean;
  focusColorEnabled: boolean;
  focus: RGBA;
  focusOverlayTexture: string;
  focusOverlayAlpha: number;
  focusOverlayColor: RGBA;
  focusOverlayNoTint: boolean;
  focusLetterEnabled: boolean;
  focusLetterAnchor: string;
  focusLetterSize: number;
  hoverColor: RGBA;
  hoverAlpha: number;
  hoverOverlayTexture: string;

  // Friendly Plates
  showFriendlyPlayers: boolean;
  friendlyNameOnly: boolean;
  friendlyNameOnlyInInstances: boolean;
  friendlyPlatePartyOnly: boolean;
  friendlyOthers: "nameonly" | "hidden";
  friendlyNameSize: number;
  friendlyNameTextSize: number;
  friendlyNameOnlyYOffset: number;
  friendlyPlateYOffset: number;
  friendlyHealthBarWidth: number;
  friendlyHealthBarHeight: number;
  classColorFriendly: boolean;
  friendlyNameClassColor: boolean;
  friendlyNameColor: RGBA;
  friendlyBarColor: RGBA;
  friendlyBelowName: "none" | "guild" | "title" | "both";
  friendlyBelowNameSize: number;
  friendlyBelowNameColor: RGBA;
  friendlyBelowNameClassColor: boolean;
  friendlyBelowNameGuildBrackets: boolean;
  friendlyBelowNameMatchNameColor: boolean;
  friendlyShowLevel: boolean;
  friendlyStatusTagAFK: boolean;
  friendlyStatusTagDND: boolean;
  friendlyClickThrough: boolean;
  friendlyTargetBorderFx: boolean;
  showFriendlyNPCs: boolean;
  friendlyShowMarkedNPCs: boolean;
  showNPCTitles: boolean;
  showNPCRaidMarker: boolean;
  friendlyNPCColor: RGBA;
  friendlyNPCNameColor: RGBA;
  friendlyNPCTitleColor: RGBA;
  friendlyNPCNameSize: number;
  friendlyNPCTitleSize: number;

  // General & Extras
  stackingEnabled: boolean;
  stackingFriendly: boolean;
  stackSpacingScale: number;
  hitboxScaleX: number;
  hitboxScaleY: number;
  nameplateSize: number;
  nameplateYOffset: number;
  clickableCastBar: boolean;
  outOfRangeMode: "disabled" | "auto" | "custom";
  outOfRangeAlpha: number;
  hashLineEnabled: boolean;
  hashLinePercent: number;
  hashLineColor: RGBA;
  lowHpGlow: boolean;
  rangeTextEnabled: boolean;
  rangeTextSize: number;
  rangeTextColor: RGBA;
  showSunderArmor: boolean;
  hideBloodPlagueCopies: boolean;
  showAuraTooltips: boolean;

  [key: string]: any;
}

export interface NameplateSimState {
  role: "dps" | "tank";
  threatState: "none" | "hasAggro" | "losing" | "noAggro" | "offTank";
  mobType: "normal" | "caster" | "miniboss" | "boss" | "neutral";
  hpPct: number;
  absorbPct: number;
  castKind: "none" | "interruptible" | "uninterruptible" | "important";
  castPct: number;
  kickReady: boolean;
  showAuras: boolean;
  playerClass: string;
  viewMode: "combat" | "friendly";
  hovered: boolean;
  oocNonTarget: boolean;
}
