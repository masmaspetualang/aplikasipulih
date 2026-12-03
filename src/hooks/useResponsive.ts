import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

/**
 * Returns false during web SSR and React's initial hydration pass so server HTML
 * and initial client render match, then returns true immediately after hydration.
 */
export function useHydrated(): boolean {
  const clientHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  return Platform.OS !== 'web' || clientHydrated;
}

/**
 * Hydration-safe responsive breakpoints. During web SSR/initial hydration both
 * desktop and wide remain false, matching server HTML before adapting to browser width.
 */
export function useResponsive() {
  const hydrated = useHydrated();
  const { width, height } = useWindowDimensions();
  const effectiveWidth = hydrated ? width : 0;

  return {
    hydrated,
    width: effectiveWidth,
    height: hydrated ? height : 0,
    desktop: Platform.OS === 'web' && hydrated && effectiveWidth >= 980,
    wide: hydrated && effectiveWidth >= 760,
  };
}
