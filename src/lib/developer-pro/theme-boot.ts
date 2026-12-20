/** Shared constants — safe for server layouts (no "use client"). */

export const LOOP_THEME_STORAGE_KEY = "loop-theme";
export const LOOP_THEME_ATTR = "data-loop-theme";

/** Dark mode is desktop + tablet only — phones always stay light. */
export const LOOP_THEME_DESKTOP_MQ = "(min-width: 768px)";
export const LOOP_THEME_SYSTEM_MQ = "(prefers-color-scheme: dark)";

/**
 * Inline boot script — first paint respects an explicit stored theme,
 * otherwise follows the system theme. Phones stay light.
 */
export const LOOP_THEME_BOOT_SCRIPT = `(function(){try{var k=${JSON.stringify(
  LOOP_THEME_STORAGE_KEY,
)};var a=${JSON.stringify(LOOP_THEME_ATTR)};var desk=window.matchMedia(${JSON.stringify(
  LOOP_THEME_DESKTOP_MQ,
)}).matches;var stored=desk?localStorage.getItem(k):"light";var t=stored;if(t!=="dark"&&t!=="light"){t=window.matchMedia(${JSON.stringify(
  LOOP_THEME_SYSTEM_MQ,
)}).matches?"dark":"light";}if(!desk)t="light";document.documentElement.setAttribute(a,t);document.documentElement.style.colorScheme=t;}catch(e){}})();`;
