import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { BiomeId, WorldTimeOfDay } from '../../types';

export interface TimeAtmosphereSpec {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  ambientIntensity: number;
  windowGlow: number;
  starOpacity: number;
  moonOpacity: number;
  cloudTint: string;
  isDarkTheme: boolean;
}

export const WORLD_TIME_ORDER: WorldTimeOfDay[] = ['dawn', 'day', 'sunset', 'night'];

export const WORLD_TIME_LABELS: Record<WorldTimeOfDay, string> = {
  dawn: 'Dawn',
  day: 'Day',
  sunset: 'Sunset',
  night: 'Night',
};

export function getTimeAtmosphere(
  time: WorldTimeOfDay,
  biomeId: BiomeId
): TimeAtmosphereSpec {
  const isFrost = biomeId === 'frost';
  const isArid = biomeId === 'arid';

  switch (time) {
    case 'dawn':
      return {
        skyTop: isFrost ? '#7D9AB3' : '#8BA9C2',
        skyMid: '#C9C4CF',
        skyBottom: isArid ? '#F7D9BC' : '#F4DFCA',
        fogColor: isFrost ? '#CADAE6' : '#EADAC8',
        fogNear: 20,
        fogFar: 58,
        sunPosition: [15, 6.2, 9],
        sunColor: '#FAD19C',
        sunIntensity: 1.38,
        hemiSky: '#D6E4F0',
        hemiGround: '#7F5933',
        hemiIntensity: 0.65,
        ambientIntensity: 0.35,
        windowGlow: 0.72,
        starOpacity: 0.14,
        moonOpacity: 0.25,
        cloudTint: '#FAF0E2',
        isDarkTheme: false,
      };
    case 'day':
      return {
        skyTop: isFrost ? '#93B7CE' : isArid ? '#84B7D0' : '#7DB0CB',
        skyMid: isFrost ? '#C7DCE8' : '#C2DCE8',
        skyBottom: isFrost ? '#EFF3F6' : isArid ? '#F7E7CF' : '#F5F2E9',
        fogColor: isFrost ? '#DCE8EF' : isArid ? '#F0E4CF' : '#E6ECE3',
        fogNear: 22,
        fogFar: 64,
        sunPosition: [11, 16.5, 10],
        sunColor: isFrost ? '#EEF5FA' : isArid ? '#FFF0D4' : '#FFF8E6',
        sunIntensity: 1.78,
        hemiSky: isFrost ? '#D8ECF8' : '#CFE6F3',
        hemiGround: isArid ? '#8E6139' : '#6A7B56',
        hemiIntensity: 0.76,
        ambientIntensity: 0.38,
        windowGlow: 0.1,
        starOpacity: 0,
        moonOpacity: 0,
        cloudTint: '#FFFFFF',
        isDarkTheme: false,
      };
    case 'sunset':
      return {
        skyTop: '#3E3556',
        skyMid: '#A65F73',
        skyBottom: isFrost ? '#E2A38C' : '#EAAB6F',
        fogColor: '#D9967B',
        fogNear: 18,
        fogFar: 52,
        sunPosition: [-16, 4.0, 8],
        sunColor: '#F29356',
        sunIntensity: 1.6,
        hemiSky: '#E69285',
        hemiGround: '#4A3422',
        hemiIntensity: 0.56,
        ambientIntensity: 0.28,
        windowGlow: 1.45,
        starOpacity: 0.32,
        moonOpacity: 0.18,
        cloudTint: '#F7C9B4',
        isDarkTheme: false,
      };
    case 'night':
      return {
        skyTop: '#081222',
        skyMid: '#12223C',
        skyBottom: '#1C324C',
        fogColor: '#13243B',
        fogNear: 18,
        fogFar: 50,
        sunPosition: [-11.2, 11.5, -15.8],
        sunColor: '#C8DCF0',
        sunIntensity: 0.78,
        hemiSky: '#52796F',
        hemiGround: '#141920',
        hemiIntensity: 0.46,
        ambientIntensity: 0.3,
        windowGlow: 2.35,
        starOpacity: 0.94,
        moonOpacity: 0.98,
        cloudTint: '#596F88',
        isDarkTheme: true,
      };
  }
}

interface WorldTimeContextValue {
  worldTime: WorldTimeOfDay;
  nextWorldTime: WorldTimeOfDay;
  setWorldTime: (time: WorldTimeOfDay) => void;
  cycleWorldTime: () => WorldTimeOfDay;
}

const WorldTimeContext = createContext<WorldTimeContextValue | null>(null);

export function WorldTimeProvider({ children }: { children: ReactNode }) {
  const [worldTime, setWorldTime] = useState<WorldTimeOfDay>('day');

  useEffect(() => {
    document.documentElement.setAttribute('data-world-time', worldTime);
  }, [worldTime]);

  const nextWorldTime = useMemo(() => {
    const idx = WORLD_TIME_ORDER.indexOf(worldTime);
    return WORLD_TIME_ORDER[(idx + 1) % WORLD_TIME_ORDER.length];
  }, [worldTime]);

  const cycleWorldTime = useCallback(() => {
    const idx = WORLD_TIME_ORDER.indexOf(worldTime);
    const next = WORLD_TIME_ORDER[(idx + 1) % WORLD_TIME_ORDER.length];
    setWorldTime(next);
    return next;
  }, [worldTime]);

  const value = useMemo<WorldTimeContextValue>(
    () => ({
      worldTime,
      nextWorldTime,
      setWorldTime,
      cycleWorldTime,
    }),
    [worldTime, nextWorldTime, cycleWorldTime]
  );

  return (
    <WorldTimeContext.Provider value={value}>{children}</WorldTimeContext.Provider>
  );
}

export function useWorldTime(): WorldTimeContextValue {
  const ctx = useContext(WorldTimeContext);
  if (!ctx) {
    throw new Error('useWorldTime must be used inside WorldTimeProvider');
  }
  return ctx;
}
