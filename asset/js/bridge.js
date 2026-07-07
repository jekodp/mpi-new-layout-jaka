/**
 * ============================================================
 *  BRIDGE — JEMBATAN PENGHUBUNG KONFIGURASI & ENGINE
 * ============================================================
 *  Menyatukan semua file konfigurasi modular di dalam folder config/
 *  (cover, menu, info, profil, accessibility, dll.) menjadi satu
 *  objek CONFIG global.
 * 
 *  Berfungsi sebagai gerbang penghubung sebelum data konfigurasi
 *  digunakan oleh engine.js untuk merender tampilan index.html.
 */

const CONFIG = {
  // === Dari cover.js ===
  judul: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.judul : "Struktur Data & Algoritma",
  subJudul: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.subJudul : "",
  logo: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.logo : "",
  favicon: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.favicon : "",
  bgJudul: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.bgGambar : "",
  bgJudulMediaSource: typeof CONFIG_COVER !== 'undefined' ? CONFIG_COVER.bgSumberMedia : "",

  // === Dari info.js ===
  fase: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.fase : "",
  mapel: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.mapel : "",
  unit: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.unit : "",
  subUnit: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.subUnit : "",
  tp: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.tp : "",

  // === Dari profil.js ===
  profil: {
    nama: typeof CONFIG_PROFIL !== 'undefined' ? CONFIG_PROFIL.nama : "",
    instansi: typeof CONFIG_PROFIL !== 'undefined' ? CONFIG_PROFIL.instansi : "",
    jenis: typeof CONFIG_INFO !== 'undefined' ? CONFIG_INFO.jenis : "Media Pembelajaran Interaktif (MPI)",
    foto: typeof CONFIG_PROFIL !== 'undefined' ? CONFIG_PROFIL.foto : ""
  },

  // === Dari accessibility.js ===
  aksesibilitas: typeof CONFIG_ACCESSIBILITY !== 'undefined' ? CONFIG_ACCESSIBILITY : {},

  // === Dari berlatih.js ===
  berlatih: typeof CONFIG_BERLATIH !== 'undefined' ? CONFIG_BERLATIH : {}
};
