import type { ResourcePool } from '../../types';
import { GoldIcon } from './GoldIcon';

interface ResourceBarProps {
  resources: ResourcePool;
  energy?: number;
  maxEnergy?: number;
}

export function ResourceBar({ resources, energy, maxEnergy }: ResourceBarProps) {
  const items = [
    { label: 'Timber', value: resources.timber, isGold: false },
    { label: 'Stone', value: resources.stone, isGold: false },
    { label: 'Grain', value: resources.grain, isGold: false },
    { label: 'Harmony', value: resources.harmony, isGold: false },
    { label: 'Gold', value: resources.gold ?? 0, isGold: true },
  ];

  return (
    <div
      aria-label="Island stores"
      className="flex flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2 border-y border-[rgba(112,66,20,0.14)] py-3 text-sm"
    >
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          {item.isGold && <GoldIcon className="w-3.5 h-3.5 shrink-0" />}
          <span className={item.isGold ? 'text-[#704214] font-medium font-ui' : 'text-[#5E574C] font-ui'}>
            {item.label}
          </span>
          <span
            className={
              item.isGold
                ? 'font-semibold text-[#704214] tabular-nums'
                : 'font-semibold text-[#030001] tabular-nums'
            }
          >
            {item.value}
          </span>
        </div>
      ))}
      {typeof energy === 'number' && typeof maxEnergy === 'number' && (
        <div className="flex items-baseline gap-2 sm:ml-auto">
          <span className="text-[#5E574C] font-ui">Daily Energy</span>
          <span className="font-semibold text-[#01411C] tabular-nums">
            {energy}/{maxEnergy}
          </span>
        </div>
      )}
    </div>
  );
}
