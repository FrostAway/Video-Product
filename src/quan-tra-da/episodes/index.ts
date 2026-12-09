import type React from 'react';
import { Bt01Compositions } from './bt01/compositions';
import { Ep01Compositions } from './ep01-mua-tai/compositions';
import { Ep02Compositions } from './ep02-tien-bo/compositions';
import { Ep03Compositions } from './ep03-tra-gop-diem/compositions';
import { Ep04Compositions } from './ep04-do-goc-quay-thoi/compositions';
import { Ep05Compositions } from './ep05-bao-hanh-trong-tai/compositions';
import { Ep06Compositions } from './ep06-tinh-ban/compositions';
import { Ep07Compositions } from './ep07-du-cup-thieu-ve/compositions';
import { Ep08Compositions } from './ep08-muon-lam-gi-chang-duoc/compositions';
import { Ep09Compositions } from './ep09-cat-chuoi/compositions';

/**
 * Ordered list of episode composition folder components for "Quán Trà Đá".
 * Append new episodes here in release order (folder name rule: `EpNN-Short-Title`).
 */
export const EPISODES: readonly React.FC[] = [
  Ep01Compositions,
  Ep02Compositions,
  Ep03Compositions,
  Ep04Compositions,
  Ep05Compositions,
  Ep06Compositions,
  Ep07Compositions,
  Ep08Compositions,
  Ep09Compositions,
  Bt01Compositions,
];
