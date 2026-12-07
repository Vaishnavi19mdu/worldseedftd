import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const mediaList = window.matchMedia(query);
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches);
    setMatches(mediaList.matches);
    mediaList.addEventListener('change', onChange);
    return () => mediaList.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

export function useResponsiveLayout() {
  const isTabletUp = useMediaQuery('(min-width: 768px)');
  const isLaptopUp = useMediaQuery('(min-width: 1024px)');

  return {
    isMobile: !isTabletUp,
    isTablet: isTabletUp && !isLaptopUp,
    isLaptop: isLaptopUp,
  };
}
