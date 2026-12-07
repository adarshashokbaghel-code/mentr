/** Shared constants — safe for server layouts (no "use client"). */

export const LOOP_THEME_STORAGE_KEY = "loop-theme";
export const LOOP_THEME_ATTR = "data-loop-theme";

/** Dark mode is desktop + tablet only — phones always stay light. */
export const LOOP_THEME_DESKTOP_MQ = "(min-width: 768px)";

/** Inline boot script — first paint respects stored theme, phones forced light. */
export const LOOP_THEME_BOOT_SCRIPT = `(function(){try{var k=${JSON.stringify(
  LOOP_THEME_STORAGE_KEY,
)};var a=${JSON.stringify(LOOP_THEME_ATTR)};var desk=window.matchMedia(${JSON.stringify(
  LOOP_THEME_DESKTOP_MQ,
)}).matches;var t=desk?localStorage.getItem(k):"light";if(t!=="dark"&&t!=="light")t="light";if(!desk)t="light";document.documentElement.setAttribute(a,t);document.documentElement.style.colorScheme=t;}catch(e){}})();`;
