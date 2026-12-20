import React from "react";
import { CLASS_SPRITE_GRID, getIconPackSheetUrl } from "../../modules/unitFrames/catalog.ts";

interface Props {
  pack: string;
  classToken: string;
  size: number;
  mirror?: boolean;
  style?: React.CSSProperties;
}

/**
 * Renders a crisp class icon cell from either EllesmereUI's 8x8 class-full
 * sprite sheets (/media/icons/eui-class/*.png) or JiberishIcons' 8x8 sheets
 * (/media/icons/jiberish/*.png).
 */
export const ClassIconSprite: React.FC<Props> = ({
  pack,
  classToken,
  size,
  mirror = false,
  style,
}) => {
  const url = getIconPackSheetUrl(pack);
  const [col, row] = CLASS_SPRITE_GRID[classToken] ?? CLASS_SPRITE_GRID.PALADIN;
  // For an 8x8 grid with background-size: 800% 800%, cell c sits at (c / 7) * 100%
  const posX = (col / 7) * 100;
  const posY = (row / 7) * 100;

  return (
    <div
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        backgroundImage: `url(${url})`,
        backgroundSize: "800% 800%",
        backgroundPosition: `${posX}% ${posY}%`,
        backgroundRepeat: "no-repeat",
        transform: mirror ? "scaleX(-1)" : undefined,
        ...style,
      }}
    />
  );
};
