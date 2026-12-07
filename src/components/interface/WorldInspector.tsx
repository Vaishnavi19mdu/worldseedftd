import { Hammer, Lock, MapPin, Sparkles } from 'lucide-react';
import { BUILDING_CATALOG } from '../../data';
import {
  canAffordCost,
  canUpgradeBuildingWithGold,
  getEffectiveBuildingCost,
  getEffectiveDailyYield,
  GOLD_BUILDING_UPGRADE_COST,
  isBlueprintUnlocked,
} from '../../engine';
import type { IslandTile, WorldState } from '../../types';
import { formatResourceSummary } from '../../utilities';
import { Button } from '../ui/Button';
import { GoldIcon } from '../ui/GoldIcon';

interface WorldInspectorProps {
  tile: IslandTile | null;
  world: WorldState;
  onPlaceBuilding?: (blueprintId: string, tileId: string) => void;
  onUpgradeBuilding?: (instanceId: string) => void;
}

export function WorldInspector({
  tile,
  world,
  onPlaceBuilding,
  onUpgradeBuilding,
}: WorldInspectorProps) {
  if (!tile) {
    return (
      <div className="space-y-2 text-sm text-[#3B352C]">
        <p className="font-display text-lg font-semibold text-[#030001]">
          Select a Terrain Region
        </p>
        <p className="text-xs text-[#5E574C]">
          Click or tap any region across the island to inspect its elevation, soil, and construction options.
        </p>
      </div>
    );
  }

  const placedBlueprint = tile.buildingId
    ? BUILDING_CATALOG.find((b) => b.id === tile.buildingId)
    : null;
  const placedInstance = tile.buildingId
    ? world.buildings.find((b) => b.tileId === tile.id)
    : undefined;
  const goldDeposit = world.goldState?.deposits.find((d) => d.tileId === tile.id);

  const compatibleBlueprints = BUILDING_CATALOG.filter((b) =>
    b.allowedTerrain.includes(tile.terrain)
  );

  const upgradeCheck = canUpgradeBuildingWithGold(world, placedInstance);

  return (
    <div className="space-y-4 min-w-0">
      <div className="flex items-start justify-between gap-3 border-b border-[rgba(112,66,20,0.14)] pb-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#52796F] font-ui flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Plot ({tile.col + 1}, {tile.row + 1})
            </span>
          </p>
          <h3 className="font-display text-xl font-semibold capitalize text-[#030001]">
            {tile.terrain} Region
          </h3>
          {tile.isExpansion && (
            <p className="text-[11px] font-medium text-[#2E8B57]">
              Eastern Horizon Expansion Plot
            </p>
          )}
        </div>
        <span className="text-xs text-[#5E574C] tabular-nums shrink-0">
          Elev. {tile.elevation}
        </span>
      </div>

      {goldDeposit && (
        <div className="rounded-[10px] border border-[#C89B2B]/40 bg-[#FAF4DE] p-2.5 flex items-center gap-2.5 text-xs">
          <GoldIcon className="w-4 h-4 shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold text-[#704214]">Natural Gold Vein</p>
            <p className="text-[11px] text-[#5E574C] tabular-nums">
              {goldDeposit.remainingYield > 0
                ? `${goldDeposit.remainingYield}/${goldDeposit.maxYield} mineral nuggets ready · Villagers gather during daytime`
                : 'Vein tapped for today · Replenishes next morning'}
            </p>
          </div>
        </div>
      )}

      {placedBlueprint ? (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#01411C] font-ui">
                Active Structure
              </p>
              {placedInstance?.upgraded && (
                <span className="inline-flex items-center gap-1 rounded-[6px] border border-[#C89B2B]/45 bg-[#FAF4DE] px-2 py-0.5 text-[10px] font-semibold text-[#704214]">
                  <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Gilded</span>
                </span>
              )}
            </div>
            <p className="font-display text-lg font-semibold text-[#030001]">
              {placedBlueprint.name}
            </p>
            <p className="text-xs text-[#3B352C]">{placedBlueprint.summary}</p>
            <p className="text-xs text-[#52796F] tabular-nums">
              Daily Yield:{' '}
              {formatResourceSummary(getEffectiveDailyYield(world, placedBlueprint))}
              {placedInstance?.upgraded ? ' · +1 Harmony (Gilded)' : ''}
            </p>
          </div>

          {placedInstance && !placedInstance.upgraded && onUpgradeBuilding && (
            <div className="rounded-[10px] border border-[rgba(112,66,20,0.16)] bg-[#F5F2E9] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#030001]">Gild &amp; Fortify</span>
                <span className="text-[11px] text-[#704214] tabular-nums">
                  {GOLD_BUILDING_UPGRADE_COST.gold} Gold · {GOLD_BUILDING_UPGRADE_COST.stone} Stone
                </span>
              </div>
              <p className="text-[11px] text-[#5E574C]">
                Adds gilded rooftop finial trim and +1 permanent daily Harmony yield.
              </p>
              <Button
                variant="accent"
                disabled={!upgradeCheck.allowed}
                onClick={() => onUpgradeBuilding(placedInstance.instanceId)}
                className="w-full py-1.5 min-h-[36px] text-xs"
              >
                <GoldIcon className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {upgradeCheck.allowed
                    ? 'Fortify with Gold (+30 XP)'
                    : upgradeCheck.reason ?? 'Unavailable'}
                </span>
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <p className="text-xs font-medium text-[#3B352C] font-ui">
            Open Ground · Compatible Structures
          </p>
          {compatibleBlueprints.length === 0 ? (
            <p className="text-xs text-[#5E574C]">
              No structures are designed for this terrain type yet.
            </p>
          ) : (
            <div className="space-y-2">
              {compatibleBlueprints.map((bp) => {
                const unlocked = isBlueprintUnlocked(world, bp);
                const effectiveCost = getEffectiveBuildingCost(world, bp);
                const enoughRes = canAffordCost(world.resources, effectiveCost);
                const enoughAp = world.energy >= bp.apCost;
                const canBuild = unlocked && enoughRes && enoughAp;
                return (
                  <div
                    key={bp.id}
                    className="rounded-[10px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9] p-2.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#030001] break-words">
                        {bp.name}
                      </p>
                      <p className="text-[11px] text-[#5E574C] tabular-nums break-words">
                        {unlocked
                          ? `${bp.apCost} AP · ${formatResourceSummary(effectiveCost)}`
                          : 'Requires Terrace Irrigation research'}
                      </p>
                    </div>
                    {onPlaceBuilding &&
                      (unlocked ? (
                        <Button
                          variant="primary"
                          disabled={!canBuild}
                          onClick={() => onPlaceBuilding(bp.id, tile.id)}
                          className="px-3 py-1.5 min-h-[36px] text-xs shrink-0"
                        >
                          <Hammer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Build</span>
                        </Button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#704214] px-2 py-1 shrink-0">
                          <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Locked</span>
                        </span>
                      ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
