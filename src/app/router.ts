import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'map' }
  | { name: 'lesson'; match: number; lesson: number }
  | { name: 'rewards' }
  | { name: 'rescue' }
  | { name: 'parent' };

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, '');
  if (path === '/map') return { name: 'map' };
  if (path === '/rewards') return { name: 'rewards' };
  if (path === '/rescue') return { name: 'rescue' };
  if (path === '/parent') return { name: 'parent' };
  const m = /^\/lesson\/(\d+)\/(\d+)$/.exec(path);
  if (m) return { name: 'lesson', match: Number(m[1]), lesson: Number(m[2]) };
  return { name: 'home' };
}

export function routeHash(r: Route): string {
  switch (r.name) {
    case 'home': return '#/';
    case 'lesson': return `#/lesson/${r.match}/${r.lesson}`;
    default: return `#/${r.name}`;
  }
}

export function navigate(r: Route): void {
  window.location.hash = routeHash(r);
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
