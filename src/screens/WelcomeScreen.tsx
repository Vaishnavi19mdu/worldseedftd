import { ArrowRight, Compass, LogIn, Sprout, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthPanel, Button, useAudio, WorldScene } from '../components';
import { generateIslandTiles } from '../engine';
import { useAuth, useWorld } from '../hooks';

export function WelcomeScreen() {
  const { world } = useWorld();
  const { session } = useAuth();
  const { playCue } = useAudio();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);

  // Showcase a living Verdant demo island on the Welcome stage
  const showcaseTiles = useMemo(() => {
    const tiles = generateIslandTiles('worldseed-welcome-grove', 'verdant');
    const hearth = tiles.find((t) => t.col === 2 && t.row === 2);
    const garden = tiles.find((t) => t.col === 1 && t.row === 2);
    const tower = tiles.find((t) => t.col === 3 && t.row === 1);
    const dock = tiles.find((t) => t.col === 2 && t.row === 4);
    if (hearth) hearth.buildingId = 'timber_hearth';
    if (garden) garden.buildingId = 'terraced_garden';
    if (tower) tower.buildingId = 'watch_lantern';
    if (dock) {
      dock.terrain = 'shore';
      dock.buildingId = 'reed_boathouse';
    }
    return tiles;
  }, []);

  const handleContinueWorld = () => {
    playCue('enter-world');
    navigate('/home', { state: { justEnteredWorld: true } });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between">
      {/* Full-Bleed 3D Atmospheric Island Backdrop */}
      <div className="absolute inset-0 z-0">
        <WorldScene
          seedPhrase="worldseed-welcome-grove"
          biomeId="verdant"
          tiles={showcaseTiles}
          interactiveCamera={true}
          autoRotate={true}
          gentleFloat={true}
          showInhabitants={true}
          cameraPosition={[12.8, 8.6, 12.8]}
          cameraTarget={[0, 0.3, 0]}
        />
      </div>

      {/* Top Minimal Brand Header */}
      <header className="relative z-10 pointer-events-none px-5 sm:px-8 lg:px-12 pt-5 sm:pt-7 flex items-center justify-between gap-4">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-[12px] border border-[rgba(112,66,20,0.18)] bg-[#F5F2E9]/92 px-4 py-2 shadow-[0_2px_10px_rgba(3,0,1,0.06)]">
          <Sprout className="w-5 h-5 text-[#2E8B57] shrink-0" aria-hidden="true" />
          <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#01411C]">
            WORLDSEED
          </span>
        </div>
      </header>

      {/* Bottom Editorial Title, Primary Actions & Bottom-Right Login Trigger */}
      <section className="relative z-10 pointer-events-none px-5 sm:px-8 lg:px-12 pb-6 sm:pb-10 pt-16 sm:pt-24 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="pointer-events-auto max-w-xl rounded-[16px] border border-[rgba(112,66,20,0.2)] bg-[#F5F2E9]/94 p-6 sm:p-8 shadow-[0_8px_28px_rgba(3,0,1,0.1)]">
          <p className="text-xs font-medium tracking-wide text-[#52796F] font-ui">
            Living Island Civilization · Drag to Orbit
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-semibold tracking-tight text-[#030001]">
            Seed a quiet island. Shape a living world.
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#3B352C] max-w-lg">
            Carve timbered hearths into forested hillsides, tend terraced gardens, read each morning’s chronicle, and drift beside neighboring shores.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={() => navigate('/create')}>
              <span>Create Your World</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Button>

            {world && (
              <Button variant="secondary" onClick={handleContinueWorld}>
                <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Continue {world.name}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Bottom-Right Compact Login Button matching Deep Forest & Parchment aesthetic */}
        <div className="pointer-events-auto self-end shrink-0">
          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            aria-label={session ? `Account signed in as ${session.name}` : 'Open Login panel'}
            className="inline-flex items-center gap-2 rounded-[12px] border border-[#F5F2E9]/35 bg-[#01411C]/95 hover:bg-[#2E8B57] text-[#F5F2E9] px-4 py-2.5 min-h-[42px] text-sm font-medium shadow-[0_6px_20px_rgba(3,0,1,0.18)] hover:shadow-[0_8px_24px_rgba(1,65,28,0.32)] active:scale-[0.98] transition-all duration-150 cursor-pointer"
          >
            {session ? (
              <>
                <UserCheck className="w-4 h-4 text-[#E1DE33] shrink-0" aria-hidden="true" />
                <span className="max-w-[140px] truncate">{session.name}</span>
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 text-[#F5F2E9] shrink-0" aria-hidden="true" />
                <span>Login</span>
              </>
            )}
          </button>
        </div>
      </section>

      <AuthPanel open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
