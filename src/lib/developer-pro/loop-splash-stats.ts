/**
 * Splash counts — keep in sync with SHEET_PROBLEMS and APTITUDE_BANK.
 * Counted from the live catalogs (DSA sheet + aptitude ground).
 */
export const LOOP_SPLASH_STATS = {
  dsa: 700,
  aptitude: 2184,
  math: 914,
  logical: 703,
  verbal: 502,
  companies: 22,
} as const;

export const LOOP_SPLASH_TOTAL = LOOP_SPLASH_STATS.dsa + LOOP_SPLASH_STATS.aptitude;
