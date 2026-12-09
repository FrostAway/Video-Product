import { loadFont as loadBeVietnam } from '@remotion/google-fonts/BeVietnamPro';
import { loadFont as loadItim } from '@remotion/google-fonts/Itim';
import { loadFont as loadMali } from '@remotion/google-fonts/Mali';

/** Printed text and on-screen titles. */
export const PRINT_FONT = loadBeVietnam('normal', {
  weights: ['700', '900'],
  subsets: ['vietnamese', 'latin'],
}).fontFamily;

/** Khải's handwriting (sponsor sign and confirmation letter). */
export const KHAI_FONT = loadMali('normal', {
  weights: ['700'],
  subsets: ['vietnamese', 'latin'],
}).fontFamily;

/** Chú Bảy's ledger handwriting. */
export const LEDGER_FONT = loadItim('normal', {
  weights: ['400'],
  subsets: ['vietnamese', 'latin'],
}).fontFamily;
