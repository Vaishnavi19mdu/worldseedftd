import { useContext } from 'react';
import { WorldContext, type WorldContextValue } from '../state/WorldContext';

export function useWorld(): WorldContextValue {
  const context = useContext(WorldContext);
  if (!context) {
    throw new Error('useWorld must be used inside a WorldProvider');
  }
  return context;
}

export const useGame = useWorld;

