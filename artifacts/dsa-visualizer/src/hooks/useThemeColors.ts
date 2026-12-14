import { useEffect, useState } from "react";

/** Semantic color tokens, mirroring the CSS custom properties. */
export interface ThemeColors {
  ink: string;
  surface: string;
  elevated: string;
  line: string;
  lineStrong: string;
  fg: string;
  dim: string;
  acid: string;
  acidText: string;
  signal: string;
  ok: string;
  bad: string;
  mark: string;
  brute: string;
  /** Text drawn on solid semantic fills. */
  roleInk: string;
  /** Fixed semantic fills used by framer-motion `animate` values. */
  roleCurrent: string;
  roleVisited: string;
  roleError: string;
  roleBookmark: string;
  /** Modal / drawer scrim. */
  scrim: string;
}

const TOKEN_NAMES: (keyof ThemeColors)[] = [
  "ink",
  "surface",
  "elevated",
  "line",
  "lineStrong",
  "fg",
  "dim",
  "acid",
  "acidText",
  "signal",
  "ok",
  "bad",
  "mark",
  "brute",
  "roleInk",
  "roleCurrent",
  "roleVisited",
  "roleError",
  "roleBookmark",
  "scrim",
];

function readColors(): ThemeColors {
  const cs = window.getComputedStyle(document.documentElement);
  const colors = {} as ThemeColors;
  for (const name of TOKEN_NAMES) {
    // ThemeColors uses camelCase; the CSS custom properties are kebab-case
    // with a `--` prefix (roleInk → --role-ink).
    const prop = `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    colors[name] = cs.getPropertyValue(prop).trim();
  }
  return colors;
}

/**
 * Reads the CSS custom properties and re-reads when the theme changes
 * (data-theme attribute mutation or the "dsa-trace-theme" event).
 */
export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(() => readColors());

  useEffect(() => {
    const update = () => setColors(readColors());
    window.addEventListener("dsa-trace-theme", update);
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => {
      window.removeEventListener("dsa-trace-theme", update);
      observer.disconnect();
    };
  }, []);

  return colors;
}
