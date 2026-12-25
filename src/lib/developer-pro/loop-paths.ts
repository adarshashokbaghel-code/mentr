/** Loop URL helpers — keep client bundles off the full editorial packs. */

export const DEVELOPER_PRO_EDUTORIAL_BASE = "/loop/edutorial";
export const DEVELOPER_PRO_SOLVE_BASE = "/loop/solve";
export const FEATURED_LOOP_SLUG = "existence-of-a-path";

export function edutorialPath(slug: string) {
  return `${DEVELOPER_PRO_EDUTORIAL_BASE}/${slug}`;
}

export function solvePath(slug: string) {
  return `${DEVELOPER_PRO_SOLVE_BASE}/${slug}`;
}
