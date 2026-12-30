import { useCallback, useEffect, useState } from 'react';
import { getAppById } from '../config/apps.registry';

export type HubView = 'home' | 'storage' | 'settings' | 'install' | 'app';

export interface RouteState {
  view: HubView;
  appId: string | null;
  subPath: string;
}

export function parseHashRoute(hash: string): RouteState {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean || clean === 'home') return { view: 'home', appId: null, subPath: '' };
  if (clean === 'storage') return { view: 'storage', appId: null, subPath: '' };
  if (clean === 'settings') return { view: 'settings', appId: null, subPath: '' };
  if (clean === 'install') return { view: 'install', appId: null, subPath: '' };

  if (clean.startsWith('app/')) {
    const rest = clean.slice(4);
    const qIdx = rest.indexOf('?');
    const appId = qIdx >= 0 ? rest.slice(0, qIdx) : rest;
    const queryStr = qIdx >= 0 ? rest.slice(qIdx + 1) : '';
    const params = new URLSearchParams(queryStr);
    const subPath = params.get('path') || '';

    if (getAppById(appId)) {
      return { view: 'app', appId, subPath };
    }
  }

  return { view: 'home', appId: null, subPath: '' };
}

export function formatHashRoute(route: RouteState): string {
  if (route.view === 'app' && route.appId) {
    if (route.subPath) {
      const qs = new URLSearchParams({ path: route.subPath }).toString();
      return `#app/${route.appId}?${qs}`;
    }
    return `#app/${route.appId}`;
  }
  return `#${route.view}`;
}

export function useHashRouter() {
  const [route, setRoute] = useState<RouteState>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { view: 'home', appId: null, subPath: '' }
  );

  useEffect(() => {
    const onHash = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: RouteState) => {
    const targetHash = formatHashRoute(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(next);
  }, []);

  return { route, navigate };
}
