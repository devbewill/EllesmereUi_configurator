import React, { useEffect, useRef, useState } from "react";
import type { ClientKind, ProfileGlobals } from "../../codec/profileCodec.ts";
import { ColorsPanel } from "./ColorsPanel.tsx";
import { DisplayPanel } from "./DisplayPanel.tsx";
import { FriendlyPlatesPanel } from "./FriendlyPlatesPanel.tsx";
import { GeneralAurasPanel } from "./GeneralAurasPanel.tsx";
import {
  NameplatePreviewStage,
  type NameplateComponentSelection,
} from "./NameplatePreview.tsx";
import { NameplatePresetGalleryPanel } from "./NameplatePresetGalleryPanel.tsx";
import type { NameplatePreset } from "./presets.ts";
import { TargetFocusHoverPanel } from "./TargetFocusHoverPanel.tsx";
import type {
  NameplateComponentId,
  NameplatesProfile,
  NameplatesSubPage,
  NameplateSimState,
} from "./types.ts";

interface Props {
  subPage: NameplatesSubPage;
  onChangeSubPage: (tab: NameplatesSubPage) => void;
  client: ClientKind;
  profile: NameplatesProfile;
  profileGlobals?: ProfileGlobals;
  sim: NameplateSimState;
  onSimChange: (next: NameplateSimState) => void;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
  onUpdateFonts?: (patch: { global?: string; outlineMode?: string }) => void;
  activePresetId: string | null;
  onApplyPreset: (preset: NameplatePreset) => void;
}

const COMPONENT_TARGET_MAP: Record<
  NameplateComponentId,
  { tab: NameplatesSubPage; anchor: string }
> = {
  style: { tab: "display", anchor: "np-style" },
  healthBar: { tab: "display", anchor: "np-health" },
  castBar: { tab: "display", anchor: "np-cast" },
  castIcon: { tab: "display", anchor: "np-cast" },
  classPower: { tab: "display", anchor: "np-classres" },
  debuffs: { tab: "general", anchor: "np-auras" },
  buffs: { tab: "general", anchor: "np-auras" },
  cc: { tab: "general", anchor: "np-auras" },
  raidMarker: { tab: "display", anchor: "np-slots" },
  classification: { tab: "display", anchor: "np-slots" },
  textTop: { tab: "display", anchor: "np-text" },
  textRight: { tab: "display", anchor: "np-text" },
  textLeft: { tab: "display", anchor: "np-text" },
  textCenter: { tab: "display", anchor: "np-text" },
  textCorners: { tab: "display", anchor: "np-text" },
  targetEffects: { tab: "tfh", anchor: "np-target" },
  targetArrows: { tab: "tfh", anchor: "np-arrows" },
  focusEffects: { tab: "tfh", anchor: "np-focus" },
  threatColors: { tab: "colors", anchor: "np-threat" },
  enemyColors: { tab: "colors", anchor: "np-enemy-colors" },
  friendlyPlate: { tab: "friendly", anchor: "np-friendly-players" },
};

const QUICK_JUMP_BY_TAB: Record<NameplatesSubPage, { id: string; label: string }[]> = {
  display: [
    { id: "np-style", label: "Style & Borders" },
    { id: "np-health", label: "Health Bar" },
    { id: "np-cast", label: "Cast Bar" },
    { id: "np-classres", label: "Class Resource" },
    { id: "np-slots", label: "Core Positions" },
    { id: "np-text", label: "Text & Font" },
  ],
  colors: [
    { id: "np-enemy-colors", label: "Enemy Colors" },
    { id: "np-threat", label: "Threat & Aggro" },
    { id: "np-cast-colors", label: "Cast Colors" },
  ],
  tfh: [
    { id: "np-target", label: "Target Effects" },
    { id: "np-arrows", label: "Target Arrows" },
    { id: "np-focus", label: "Focus" },
    { id: "np-hover", label: "Hover" },
  ],
  friendly: [
    { id: "np-friendly-players", label: "Friendly Players" },
    { id: "np-friendly-npcs", label: "Friendly NPCs" },
  ],
  general: [
    { id: "np-auras", label: "Auras & CC" },
    { id: "np-behavior", label: "Stacking & Hitbox" },
    { id: "np-extras", label: "Execute & Extras" },
  ],
  presets: [],
};

