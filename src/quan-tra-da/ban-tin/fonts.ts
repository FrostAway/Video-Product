import { loadFont as loadBaloo2 } from '@remotion/google-fonts/Baloo2';
import { loadFont as loadBeVietnamPro } from '@remotion/google-fonts/BeVietnamPro';
import { loadFont as loadPangolin } from '@remotion/google-fonts/Pangolin';

const baloo2 = loadBaloo2('normal', {
  weights: ['700', '800'],
  subsets: ['vietnamese', 'latin'],
});

const beVietnamPro = loadBeVietnamPro('normal', {
  weights: ['500', '700', '800'],
  subsets: ['vietnamese', 'latin'],
});

const pangolin = loadPangolin('normal', {
  weights: ['400'],
  subsets: ['vietnamese', 'latin'],
});

/** Titles, scores, labels — Baloo 2 ExtraBold. */
export const FONT_DISPLAY = baloo2.fontFamily || "'Baloo 2', sans-serif";

/** Secondary lines, tables, dates — Be Vietnam Pro Bold. */
export const FONT_UI = beVietnamPro.fontFamily || "'Be Vietnam Pro', sans-serif";

/** Sticky notes, receipts, handwriting — Pangolin. */
export const FONT_HAND = pangolin.fontFamily || "'Pangolin', cursive";
