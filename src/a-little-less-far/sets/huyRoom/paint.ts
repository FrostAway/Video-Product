/**
 * Paint helpers: a big flat surface (wall, ceiling, floor) is its painted colour × the set's ambient,
 * computed once in JS (no filter). Light pools on top come from <LightSource>/<WindowLightPatch> glows.
 * Objects that need a lit side use <Lit> instead.
 */
import { type Ambient, ambientRgb, hexRgb, rgbCss } from '../../craft/light';

export const paint = (hex: string, ambient: Ambient, k = 1): string => {
  const c = hexRgb(hex);
  const a = ambientRgb(ambient);
  return rgbCss([c[0] * a[0] * k, c[1] * a[1] * k, c[2] * a[2] * k]);
};

/** Darker shade of a local colour for set outlines (never pure black). */
export const shade = (hex: string, k = 0.45): string => {
  const c = hexRgb(hex);
  return rgbCss([c[0] * k, c[1] * k, c[2] * k * 1.05]);
};