export const NameplatesWorkspace: React.FC<Props> = ({
  subPage,
  onChangeSubPage,
  client,
  profile,
  profileGlobals,
  sim,
  onSimChange,
  onUpdate,
  onUpdateFonts,
  activePresetId,
  onApplyPreset,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const [lastSelectedLabel, setLastSelectedLabel] = useState<string | null>(null);

  const scrollToAnchor = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.classList.remove("eui-section-flash");
    void el.offsetWidth;
    el.classList.add("eui-section-flash");
  };

  useEffect(() => {
    if (!pendingAnchor) return;
    const t = window.setTimeout(() => {
      scrollToAnchor(pendingAnchor);
      setPendingAnchor(null);
    }, 60);
    return () => window.clearTimeout(t);
  }, [subPage, pendingAnchor]);

  const handleSelectComponent = (sel: NameplateComponentSelection) => {
    const dest = COMPONENT_TARGET_MAP[sel.component];
    setLastSelectedLabel(sel.label);
    if (!dest) return;
    if (dest.tab !== subPage) {
      setPendingAnchor(dest.anchor);
      onChangeSubPage(dest.tab);
    } else {
      scrollToAnchor(dest.anchor);
    }
  };

  const quickJumps = QUICK_JUMP_BY_TAB[subPage] ?? [];

  if (subPage === "presets") {
    return (
      <div className="eui-panel-split">
        <div className="eui-pinned-dock">
          <NameplatePreviewStage
            profile={profile}
            profileGlobals={profileGlobals}
            sim={sim}
            onSimChange={onSimChange}
            onSelectComponent={handleSelectComponent}
            lastSelectedLabel={lastSelectedLabel}
          />
        </div>
        <div className="eui-scroll-body" ref={scrollRef}>
          <NameplatePresetGalleryPanel
            client={client}
            currentProfile={profile}
            profileGlobals={profileGlobals}
            activePresetId={activePresetId}
            onApplyPreset={onApplyPreset}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="eui-panel-split">
      {/* Pinned live Nameplates preview (stays fixed while scrolling) */}
      <div className="eui-pinned-dock">
        <NameplatePreviewStage
          profile={profile}
          profileGlobals={profileGlobals}
          sim={sim}
          onSimChange={onSimChange}
          forceFriendly={subPage === "friendly"}
          onSelectComponent={handleSelectComponent}
          lastSelectedLabel={lastSelectedLabel}
        />

        {quickJumps.length > 0 && (
          <div className="eui-quick-nav" style={{ marginTop: 8 }}>
            {quickJumps.map((s) => (
              <button
                key={s.id}
                type="button"
                className="eui-quick-pill"
                onClick={() => scrollToAnchor(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable settings body */}
      <div className="eui-scroll-body" ref={scrollRef}>
        {subPage === "display" && (
          <DisplayPanel
            profile={profile}
            profileGlobals={profileGlobals}
            onUpdate={onUpdate}
            onUpdateFonts={onUpdateFonts}
          />
        )}
        {subPage === "colors" && <ColorsPanel profile={profile} onUpdate={onUpdate} />}
        {subPage === "tfh" && <TargetFocusHoverPanel profile={profile} onUpdate={onUpdate} />}
        {subPage === "friendly" && <FriendlyPlatesPanel profile={profile} onUpdate={onUpdate} />}
        {subPage === "general" && <GeneralAurasPanel profile={profile} onUpdate={onUpdate} />}
      </div>
    </div>
  );
};
