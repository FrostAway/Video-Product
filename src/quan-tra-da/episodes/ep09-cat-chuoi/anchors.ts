/**
 * "At word X" moments, aligned to the actual voice audio (energy onsets of
 * `ep09-cat-chuoi_master_voice.wav`; the TTS word cues run up to ~0.3 s late in places). Seconds.
 */
export const AT = {
  /** b01 "hay hơn mùa trước!" */
  hay1: 2.78,
  /** b02 "Hay hơn thật." */
  hay2: 8.56,
  /** b03 "bất bại" */
  batBai: 10.95,
  /** b04 "bất…" / "thắng." */
  bat: 12.95,
  thang: 14.26,
  /** b05 starts (after the S07 freeze). */
  lucLine: 16.9,
  /** b08 "mười lăm cúp" / "Chelsea hai" */
  muoiLamCup: 22.184,
  chelsea: 23.974,
  /** b11 first syllable (the table slam). */
  slam: 30.754,
  /** b13 "mười lăm" */
  muoiLam: 42.334,
  /** b15 "tông thủng" / "lưới nhà anh" */
  tong: 45.433,
  luoi: 47.733,
  /** b17 "cãi" */
  cai: 55.733,
  /** b18 "họp báo" */
  hopBao: 60.783,
  /** b19 "cắt được chuỗi hòa" */
  catDuoc: 64.793,
  /** b20 "Cắt một phát" */
  catMotPhat: 67.353,
  /** b21 first sound, "Đủ cúp rồi", "có phải khỏe không!", last sound. */
  phongLine: 69.693,
  duCup: 73.963,
  coPhaiKhoe: 76.413,
  phongEnd: 77.073,
  /** b23 "[sniffles]". */
  sniff: 82.05,
} as const;
