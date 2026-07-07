const CONFIG_DAFTAR_BERMAIN = {
  /* Background default saat belum ada game yang dipilih */
  bgDefault: "./asset/img/bermain_bg.webp",

  /* Label tipe permainan (digunakan sebagai badge di info area) */
  tipeLabel: {
    jodoh: { emoji: "🧩", icon: '<i class="bi bi-grid-3x3-gap-fill"></i>', label: "Menjodohkan" },
    klik: { emoji: "👆", icon: '<i class="bi bi-hand-index-thumb-fill"></i>', label: "Pilih Gambar" },
    urut: { emoji: "📋", icon: '<i class="bi bi-sort-down-alt"></i>', label: "Mengurutkan" },
    kumpul: { emoji: "⭐", icon: '<i class="bi bi-star-fill"></i>', label: "Mengumpulkan" },
    sambung: { emoji: "🔗", icon: '<i class="bi bi-link-45deg"></i>', label: "Sambung Kalimat" },
    simulasi: { emoji: "🍳", icon: '<i class="bi bi-clock-history"></i>', label: "Simulasi Dapur" }
  }
};

/**
 * KELOLA DAFTAR PERMAINAN (INSTALL GAME)
 * 
 * Untuk menambahkan game baru yang Anda buat di dalam folder `asset/content/game/`,
 * silakan tambahkan objek baru ke dalam array `dataBermain` di bawah ini.
 * 
 * Skema / Struktur Objek Game:
 * {
 *   kategori: "tipe_game",      // String: Tipe game (sesuai kunci pada CONFIG_DAFTAR_BERMAIN.tipeLabel di atas)
 *   judul: "Nama Game",         // String: Judul permainan yang akan tampil di menu
 *   deskripsi: "Instruksi...",  // String: Panduan cara bermain yang tampil di menu
 *   thumbnail: "path/img.png",  // String: Path gambar latar/sampul game (opsional, jika kosong menggunakan bgDefault)
 *   path: "path/game.html"      // String: Path menuju berkas HTML utama game (relatif terhadap index.html)
 * }
 */
const dataBermain = [
  {
    kategori: "simulasi",
    judul: "Dapur Sibuk: Stack (LIFO)",
    deskripsi: "Kelola tumpukan piring kotor dan piring bersih menggunakan prinsip Stack (LIFO) secara tepat waktu bersama Chef Rani!",
    thumbnail: "./asset/img/game_card_simulasi.webp",
    path: "./asset/content/game/dapur_sibuk.html"
  }
];

