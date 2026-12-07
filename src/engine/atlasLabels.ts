import type { AtlasIslandSpec } from '../types';

export interface ViewportRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CameraTransform {
  tx: number;
  ty: number;
  scale: number;
}

export interface ComputedAtlasLabel {
  islandId: string;
  text: string;
  isHome: boolean;
  isSelected: boolean;
  isCharted: boolean;
  isNewlyDiscovered: boolean;
  mode: 'full' | 'compact';
  anchorX: number;
  anchorY: number;
  box: ViewportRect;
  needsLeaderLine: boolean;
  leaderStartX: number;
  leaderStartY: number;
  leaderEndX: number;
  leaderEndY: number;
}

function rectsOverlap(a: ViewportRect, b: ViewportRect, gap = 6): boolean {
  return !(
    a.x + a.width + gap <= b.x ||
    b.x + b.width + gap <= a.x ||
    a.y + a.height + gap <= b.y ||
    b.y + b.height + gap <= a.y
  );
}

function intersectionArea(a: ViewportRect, b: ViewportRect): number {
  const xOverlap = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const yOverlap = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  return xOverlap * yOverlap;
}

function clampRectToViewport(
  rect: ViewportRect,
  viewportWidth: number,
  viewportHeight: number,
  pad = 10
): ViewportRect {
  const maxX = Math.max(pad, viewportWidth - rect.width - pad);
  const maxY = Math.max(pad, viewportHeight - rect.height - pad);
  return {
    ...rect,
    x: Math.max(pad, Math.min(maxX, rect.x)),
    y: Math.max(pad, Math.min(maxY, rect.y)),
  };
}

function closestPointOnRect(rect: ViewportRect, px: number, py: number): { x: number; y: number } {
  return {
    x: Math.max(rect.x, Math.min(rect.x + rect.width, px)),
    y: Math.max(rect.y, Math.min(rect.y + rect.height, py)),
  };
}

