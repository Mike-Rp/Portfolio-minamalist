export type ProjectOrigin = { key:string; route:string; top:number; depth:number; category?:string; projectId?:string };
export function projectBackDestination() {
  const origin = history.state?.projectOrigin as ProjectOrigin | undefined;
  return origin && origin.route.startsWith('/') && !origin.route.startsWith('//')
    ? { path: origin.route, label: origin.route.split(/[?#]/)[0] === '/' ? 'Back to Home' : origin.route.split(/[?#]/)[0] === '/projects' ? 'Back to Projects' : 'Back', contextual: true }
    : { path: '/projects', label: 'All projects', contextual: false };
}
