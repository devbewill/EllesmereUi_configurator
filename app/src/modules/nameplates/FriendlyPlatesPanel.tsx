import React from "react";
import {
  DualRow,
  EuiColorPicker,
  EuiDropdown,
  EuiSlider,
  EuiToggle,
  RowsGroup,
  SectionHeader,
} from "../../components/eui/Widgets.tsx";
import { NP_FRIENDLY_BELOW_OPTIONS } from "./catalog.ts";
import type { NameplatesProfile } from "./types.ts";

interface Props {
  profile: NameplatesProfile;
  onUpdate: (patch: Partial<NameplatesProfile>) => void;
}

export const FriendlyPlatesPanel: React.FC<Props> = ({ profile: p, onUpdate }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* FRIENDLY PLAYERS */}
      <SectionHeader
        id="np-friendly-players"
        title="Friendly Players"
        subtitle="Modalità Name-Only o Health Bar per giocatori alleati (es. Rog Ness)"
      />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Friendly Player Nameplates"
              value={p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ showFriendlyPlayers: v })}
            />
          }
          right={
            <EuiToggle
              label="Name Only Mode"
              hint="Mostra solo il nome stilizzato senza barra della vita"
              value={p.friendlyNameOnly}
              disabled={!p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ friendlyNameOnly: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Class Color Friendly Players"
              value={p.classColorFriendly}
              disabled={!p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ classColorFriendly: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Friendly Bar / Name Color"
              value={p.friendlyNameOnly ? p.friendlyNameColor : p.friendlyBarColor}
              disabled={!p.showFriendlyPlayers || p.classColorFriendly}
              onChange={(c) =>
                p.friendlyNameOnly ? onUpdate({ friendlyNameColor: c }) : onUpdate({ friendlyBarColor: c })
              }
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Name Only Font Size"
              value={p.friendlyNameSize}
              min={8}
              max={24}
              step={1}
              disabled={!p.showFriendlyPlayers || !p.friendlyNameOnly}
              onChange={(v) => onUpdate({ friendlyNameSize: v })}
            />
          }
          right={
            <EuiSlider
              label="Bar Mode Name Size"
              value={p.friendlyNameTextSize}
              min={8}
              max={20}
              step={1}
              disabled={!p.showFriendlyPlayers || p.friendlyNameOnly}
              onChange={(v) => onUpdate({ friendlyNameTextSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiSlider
              label="Friendly Bar Width"
              value={p.friendlyHealthBarWidth}
              min={80}
              max={240}
              step={1}
              disabled={!p.showFriendlyPlayers || p.friendlyNameOnly}
              onChange={(v) => onUpdate({ friendlyHealthBarWidth: v })}
            />
          }
          right={
            <EuiSlider
              label="Friendly Bar Height"
              value={p.friendlyHealthBarHeight}
              min={6}
              max={32}
              step={1}
              disabled={!p.showFriendlyPlayers || p.friendlyNameOnly}
              onChange={(v) => onUpdate({ friendlyHealthBarHeight: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiDropdown
              label="Subtitle Below Name"
              value={p.friendlyBelowName}
              options={NP_FRIENDLY_BELOW_OPTIONS}
              disabled={!p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ friendlyBelowName: v as NameplatesProfile["friendlyBelowName"] })}
            />
          }
          right={
            <EuiSlider
              label="Subtitle Font Size"
              value={p.friendlyBelowNameSize}
              min={8}
              max={18}
              step={1}
              disabled={!p.showFriendlyPlayers || p.friendlyBelowName === "none"}
              onChange={(v) => onUpdate({ friendlyBelowNameSize: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Guild Brackets <Guild>"
              value={p.friendlyBelowNameGuildBrackets}
              disabled={p.friendlyBelowName === "none" || p.friendlyBelowName === "title"}
              onChange={(v) => onUpdate({ friendlyBelowNameGuildBrackets: v })}
            />
          }
          right={
            <EuiColorPicker
              label="Subtitle Color"
              value={p.friendlyBelowNameColor}
              disabled={p.friendlyBelowName === "none"}
              onChange={(c) => onUpdate({ friendlyBelowNameColor: c })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Show Player Level"
              value={p.friendlyShowLevel}
              disabled={!p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ friendlyShowLevel: v })}
            />
          }
          right={
            <EuiToggle
              label="Show <AFK> / <DND> Tags"
              value={p.friendlyStatusTagAFK}
              disabled={!p.showFriendlyPlayers}
              onChange={(v) => onUpdate({ friendlyStatusTagAFK: v, friendlyStatusTagDND: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiToggle
              label="Click-Through Friendly Plates"
              value={p.friendlyClickThrough}
              onChange={(v) => onUpdate({ friendlyClickThrough: v })}
            />
          }
          right={
            <EuiToggle
              label="Limit To Party / Raid Only"
              value={p.friendlyPlatePartyOnly}
              onChange={(v) => onUpdate({ friendlyPlatePartyOnly: v })}
            />
          }
        />
      </RowsGroup>

      {/* FRIENDLY NPCS */}
      <SectionHeader id="np-friendly-npcs" title="Friendly NPCs" subtitle="Mercanti, quest giver e NPC alleati" />
      <RowsGroup>
        <DualRow
          left={
            <EuiToggle
              label="Show Friendly NPC Nameplates"
              value={p.showFriendlyNPCs}
              onChange={(v) => onUpdate({ showFriendlyNPCs: v })}
            />
          }
          right={
            <EuiToggle
              label="Show NPC Titles (<Innkeeper>)"
              value={p.showNPCTitles}
              disabled={!p.showFriendlyNPCs}
              onChange={(v) => onUpdate({ showNPCTitles: v })}
            />
          }
        />
        <DualRow
          left={
            <EuiColorPicker
              label="NPC Name Color"
              value={p.friendlyNPCNameColor}
              disabled={!p.showFriendlyNPCs}
              onChange={(c) => onUpdate({ friendlyNPCNameColor: c })}
            />
          }
          right={
            <EuiSlider
              label="NPC Name Size"
              value={p.friendlyNPCNameSize}
              min={8}
              max={20}
              step={1}
              disabled={!p.showFriendlyNPCs}
              onChange={(v) => onUpdate({ friendlyNPCNameSize: v })}
            />
          }
        />
      </RowsGroup>
    </div>
  );
};
