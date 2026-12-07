import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  Shield,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  CameraControls,
  ClothingCustomizer,
  useAudio,
  WorldScene,
} from '../components';
import { BiomeIslandIllustration } from '../components/world/BiomeIslandIllustration';
import { EmblemBadge } from '../components/world/EmblemBadge';
import { WorldModeAura } from '../components/world/WorldModeAura';
import type { CameraActionSignal } from '../components/world3d/WorldCamera';
import {
  BIOME_CATALOG,
  BIOME_LIST,
  getClothingPalette,
  getWorldEmblem,
  getWorldModeSpec,
  WORLD_EMBLEMS,
  WORLD_MODE_LIST,
} from '../data';
import { generateIslandTiles } from '../engine';
import { useWorld } from '../hooks';
import type { BiomeId, ResourcePool, WorldEmblemId, WorldMode } from '../types';
import { cn, formatResourceSummary } from '../utilities';

const SAMPLE_SEEDS = [
  'clover-tide-01',
  'amber-gull-07',
  'frost-pine-14',
  'moss-harbor-23',
  'sage-lantern-09',
];

const CREATION_STEPS = [
  { step: 1, title: 'Island & Biome', short: 'Biome' },
  { step: 2, title: 'World Mode', short: 'Mode' },
  { step: 3, title: 'Civilization', short: 'Identity' },
  { step: 4, title: 'World Preview', short: 'Preview' },
] as const;

