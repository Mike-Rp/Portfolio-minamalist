export type PageOrigin = { route: string; depth: number };

export function pageBackDestination() {
  const origin = history.state?.pageOrigin as PageOrigin | undefined;
  if (typeof origin?.route === 'string' && origin.route.startsWith('/') && !origin.route.startsWith('//') && new URL(origin.route, location.origin).origin === location.origin) {
    const path = new URL(origin.route, location.origin).pathname;
    return { path: origin.route, label: path === '/' ? 'Back to Home' : path === '/projects' ? 'Back to Projects' : 'Back', depth: origin.depth };
  }
  return { path: '/', label: 'Home', depth: 0 };
}
