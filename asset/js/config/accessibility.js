/**
 * ============================================================
 *  PENGATURAN AKSESIBILITAS PER MENU
 * ============================================================
 *  Mengatur ketersediaan fitur aksesibilitas di setiap layar.
 *  - true  : Fitur ditampilkan dan dapat digunakan
 *  - false : Fitur disembunyikan
 * 
 *  Fitur yang dapat diatur:
 *  - volume     : Tombol pengatur volume suara / mute
 *  - nightLight : Tombol night light overlay (reduksi cahaya biru)
 *  - darkMode   : Tombol mode gelap / terang
 *  - fontScale  : Tombol Aa untuk mengubah ukuran font
 */
const CONFIG_ACCESSIBILITY = {
  // Layar utama (Main Menu)
  "scr-menu": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: false
  },
  // Layar daftar isi belajar
  "scr-awal-belajar": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  },
  // Layar belajar (Materi)
  "scr-belajar": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  },
  // Layar menu bermain (PS5-Style)
  "scr-awal-bermain": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  },
  // Layar bermain (Game)
  "scr-bermain": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  },
  // Layar ketentuan ujian
  "scr-awal-berlatih": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  },
  // Layar ujian/evaluasi
  "scr-berlatih": {
    volume: true,
    nightLight: true,
    darkMode: true,
    fontScale: true
  }
};