export function computeSmartAtlasLabels(params: {
  islands: AtlasIslandSpec[];
  homeName: string;
  selectedIslandId: string;
  exploredIds: string[];
  newlyDiscoveredId: string | null;
  camera: CameraTransform;
  viewportWidth: number;
  viewportHeight: number;
}): ComputedAtlasLabel[] {
  const {
    islands,
    homeName,
    selectedIslandId,
    exploredIds,
    newlyDiscoveredId,
    camera,
    viewportWidth,
    viewportHeight,
  } = params;

  if (viewportWidth <= 40 || viewportHeight <= 40) return [];

  // Screen-space obstacles: HUD panels + Compass Rose
  const hudExclusionRects: ViewportRect[] = [
    // Top-left Island Identity Panel
    {
      x: 8,
      y: 8,
      width: Math.min(278, viewportWidth * 0.62),
      height: 76,
    },
    // Bottom-right MiniMap + Zoom controls stack
    {
      x: Math.max(8, viewportWidth - (viewportWidth < 520 ? 154 : 176)),
      y: Math.max(8, viewportHeight - (viewportWidth < 520 ? 150 : 168)),
      width: viewportWidth < 520 ? 148 : 170,
      height: viewportWidth < 520 ? 144 : 162,
    },
  ];

  // Compass rose in SVG coordinates (92, 452)
  const compassScreenX = camera.tx + 92 * camera.scale;
  const compassScreenY = camera.ty + 452 * camera.scale;
  const compassRadius = 40 * camera.scale;
  const compassRect: ViewportRect = {
    x: compassScreenX - compassRadius,
    y: compassScreenY - compassRadius,
    width: compassRadius * 2,
    height: compassRadius * 2,
  };

  // Precompute all island silhouette bounding boxes in viewport space
  const islandRects: Record<string, ViewportRect> = {};
  const islandScreens: Record<string, { sx: number; sy: number; rx: number; ry: number }> = {};

  for (const isl of islands) {
    const sx = camera.tx + isl.x * camera.scale;
    const sy = camera.ty + isl.y * camera.scale;
    const rx = Math.max(28, 56 * camera.scale);
    const ry = Math.max(22, 42 * camera.scale);
    islandScreens[isl.id] = { sx, sy, rx, ry };
    islandRects[isl.id] = {
      x: sx - rx,
      y: sy - ry,
      width: rx * 2,
      height: ry * 2,
    };
  }

  // Prioritize selected island first, then home, then newly discovered, then others
  const orderedIslands = [...islands].sort((a, b) => {
    const score = (isl: AtlasIslandSpec) => {
      if (isl.id === selectedIslandId) return 0;
      if (isl.kind === 'home') return 1;
      if (isl.id === newlyDiscoveredId) return 2;
      return 3;
    };
    return score(a) - score(b);
  });

  const placedLabelRects: ViewportRect[] = [];
  const results: ComputedAtlasLabel[] = [];

  for (const isl of orderedIslands) {
    const isHome = isl.kind === 'home';
    const isSelected = isl.id === selectedIslandId;
    const isCharted = isHome || exploredIds.includes(isl.id);
    const isNewlyDiscovered = newlyDiscoveredId === isl.id;
    const displayName = isHome ? `${homeName} — You` : isl.name;

    const screen = islandScreens[isl.id];
    const { sx, sy, rx, ry } = screen;

    // Skip labels for islands completely outside the visible viewport
    if (
      sx < -60 ||
      sx > viewportWidth + 60 ||
      sy < -60 ||
      sy > viewportHeight + 60
    ) {
      continue;
    }

    const labelW = Math.round(Math.max(124, Math.min(198, displayName.length * 7.6 + 30)));
    const labelH = 26;

    // Candidate offsets relative to island screen center
    const prefSign = isl.labelOffsetY < 0 ? -1 : 1;
    const candidateVectors: Array<[number, number]> = [
      [0, prefSign * (ry + 22)],
      [0, -prefSign * (ry + 22)],
      [rx + labelW / 2 + 14, 0],
      [-(rx + labelW / 2 + 14), 0],
      [rx * 0.8 + labelW * 0.35, prefSign * (ry + 22)],
      [-(rx * 0.8 + labelW * 0.35), prefSign * (ry + 22)],
      [rx * 0.8 + labelW * 0.35, -prefSign * (ry + 22)],
      [-(rx * 0.8 + labelW * 0.35), -prefSign * (ry + 22)],
      [0, prefSign * (ry + 54)],
      [0, -prefSign * (ry + 54)],
    ];

    let bestRect: ViewportRect | null = null;
    let bestPenalty = Number.POSITIVE_INFINITY;

    for (const [dx, dy] of candidateVectors) {
      const rawRect: ViewportRect = {
        x: sx + dx - labelW / 2,
        y: sy + dy - labelH / 2,
        width: labelW,
        height: labelH,
      };
      const clamped = clampRectToViewport(rawRect, viewportWidth, viewportHeight, 10);

      let penalty = 0;

      // Penalize clamping displacement slightly
      penalty += Math.hypot(clamped.x - rawRect.x, clamped.y - rawRect.y) * 1.6;
      // Distance from island center
      const centerX = clamped.x + clamped.width / 2;
      const centerY = clamped.y + clamped.height / 2;
      penalty += Math.hypot(centerX - sx, centerY - sy) * 0.25;

      // Avoid ALL island silhouettes
      for (const other of islands) {
        const iRect = islandRects[other.id];
        if (rectsOverlap(clamped, iRect, 4)) {
          penalty += 8000 + intersectionArea(clamped, iRect) * 8;
        }
      }

      // Avoid compass rose
      if (rectsOverlap(clamped, compassRect, 4)) {
        penalty += 6000 + intersectionArea(clamped, compassRect) * 6;
      }

      // Avoid HUD overlays
      for (const hud of hudExclusionRects) {
        if (rectsOverlap(clamped, hud, 6)) {
          penalty += 12000 + intersectionArea(clamped, hud) * 10;
        }
      }

      // Avoid already placed labels
      for (const existing of placedLabelRects) {
        if (rectsOverlap(clamped, existing, 6)) {
          penalty += 10000 + intersectionArea(clamped, existing) * 10;
        }
      }

      if (penalty < bestPenalty) {
        bestPenalty = penalty;
        bestRect = clamped;
      }
    }

    const chosen = bestRect ?? {
      x: sx - labelW / 2,
      y: sy + ry + 14,
      width: labelW,
      height: labelH,
    };

    // If non-selected island is still heavily colliding on very compact screens, switch to compact marker
    const isCritical = isSelected || isHome;
    const isCollidingBadly = bestPenalty >= 7500;
    const mode: 'full' | 'compact' = !isCritical && isCollidingBadly ? 'compact' : 'full';

    if (mode === 'full') {
      placedLabelRects.push(chosen);
    }

    const labelCenterX = chosen.x + chosen.width / 2;
    const labelCenterY = chosen.y + chosen.height / 2;
    const distFromIsland = Math.hypot(labelCenterX - sx, labelCenterY - sy);
    const edgePoint = closestPointOnRect(chosen, sx, sy);

    // Shoreline start point along vector toward label
    const dirX = labelCenterX - sx;
    const dirY = labelCenterY - sy;
    const dirLen = Math.max(1, Math.hypot(dirX, dirY));
    const leaderStartX = sx + (dirX / dirLen) * Math.min(rx * 0.78, distFromIsland * 0.45);
    const leaderStartY = sy + (dirY / dirLen) * Math.min(ry * 0.78, distFromIsland * 0.45);

    results.push({
      islandId: isl.id,
      text: displayName,
      isHome,
      isSelected,
      isCharted,
      isNewlyDiscovered,
      mode,
      anchorX: sx,
      anchorY: sy,
      box: chosen,
      needsLeaderLine: mode === 'full' && distFromIsland > Math.max(rx, ry) + 22,
      leaderStartX,
      leaderStartY,
      leaderEndX: edgePoint.x,
      leaderEndY: edgePoint.y,
    });
  }

  return results;
}