export function WorldCreationScreen() {
  const { createWorld } = useWorld();
  const { playCue } = useAudio();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [biomeId, setBiomeId] = useState<BiomeId>('verdant');
  const [worldMode, setWorldMode] = useState<WorldMode>('standard');
  const [civilizationName, setCivilizationName] = useState('Fernhollow');
  const [islandName, setIslandName] = useState('Fernhollow Isle');
  const [islandNameEdited, setIslandNameEdited] = useState(false);
  const [emblemId, setEmblemId] = useState<WorldEmblemId>('sprout_leaf');
  const [clothingColorId, setClothingColorId] = useState('forest_green');
  const [seedPhrase, setSeedPhrase] = useState('clover-tide-01');

  const [camSignal, setCamSignal] = useState<CameraActionSignal>({
    resetCounter: 0,
    zoomStep: 0,
    zoomCounter: 0,
  });

  const selectedBiome = BIOME_CATALOG[biomeId];
  const selectedMode = getWorldModeSpec(worldMode);
  const selectedEmblem = getWorldEmblem(emblemId);
  const selectedPalette = getClothingPalette(clothingColorId);

  const previewResources: ResourcePool = useMemo(
    () => ({
      timber: Math.max(
        4,
        14 +
          (selectedBiome.startingBonus.timber ?? 0) +
          (selectedMode.startingResourceOffset.timber ?? 0)
      ),
      stone: Math.max(
        3,
        10 +
          (selectedBiome.startingBonus.stone ?? 0) +
          (selectedMode.startingResourceOffset.stone ?? 0)
      ),
      grain: Math.max(
        4,
        12 +
          (selectedBiome.startingBonus.grain ?? 0) +
          (selectedMode.startingResourceOffset.grain ?? 0)
      ),
      harmony: Math.max(
        4,
        10 +
          (selectedBiome.startingBonus.harmony ?? 0) +
          (selectedMode.startingResourceOffset.harmony ?? 0)
      ),
      gold: 0,
    }),
    [selectedBiome, selectedMode]
  );

  const previewTiles = useMemo(() => {
    const tiles = generateIslandTiles(seedPhrase, biomeId);
    const center = tiles.find((t) => t.col === 2 && t.row === 2);
    if (center) {
      center.terrain = 'meadow';
      center.buildingId = 'timber_hearth';
    }
    return tiles;
  }, [seedPhrase, biomeId]);

  const handleShuffleSeed = () => {
    const currentIdx = SAMPLE_SEEDS.indexOf(seedPhrase);
    const next = SAMPLE_SEEDS[(currentIdx + 1) % SAMPLE_SEEDS.length];
    setSeedPhrase(next);
  };

  const handleCivNameChange = (value: string) => {
    setCivilizationName(value);
    if (!islandNameEdited) {
      const trimmed = value.trim();
      setIslandName(trimmed ? `${trimmed} Isle` : 'Fernhollow Isle');
    }
  };

  const handleCreateMyWorld = () => {
    createWorld({
      name: civilizationName.trim() || 'Fernhollow',
      islandName: islandName.trim() || civilizationName.trim() || 'Fernhollow Isle',
      seedPhrase: seedPhrase.trim() || 'clover-tide-01',
      biomeId,
      worldMode,
      emblemId,
      clothingColorId,
    });
    playCue('enter-world');
    navigate('/home', { state: { justEnteredWorld: true } });
  };

  return (
    <div className="min-h-screen w-full bg-[#F5F2E9] p-4 sm:p-6 lg:p-8 flex flex-col gap-5">
      <header className="max-w-[1360px] w-full mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#01411C] hover:text-[#2E8B57] cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Back to Welcome</span>
        </button>

        {/* 4-Step Progress Indicator */}
        <nav aria-label="World creation steps" className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {CREATION_STEPS.map((item) => {
            const isCurrent = step === item.step;
            const isCompleted = step > item.step;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => {
                  if (item.step <= step) setStep(item.step);
                }}
                disabled={item.step > step}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[9px] px-2.5 py-1.5 text-xs font-medium border transition-colors min-h-[34px]',
                  isCurrent
                    ? 'bg-[#01411C] text-[#F5F2E9] border-[#01411C]'
                    : isCompleted
                      ? 'bg-[#C8D5B9]/65 text-[#01411C] border-[#2E8B57]/40 cursor-pointer hover:bg-[#C8D5B9]'
                      : 'bg-[#FAF8F2] text-[#5E574C] border-[rgba(112,66,20,0.16)] opacity-65 cursor-not-allowed'
                )}
              >
                <span className="tabular-nums font-semibold">{item.step}.</span>
                <span className="hidden sm:inline">{item.title}</span>
                <span className="sm:hidden">{item.short}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div className="max-w-[1360px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Interactive 3D Island Viewport */}
        <div className="lg:col-span-6 xl:col-span-7 relative min-h-[300px] sm:min-h-[400px] lg:min-h-[580px] rounded-[16px] overflow-hidden border border-[rgba(112,66,20,0.18)] shadow-[0_4px_18px_rgba(3,0,1,0.06)]">
          <WorldScene
            seedPhrase={seedPhrase}
            biomeId={biomeId}
            tiles={previewTiles}
            clothingColorId={clothingColorId}
            interactiveCamera={true}
            autoRotate={false}
            showInhabitants={true}
            cameraPosition={[11.2, 8.6, 11.2]}
            cameraTarget={[0, 0.5, 0]}
            cameraSignal={camSignal}
          />

          <div className="absolute top-3.5 left-3.5 z-10 rounded-[10px] border border-[rgba(112,66,20,0.18)] bg-[#F5F2E9]/94 px-3.5 py-2 flex items-center gap-2.5 max-w-[calc(100%-6.5rem)]">
            <EmblemBadge emblemId={emblemId} clothingColorId={clothingColorId} size="sm" />
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#52796F] font-ui truncate">
                {selectedBiome.name} · {selectedMode.name}
              </p>
              <p className="font-display text-sm sm:text-base font-semibold text-[#030001] truncate">
                {islandName.trim() || 'Fernhollow Isle'}
              </p>
            </div>
          </div>

          <div className="absolute top-3.5 right-3.5 z-10">
            <CameraControls
              onZoomIn={() =>
                setCamSignal((s) => ({ ...s, zoomStep: 1, zoomCounter: s.zoomCounter + 1 }))
              }
              onZoomOut={() =>
                setCamSignal((s) => ({ ...s, zoomStep: -1, zoomCounter: s.zoomCounter + 1 }))
              }
              onReset={() =>
                setCamSignal((s) => ({ ...s, resetCounter: s.resetCounter + 1 }))
              }
            />
          </div>
        </div>

        {/* 4-Step Ceremony Form Panel */}
        <section className="lg:col-span-6 xl:col-span-5 rounded-[16px] border border-[rgba(112,66,20,0.16)] bg-[#FAF8F2] p-5 sm:p-7 flex flex-col justify-between gap-6 min-w-0">
          {step === 1 && (
            <div className="space-y-5 min-w-0">
              <div>
                <p className="text-xs font-medium text-[#52796F] font-ui">
                  Step 1 of 4 · Choose Your Island &amp; Biome
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#030001]">
                  Shape Your Horizon
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#3B352C]">
                  Each biome brings distinct terrain contours, coastal trees, and starting island stores.
                </p>
              </div>

              <div className="space-y-3">
                {BIOME_LIST.map((biome) => {
                  const active = biome.id === biomeId;
                  return (
                    <button
                      key={biome.id}
                      type="button"
                      onClick={() => setBiomeId(biome.id)}
                      className={cn(
                        'w-full text-left rounded-[12px] p-3.5 border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0',
                        active
                          ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                          : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                      )}
                    >
                      <BiomeIslandIllustration
                        biomeId={biome.id}
                        className="w-24 h-16 shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base font-semibold text-[#030001]">
                            {biome.name}
                          </span>
                          {active && (
                            <span className="text-[11px] font-semibold text-[#01411C] inline-flex items-center gap-1 shrink-0">
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Selected</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#3B352C]">{biome.tagline}</p>
                        <p className="text-[11px] text-[#52796F] font-medium">
                          Trait bonus: {formatResourceSummary(biome.startingBonus)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 min-w-0">
              <div>
                <p className="text-xs font-medium text-[#52796F] font-ui">
                  Step 2 of 4 · Choose Your World Mode
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#030001]">
                  Set Stewardship Pacing
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#3B352C]">
                  Review how starting stores, building costs, and daily harvests behave before confirming your world.
                </p>
              </div>

              <WorldModeAura worldMode={worldMode} clothingColorId={clothingColorId} />

              <div className="space-y-3">
                {WORLD_MODE_LIST.map((mode) => {
                  const active = mode.id === worldMode;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setWorldMode(mode.id)}
                      className={cn(
                        'w-full text-left rounded-[12px] p-4 border transition-colors cursor-pointer space-y-2 min-w-0',
                        active
                          ? 'bg-[#C8D5B9]/45 border-[#01411C]'
                          : 'bg-[#F5F2E9] border-[rgba(112,66,20,0.16)] hover:border-[#7F5933]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display text-base font-semibold text-[#030001]">
                            {mode.name}
                          </p>
                          <p className="text-xs text-[#52796F] font-medium">
                            {mode.subtitle}
                          </p>
                        </div>
                        <Shield
                          className={cn(
                            'w-4 h-4 shrink-0',
                            active ? 'text-[#01411C]' : 'text-[#704214]'
                          )}
                          aria-hidden="true"
                        />
                      </div>

                      <p className="text-xs text-[#3B352C]">{mode.description}</p>

                      <ul className="space-y-1 pt-1 border-t border-[rgba(112,66,20,0.1)]">
                        {mode.rules.map((rule) => (
                          <li key={rule} className="text-[11px] text-[#3B352C] flex items-start gap-1.5">
                            <span className="text-[#01411C] font-bold" aria-hidden="true">•</span>
                            <span>{rule}</span>
                          </li>
                        ))}
                      </ul>

                      {mode.plannedNote && (
                        <p className="text-[11px] text-[#704214] italic">
                          {mode.plannedNote}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 min-w-0">
              <div>
                <p className="text-xs font-medium text-[#52796F] font-ui">
                  Step 3 of 4 · Customize Your Civilization
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#030001]">
                  Name, Emblem &amp; Attire
                </h1>
              </div>

              {/* Civilization Name, Island Name, Coastline Seed */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#3B352C] font-ui">
                    Civilization Name
                  </span>
                  <input
                    type="text"
                    value={civilizationName}
                    onChange={(e) => handleCivNameChange(e.target.value)}
                    maxLength={28}
                    required
                    className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#FFFFFF] px-3 py-2 text-sm text-[#030001] focus:border-[#01411C] focus:outline-none"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[#3B352C] font-ui">
                    Island Name
                  </span>
                  <input
                    type="text"
                    value={islandName}
                    onChange={(e) => {
                      setIslandNameEdited(true);
                      setIslandName(e.target.value);
                    }}
                    maxLength={28}
                    required
                    className="w-full rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#FFFFFF] px-3 py-2 text-sm text-[#030001] focus:border-[#01411C] focus:outline-none"
                  />
                </label>
              </div>

              {/* Coastline Seed */}
              <div className="space-y-1">
                <span className="block text-xs font-medium text-[#3B352C] font-ui">
                  Coastline Seed
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={seedPhrase}
                    onChange={(e) => setSeedPhrase(e.target.value)}
                    maxLength={40}
                    className="w-full min-w-0 rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#FFFFFF] px-3 py-2 text-sm text-[#030001] focus:border-[#01411C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleShuffleSeed}
                    title="Shuffle coastline seed"
                    aria-label="Shuffle coastline seed"
                    className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-[10px] border border-[rgba(112,66,20,0.22)] bg-[#E2DFD2] text-[#030001] hover:bg-[#C8D5B9] cursor-pointer"
                  >
                    <Dices className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Civilization Emblem Picker */}
              <div className="space-y-2">
                <span className="block text-xs font-medium text-[#3B352C] font-ui">
                  Civilization Emblem · {selectedEmblem.label}
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {WORLD_EMBLEMS.map((emb) => {
                    const active = emb.id === emblemId;
                    return (
                      <button
                        key={emb.id}
                        type="button"
                        onClick={() => setEmblemId(emb.id)}
                        aria-label={emb.label}
                        title={`${emb.label}: ${emb.meaning}`}
                        className={cn(
                          'rounded-[10px] border p-2 flex flex-col items-center gap-1 cursor-pointer transition-colors',
                          active
                            ? 'border-[#01411C] bg-[#C8D5B9]/45'
                            : 'border-[rgba(112,66,20,0.16)] bg-[#F5F2E9] hover:border-[#7F5933]'
                        )}
                      >
                        <EmblemBadge
                          emblemId={emb.id}
                          clothingColorId={clothingColorId}
                          size="sm"
                        />
                        <span className="text-[10px] font-medium text-[#030001] text-center leading-tight">
                          {emb.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Redesigned Circular Swatch Clothing Picker */}
              <div className="rounded-[12px] border border-[rgba(112,66,20,0.14)] bg-[#F5F2E9]/60 p-4">
                <ClothingCustomizer
                  selectedColorId={clothingColorId}
                  onSelectColor={setClothingColorId}
                  embedded
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5 min-w-0">
              <div>
                <p className="text-xs font-medium text-[#52796F] font-ui">
                  Step 4 of 4 · Final World Preview
                </p>
                <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#030001]">
                  Ready to Seed Your World
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-[#3B352C]">
                  Confirm your civilization details before your seven settlers light the first Timber Hearth.
                </p>
              </div>

              <div className="rounded-[14px] border border-[rgba(112,66,20,0.18)] bg-[#F5F2E9] p-4 space-y-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <EmblemBadge
                    emblemId={emblemId}
                    clothingColorId={clothingColorId}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#52796F] font-ui">
                      {selectedEmblem.label}
                    </p>
                    <h2 className="font-display text-xl font-semibold text-[#030001] break-words">
                      {civilizationName.trim() || 'Fernhollow'}
                    </h2>
                    <p className="text-xs text-[#3B352C] break-words">
                      Home Island: <span className="font-semibold">{islandName.trim() || 'Fernhollow Isle'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3 border-t border-[rgba(112,66,20,0.12)]">
                  <BiomeIslandIllustration biomeId={biomeId} className="w-20 h-14 shrink-0" />
                  <div className="min-w-0 text-xs space-y-0.5">
                    <p className="font-semibold text-[#030001]">
                      {selectedBiome.name} Biome · {selectedMode.name}
                    </p>
                    <p className="text-[#3B352C]">
                      Clothing: {selectedPalette.label} · Seed: <span className="font-mono">{seedPhrase || 'clover-tide-01'}</span>
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-[rgba(112,66,20,0.12)] text-xs">
                  <div className="rounded-[10px] bg-[#FAF8F2] border border-[rgba(112,66,20,0.12)] p-2.5">
                    <p className="text-[#5E574C]">Starting Population</p>
                    <p className="font-semibold text-[#030001] tabular-nums">
                      7 settlers · 1 Timber Hearth
                    </p>
                  </div>
                  <div className="rounded-[10px] bg-[#FAF8F2] border border-[rgba(112,66,20,0.12)] p-2.5">
                    <p className="text-[#5E574C]">Daily Energy</p>
                    <p className="font-semibold text-[#01411C] tabular-nums">
                      3 Action Points / day
                    </p>
                  </div>
                  <div className="col-span-2 rounded-[10px] bg-[#FAF8F2] border border-[rgba(112,66,20,0.12)] p-2.5">
                    <p className="text-[#5E574C]">Starting Stores ({selectedMode.name})</p>
                    <p className="font-semibold text-[#030001] tabular-nums">
                      {previewResources.timber} Timber · {previewResources.stone} Stone · {previewResources.grain} Grain · {previewResources.harmony} Harmony · {previewResources.gold ?? 0} Gold
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Wizard Navigation Footer */}
          <div className="pt-4 border-t border-[rgba(112,66,20,0.14)] flex flex-wrap items-center justify-between gap-3">
            {step > 1 ? (
              <Button
                variant="secondary"
                onClick={() => setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev))}
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Back</span>
              </Button>
            ) : (
              <span className="text-xs text-[#5E574C]">
                Saved locally · No account required
              </span>
            )}

            {step < 4 ? (
              <Button
                variant="primary"
                onClick={() => setStep((prev) => (prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev))}
                className="ml-auto"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleCreateMyWorld}
                className="ml-auto"
              >
                <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Create My World</span>
              </Button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
