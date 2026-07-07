/**
 * ============================================================
 *  PENGATURAN DAFTAR ISI MENU BELAJAR & MATERI SLIDE
 * ============================================================
 *  File ini menggabungkan konfigurasi daftar isi menu belajar
 *  dan data slide pembelajaran (MATERI) menjadi satu kesatuan.
 */

const CONFIG_DAFTAR_BELAJAR = {
  /* Gambar ilustrasi di panel kanan Daftar Isi */
  gambarSamping: "./asset/img/materi_daftar_isi.webp",
  sumberGambarSamping: "Ilustrasi dibuat menggunakan Canva AI",

  /* Daftar topik */
  topik: [
    {
      nama: "1. Pendahuluan",
      deskripsi: "Mempelajari latar belakang pentingnya mempelajari Algoritma dan Struktur Data serta tantangan kompleksitas.",
      halamanMulai: 1,
      halamanSelesai: 4,
      icon: "bi-rocket-takeoff-fill"
    },
    {
      nama: "2. Struktur Data Dasar",
      deskripsi: "Mempelajari konsep dan visualisasi Array, Linked List, Stack (Tumpukan), Queue (Antrean), Tree, serta Graph.",
      halamanMulai: 5,
      halamanSelesai: 24,
      icon: "bi-box-seam-fill"
    },
    {
      nama: "3. Algoritma Dasar",
      deskripsi: "Mempelajari metode Pencarian (Searching), Pengurutan (Sorting), serta studi kasus algoritma modern lainnya.",
      halamanMulai: 25,
      halamanSelesai: 35,
      icon: "bi-cpu-fill"
    },
    {
      nama: "4. Penerapan dalam Kehidupan Sehari-hari",
      deskripsi: "Penerapan struktur data and algoritma di kehidupan sehari-hari.",
      halamanMulai: 36,
      halamanSelesai: 40,
      icon: "bi-globe-americas"
    },
    {
      nama: "5. Rangkuman",
      deskripsi: "Rangkuman poin penting yang telah kamu pelajari.",
      halamanMulai: 41,
      halamanSelesai: 41,
      icon: "bi-patch-check-fill"
    }
  ]
};

/**
 * Backward-compatibility:
 * Engine masih membaca variabel `TOPIK` secara langsung,
 * sehingga kita alias-kan dari konfigurasi baru ini.
 */
const TOPIK = CONFIG_DAFTAR_BELAJAR.topik;

/**
 * ============================================================
 *  DATA KONTEN SLIDE PEMBELAJARAN (MATERI)
 * ============================================================
 */
const MATERI = [
  // ==========================================
  // TOPIK 1: PENDAHULUAN & APERSEPSI (Slide 1 - 4)
  // ==========================================
  // Slide 1
  {
    layout: 'intro',
    penomoran: 'level 1',
    judul: 'Pendahuluan',
    intro: `Bab ini mengajakmu menjelajahi fondasi dunia digital melalui pemahaman konsep struktur data dan algoritma standar yang mendasari teknologi modern. Melalui pendekatan analogi sehari-hari, kamu akan mengasah ketajaman berpikir komputasional yang sangat bermanfaat untuk memecahkan masalah di berbagai bidang kehidupan.`,
    isi: `<strong>Indikator Ketercapaian Tujuan Pembelajaran:</strong>
        <ul>
          <li>Mengidentifikasi konsep struktur data dasar beserta karakteristik uniknya dengan baik.</li>
          <li>Memahami konsep algoritma dasar serta tantangan logisnya dengan baik.</li>
          <li>Menganalisis penerapan struktur data dan algoritma dalam kehidupan sehari-hari dengan tepat.</li>
        </ul>`,
    img: './asset/img/pendahuluan.webp',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 2
  {
    layout: 'apersepsi',
    penomoran: 'lanjutan',
    judul: 'Apersepsi',
    sorotan: 'Pernahkah kamu memikirkan bagaimana sebuah aplikasi di ponsel pintar milikmu dapat berjalan dengan sangat cepat dan responsif?',
    isi: `Kira-kira mengapa sih, aplikasi bisa menampilkan hasil pencarian dalam hitungan detik? Apa yang terjadi di balik canggihnya layar smartphone kita? Pertanyaan-pertanyaan ini akan kita jawab dengan memahami konsep dasar struktur data dan algoritma.`,
    img: './asset/img/apersepsi.webp',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 3
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Formula Arsitektur Aplikasi Modern',
    isi: `<p>Seorang ilmuwan komputer ternama bernama <b>Niklaus E. Wirth</b> pada tahun 1976 pernah merumuskan sebuah buku berjudul <i><b>"Algorithms + Data Structures = Programs"</b></i>. </p><p>Dalam buku tersebut tersirat gagasannya bahwa: <i><b>"Aplikasi atau program komputer yang baik merupakan perpaduan antara struktur data dan algoritma yang tepat."</b></i></p>
    <p>Kalimat ini menjelaskan dengan sangat sederhana bahwa kode program yang luar biasa tidak akan berguna jika tidak didukung oleh penyimpanan data yang rapi serta langkah penyelesaian masalah yang efisien.</p>
    <p>Dua elemen ini bagaikan dua sisi mata uang yang tidak dapat dipisahkan dalam arsitektur teknologi modern.</p>
    `,
    img: './asset/img/formula_arsitektur.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Foto diambil melalui laman Britannica pada 30 Juni 2026.'
  },
  // Slide 4
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Tantangan Teknologi Modern',
    isi: `<p>Kebutuhan akan struktur data dan algoritma yang matang menjadi semakin krusial seiring perkembangan teknologi.</p>
    <p>Pernahkah kamu kesal karena memori HP-mu penuh, atau aplikasi tiba-tiba <i>force close</i> (keluar sendiri)?</p>
    <p>Itulah tantangan nyata para pengembang teknologi untuk menjawab dua hal utama:</p>
    <ol>
      <li><b>Kompleksitas Ruang:</b> Berkaitan dengan seberapa efisien memori komputer digunakan untuk menyimpan data.</li>
      <li><b>Kompleksitas Waktu:</b> Berhubungan dengan seberapa cepat sebuah proses dapat diselesaikan.</li>
    </ol>
    <p>Tanpa adanya struktur penyimpanan yang efisien dan langkah kerja yang cerdas, komputer tercanggih sekalipun akan menjadi sangat lambat dan tidak mampu memproses informasi berskala besar yang kita gunakan saat ini.</p>`,
    img: './asset/img/tantangan_teknologi.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },

  // ==========================================
  // TOPIK 2: STRUKTUR DATA (Slide 5 - 24)
  // ==========================================
  // Slide 5
  {
    layout: 'teks',
    penomoran: 'level 1',
    judul: 'Struktur Data',
    isi: `
      <p>Bayangkan kamu berada di sebuah perpustakaan yang sangat besar. Misalnya buku-buku di perpustakaan tersebut diletakkan secara acak begitu saja secara sembarangan seperi di atas lantai, meja, dan sudut ruangan. Saat kamu ingin mencari satu buku tertentu, kamu terpaksa harus memeriksanya satu per satu yang mungkin memakan waktu berjam-jam, bahkan bisa sampai berhari-hari.</p>
      <p>Sekarang, kamu akan merapikan dan menyusun buku-buku tersebut ke dalam rak-rak berdasarkan jenisnya, penerbitnya, atau tahun penerbitannya. Pastinya saat mencari buku yang kamu cari, proses pencariannya tidak akan memakan waktu yang lama, kamu akan dapat menemukannya dengan <b>lebih mudah dan singkat</b>.</p>
      <p>Di dunia komputer, pengaturan data yang disusun rapi inilah yang disebut sebagai <b>Struktur Data</b>.</p>`,
    img: './asset/img/struktur_data.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 6
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Definisi Struktur Data',
    isi: `<p>Secara umum, <b>Struktur Data</b> dapat didefinisikan sebagai suatu cara terorganisasi untuk menyimpan, menyusun, dan merepresentasikan data di dalam sistem komputer agar dapat diakses dan dikelola secara efisien.</p>
    <p>Manfaat adanya Struktur Data ini yaitu membantu dalam pengelolaan memori dan pemrosesan data yang lebih efisien. Oleh karena itu sangat penting bagi seorang pengembang perangkat lunak untuk memilih dan menggunakan struktur data yang tepat untuk aplikasi yang sedang dibangun.</p>`,
    img: './asset/img/definisi_struktur.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 7
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Klasifikasi Struktur Data',
    isi: `<p>Struktur Data dibagi menjadi 2 kategori utama berdasarkan cara pengorganisasian datanya, yaitu:</p>
    [kelompok]`,
    kelompok: {
      jumlah: 2,
      header: [
        'Linear',
        'Non-Linear'
      ],
      detail: [
        '<p>Struktur data di mana elemen-elemennya tersusun secara berurutan atau saling bersebelahan satu sama lain.</p>[numbering 2, 1-4]',
        '<p>Struktur data di mana elemen-elemennya tersusun secara bercabang atau tidak berurutan.</p>[numbering 2, 5-6]'
      ],
      icon: [
        'bi-three-dots',
        'bi-diagram-3'
      ]
    }
  },
  // Slide 8
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Array',
    isi: `<p>Jenis struktur data yang paling mendasar adalah <strong>Array (Larik)</strong>. Bentuk array dapat kita bayangkan seperti kamar hotel. Setiap ruangnya diibaratkan seperti ruang memori sedangkan penghuninya seperti data.</p>
    <p>Jika kita ingin mengunjungi salah satu kamar, maka kita harus mengetahui nomor kamarnya. Di dalam array, nomor kamar ini disebut sebagai <strong>Indeks</strong>. Hanya saja di dalam array, indeks selalu dimulai dari angka 0.</p>`,
    key: 'Indeks',
    img: './asset/img/array.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 9 (Operasi Array)
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Operasi Dasar Array',
    isi: `<p>Sebagai struktur data yang kaku namun sangat cepat, Array memiliki beberapa operasi dasar untuk mengelola datanya:</p>
    <ul>
      <li><b>Akses (Access):</b> Membaca data pada indeks tertentu (misalnya mengambil data di indeks ke-3). Operasi ini sangat cepat dan instan karena komputer langsung tahu lokasi memorinya.</li>
      <li><b>Ubah (Update):</b> Mengganti isi data pada indeks tertentu dengan nilai baru.</li>
      <li><b>Sisip (Insert):</b> Menambahkan data baru. Jika kita menyisipkan di awal atau tengah, kita harus menggeser elemen lainnya ke kanan untuk memberi ruang.</li>
      <li><b>Hapus (Delete):</b> Mengosongkan data pada indeks tertentu. Jika ingin merapatkan barisan, elemen di sebelah kanan harus digeser ke kiri secara manual.</li>
    </ul>`
  },
  // Slide 10
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Array',
    path: './asset/content/simulasi/array.html',
    perintah: `<p><b>Panduan Singkat:</b>
    <ol>
      <li>Masukkan nilai data di kolom <b>Nilai</b>, tentukan posisi di kolom <b>Indeks</b>, lalu klik <b>Simpan</b>.<br>
      </li>
      <li>Klik tombol <b>Hapus</b> untuk menghapus nilai data pada kolom <b>Indeks</b>.
      </li>
    </ol>
    `,
    poe: {
      pertanyaan: 'Jika kita menyimpan data pada Array pada Indeks 2, lalu kita menghapus data pada Indeks 1, apakah indeks data di Indeks 2 akan bergeser otomatis ke Indeks 1?',
      opsi: [
        'Ya, semua elemen Array akan otomatis bergeser merapatkan ruang kosong.',
        'Tidak, elemen pada Indeks 2 tetap berada di Indeks 2 dan Indeks 1 menjadi kosong.'
      ],
      jawaban: 1,
      penjelasan: 'Pada struktur Array standar, menghapus elemen di tengah tidak akan menggeser elemen sesudahnya secara otomatis. Indeks yang dihapus akan bernilai kosong (undefined) kecuali kita melakukan pergeseran data secara manual.'
    }
  },
  // Slide 11
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Linked List',
    key: 'Pointer',
    isi: `<p>Berbeda dengan Array, Linked List adalah struktur data dengan prinsip <strong>Struktur Berantai</strong>. Struktur ini menyimpan data disimpan secara dinamis di lokasi memori mana saja secara acak dalam bentuk <strong>simpul</strong>.</p>
    <p>Setiap simpul memiliki bagian nilai data aktual dan bagian penunjuk yang menyimpan alamat memori simpul berikutnya, mirip seperti gerbong kereta yang terhubung satu sama lain.</p>
    `,
    img: './asset/img/linked_list.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 12 (Operasi Linked List)
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Operasi Dasar Linked List',
    isi: `<p>Berbeda dengan Array yang kaku, Linked List sangat fleksibel dalam penambahan dan penghapusan data karena cukup mengubah "rantai penunjuk" (pointer):</p>
    <ul>
      <li><b>Sisip (Insert):</b> Menambahkan simpul baru di awal (Head), di tengah, atau di akhir (Tail). Kita hanya perlu membelokkan pointer simpul tetangga ke simpul baru tanpa menggeser data lain di memori.</li>
      <li><b>Hapus (Delete):</b> Mengeluarkan simpul dengan cara memutuskan rantai penghubungnya dan menghubungkan simpul sebelum langsung ke simpul sesudahnya.</li>
      <li><b>Cari (Search):</b> Menemukan data dengan menelusuri simpul satu per satu mulai dari Head hingga ketemu (tidak bisa langsung lompat ke indeks tertentu).</li>
    </ul>`
  },
  // Slide 13
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Linked List',
    path: './asset/content/simulasi/linkedlist.html',
    perintah: `<p><b>Panduan Singkat:</b>
    <ol>
      <li>Klik tombol <b>Tambah Node</b> untuk melihat bagaimana Linked List menghubungkan setiap keterkaitan data.</li>
      <li>Klik tombol <b>Hapus Node</b> untuk menampilkan proses penghapusan simpul data pada Linked List.</li>
    </ol>
    `,
    poe: {
      pertanyaan: 'Jika kita menghapus node/simpul pada bagian Head, bagaimanakah cara simpul-simpul lainnya tetap terhubung?',
      opsi: [
        'Node baru akan bertindak sebagai Head dan langsung terhubung ke simpul berikutnya.',
        'Seluruh simpul harus menyesuaikan posisinya masing-masing sehingga Head dapat ditentukan.'
      ],
      jawaban: 0,
      penjelasan: 'Karena Linked List terhubung lewat penunjuk (pointer), menghapus HEAD cukup dilakukan dengan mengalihkan pointer HEAD utama ke simpul berikutnya. Elemen lainnya tidak perlu digeser secara fisik di dalam memori.'
    }
  },
  // Slide 14
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Stack',
    key: 'LIFO (Last In, First Out)',
    isi: `<p>Struktur data <strong>Stack</strong> bekerja dengan prinsip <strong>LIFO (Last In, First Out)</strong>, di mana elemen data yang paling terakhir dimasukkan akan menjadi elemen yang pertama kali dikeluarkan.</p>
    <p>Data akan disusun secara bertumpuk seperti tumpukkan piring yang ada saat kita sedang mencucinya. Piring yang paling atas akan dicuci satu per satu hingga piring paling bawah. Tentu saja prosesnya tidak akan efisien jika kita ingin mencucinya dari tumpukan paling bawah.</p>`,
    img: './asset/img/stack.webp',
    imgSize: 'full',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 15 (Operasi Stack)
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Operasi Dasar Stack',
    isi: `<p>Stack membatasi akses data agar hanya bisa dilakukan dari satu ujung (Top). Operasi utamanya adalah:</p>
    <ul>
      <li><b>Push:</b> Menaruh atau memasukkan data baru ke bagian paling atas tumpukan.</li>
      <li><b>Pop:</b> Mengambil atau mengeluarkan data yang berada di bagian paling atas tumpukan.</li>
    </ul>`
  },
  // Slide 16
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Stack',
    path: './asset/content/simulasi/stack.html',
    perintah: `<p><b>Panduan Singkat:</b>
    <ol>
      <li>Klik tombol <b>Push</b> untuk melihat cara Struktur Data Stack memasukkan data.</li>
      <li>Klik tombol <b>Pop</b> untuk melihat penghapusan data pada Stack.</li>
    </ol>
    `,
    poe: {
      pertanyaan: 'Apabila kita melakukan operasi PUSH berturut-turut untuk angka 10, 20, dan 30 ke dalam Stack, angka manakah yang akan keluar pertama kali saat kita melakukan POP?',
      opsi: [
        'Angka 10, karena dimasukkan paling awal.',
        'Angka 30, karena dimasukkan paling terakhir.'
      ],
      jawaban: 1,
      penjelasan: 'Stack menerapkan prinsip LIFO (Last In, First Out). Elemen yang paling terakhir dimasukkan (30) akan berada di paling atas tumpukan, sehingga akan dikeluarkan pertama kali saat operasi POP.'
    }
  },
  // Slide 17
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Queue',
    key: 'FIFO (First In, First Out)',
    isi: `<p>Kebalikan dari Stack, konsep Queue atau antrean bekerja dengan prinsip <strong>FIFO (First In, First Out)</strong>, di mana elemen data yang pertama kali masuk ke dalam sistem akan menjadi elemen yang pertama kali dikeluarkan dan dilayani.</p>
    <p>Struktur ini paling mudah digambarkan saat orang-orang sedang mengantre untuk membayar belanja di kasir toko. Orang yang paling depan akan dilayani terlebih dahulu, baru kemudian orang yang berada di belakangnya. Tentu saja orang yang baru datang akan dilayani paling akhir.</p>`,
    img: './asset/img/queue.webp',
    imgSize: 'full',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 18 (Operasi Queue)
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Operasi Dasar Queue',
    isi: `<p>Queue membagi pintu akses menjadi dua: masuk dari belakang (Rear) dan keluar dari depan (Front). Operasi utamanya adalah:</p>
    <ul>
      <li><b>Enqueue:</b> Memasukkan data atau anggota baru ke dalam antrean pada posisi paling belakang.</li>
      <li><b>Dequeue:</b> Mengeluarkan atau melayani data yang berada di posisi paling depan antrean.</li>
    </ul>`
  },
  // Slide 19
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Queue',
    path: './asset/content/simulasi/queue.html',
    perintah: `<p><b>Panduan Singkat:</b>
    <ol>
      <li>Klik tombol <b>Enqueue</b> untuk melihat cara Struktur Data Queue memasukkan data.</li>
      <li>Klik tombol <b>Dequeue</b> untuk melihat penghapusan data pada Queue.</li>
    </ol>
    `,
    poe: {
      pertanyaan: 'Apabila kita melakukan operasi ENQUEUE berturut-turut untuk angka 10, 20, dan 30 ke dalam Queue, angka manakah yang akan keluar pertama kali saat kita melakukan DEQUEUE?',
      opsi: [
        'Angka 10, karena 10 masuk pertama kali (FIFO).',
        'Angka 30, karena 30 masuk paling terakhir.'
      ],
      jawaban: 0,
      penjelasan: 'Queue menerapkan prinsip FIFO (First In, First Out). Elemen pertama yang mengantre (10) berada di depan antrean, sehingga akan dilayani dan dikeluarkan pertama kali saat operasi DEQUEUE.'
    }
  },
  // Slide 20
  {
    layout: 'kuis',
    kuisType: 'jodoh',
    penomoran: 'lanjutan',
    judul: 'Kuis 1',
    isi: '<p>Hubungkan konsep Struktur Data Linear di sebelah kiri dengan opsi di sebelah kanan dengan tepat!</p>',
    pairs: [
      { n: 1, teks: 'Array' },
      { n: 2, teks: 'Linked List' },
      { n: 3, teks: 'Stack' },
      { n: 4, teks: 'Queue' }
    ],
    targets: [
      { n: 1, name: 'Index' },
      { n: 2, name: 'Pointer' },
      { n: 3, name: 'Push' },
      { n: 4, name: 'Enqueue' }
    ]
  },
  // Slide 21 (Tambahan Pilihan Pengayaan)
  {
    layout: 'tambahan',
    penomoran: 'lanjutan',
    judul: 'Materi Tambahan'
  },
  // Slide 22 (Pengayaan)
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Tree',
    key: 'Hierarki',
    pengayaan: 1,
    isi: `<p>Struktur data Tree merupakan struktur data dengan bentuk menyerupai pohon. Bentuknya terdiri dari setiap simpul, lalu terhubung secara bercabang dan saling terhubung dengan simpul-simpul lainnya. </p>
    <p>Struktur Data ini paling sering dijumpai dalam permasalahan yang berhubungan dengan <strong>Hierarki atau tingkatan data</strong> karena struktur ini paling cocok untuk merepresentasikan data yang memiliki hubungan seperti "Ibu" dan “Anak.”</p>`,
    img: './asset/img/tree.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 23 (Pengayaan)
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Graph',
    key: 'Network',
    pengayaan: 1,
    isi: `<p><strong>Graph</strong> adalah struktur data dengan bentuk tidak beraturan. Struktur ini dapat digambarkan seperti jaring-jaring yang saling terhubung satu sama lain.</p>
    <p>Struktur Data ini paling sering ditemui dalam permasalahan yang berhubungan dengan <strong>Jaringan antar data</strong> karena struktur ini paling cocok untuk merepresentasikan data dengan hubungan yang setara, tidak seperti hierarki pada Tree.</p>`,
    img: './asset/img/graph.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 24 (Kuis 2)
  {
    layout: 'kuis',
    kuisType: 'kelompok',
    penomoran: 'lanjutan',
    judul: 'Kuis 2',
    pengayaan: 1,
    perintah: '<p>Kelompokkan jenis struktur data di bawah ini ke dalam kategori yang tepat: <b>Struktur Data Linear</b> (kiri) atau <b>Struktur Data Non-Linear</b> (kanan).</p>',
    namaKelompok: ['Struktur Data Linear', 'Struktur Data Non-Linear'],
    kelompok1: ['Array', 'Linked List', 'Stack', 'Queue'],
    kelompok2: ['Tree', 'Graph']
  },

  // ==========================================
  // TOPIK 3: ALGORITMA DASAR (Slide 25 - 34)
  // ==========================================
  // Slide 25
  {
    layout: 'teks',
    penomoran: 'level 1',
    judul: 'Algoritma',
    isi: `<p>Bayangkan kamu membawa selembar kertas berisi daftar barang yang harus dibeli. Jika kamu berbelanja secara acak tanpa arah yang jelas, kamu akan memutari supermarket berulang-ulang.</p>
    <p>Sebaliknya, jika kamu menerapkan algoritma belanja yang baik, kamu akan membaca daftar belanjaan terlebih dahulu, menyusun rute perjalanan, dan mengakhirinya di kasir. Langkah sistematis ini merupakan aktivitas yang disebut <strong>Algoritma</strong>.</p>`,
    img: './asset/img/algoritma.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 26
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Definisi Algoritma',
    isi: `<p>Secara sederhana, algoritma adalah urutan langkah-langkah logis, terstruktur, dan sistematis yang disusun secara runtut untuk memecahkan suatu masalah atau menyelesaikan suatu pekerjaan tertentu.</p>
    <p>Di dalam dunia komputer, dengan memilih dan menggunakan algoritma yang tepat, maka dapat menghasilkan efisiensi waktu yang baik sehingga komputer menjadi lebih efisien dalam menyelesaikan suatu pekerjaan tertentu.</p>
    <p>Permasalahan-permasalahan yang akan dibahas dalam modul ini adalah:</p>
    [numbering 2, 1-2]`,
    img: './asset/img/definisi_algoritma.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 27
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Pencarian (Searching)',
    key: 'Searching',
    isi: `<p><b>Searching</b> adalah proses sistematis untuk menemukan lokasi, indeks, atau keberadaan suatu target data tertentu di dalam kumpulan data.</p>
    <p>Studi kasus ini menjadi sangat penting karena jumlah data yang ada di dalam penyimpanan komputer mengalami pembengkakan sehingga jika diterapkan algoritma pencarian yang buruk maka komputer akan memakan waktu yang lama untuk memprosesnya.</p>
    <p>Contoh nyata konsep pencarian data yang banyak saat ini adalah saat kamu hendak mencari username seseorang di media sosial seperti instagram. Padahal ada banyak data username yang tersimpan, tetapi prosesnya menampilkan hasil dengan sangat cepat.</p>
    <p>Inilah bukti bahwa Algoritma yang tepat dapat menangani data yang banyak.</p>`,
    img: './asset/img/searching.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 28
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Linear Search',
    diagram: [{
      jumlah: 6,
      label: ['Mulai', 'Cek Kotak', 'Cocok', 'Ditemukan', 'Belum Cocok', 'Tidak Ditemukan'],
      node: ['0->1', '1->2', '2->3', '1->4', '4-Ulangi>1', '4->5'],
      detail: [
        'Memulai proses pencarian target data pada sekumpulan kotak tertutup.',
        'Membuka dan memeriksa kotak yang sedang ditunjuk, dimulai dari kotak pertama (indeks 0).',
        'Membandingkan apakah nilai di dalam kotak sama dengan nilai target yang sedang dicari.',
        'Pencarian berhasil! Komputer menghentikan pencarian dan melaporkan posisi kotak tempat target ditemukan.',
        'Jika nilai tidak cocok, tutup kembali kotak saat ini dan bersiap memeriksa kotak selanjutnya.',
        'Seluruh kotak telah diperiksa dan target tidak ditemukan. Proses dihentikan dengan hasil nihil.'
      ]
    }],
    isi: `<p>Metode pencarian paling sederhana: membuka kotak satu per satu dari kiri ke kanan sampai angka target ditemukan — mirip cara kita mencari sesuatu sehari-hari.</p>
    <hr>
    <p><b>Algoritmanya:</b></p>
    [diagram]`
  },
  // Slide 29
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Pencarian',
    path: './asset/content/simulasi/searching.html',
    perintah: `<p><b>Panduan Singkat:</b>
    <ol>
      <li>Bagian kanan adalah Website Pencarian Mini. Masukkan teks yang ingin kamu cari ke dalam kotak pencaraian, lalu tekan Penelusuran Giggle untuk mulai proses pencarian.</li>
      <li>Bagian tengah adalah daftar teks yang tersimpan di dalam penyimpanan. Kamu bisa menambah atau menghapus kata sesukamu. Proses pencarian akan divisualkan di sini.</li>
      <li>Bagian kiri adalah log proses pencarian yang sedang berlangsung.</li>
      <li>Pojok kanan atas, ada tombol kontrol untuk mengatur kecepatan pencarian yang sedang dilakukan.</li>
    </ol></p>`,
    poe: {
      pertanyaan: 'Di antara pernyataan berikut, manakah yang benar tentang algoritma Linear Search?',
      opsi: [
        'Semakin banyak datanya, semakin cepat ditemukan.',
        'Semakin banyak datanya, semakin lambat ditemukan.'
      ],
      jawaban: 1,
      penjelasan: 'Kelemahan utama dari metode pencarian linear adalah waktu pencarian akan semakin lama jika jumlah data semakin banyak. Namun, algoritma ini tetap efisien digunakan untuk data yang sedikit.'
    }
  },
  // Slide 30
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Pengurutan (Sorting)',
    key: 'Sorting',
    isi: `<p><b>Sorting</b> adalah proses sistematis untuk menyusun atau merapikan sekumpulan data yang acak menjadi berurutan secara teratur berdasarkan aturan tertentu.</p>
    <p>Sama halnya dengan Kasus Pencarian, jika algorima pengurutan yang dipilih tidak tepat maka komputer akan memakan waktu yang lama untuk menyortir data.</p>
    <p>Contoh nyata konsep pengurutan data yang banyak saat ini adalah saat kamu membuka file manager di hp mu dan hendak mengeksplorasi file yang kamu miliki. Lalu kamu melakukan pengurutan data berdasarkan waktu, ukuran, atau jenisnya. Setelah itu, file-file yang kamu miliki akan otomatis tersortir dengan baik.</p>
    <p>Bayangkan jika algoritma yang digunakan tidak tepat, otomatis proses penyortiran di hp mu akan memakan waktu berjam-jam.</p>`,
    img: './asset/img/sorting.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 31
  {
    layout: 'teks',
    penomoran: 'lanjutan',
    judul: 'Bubble Sort',
    diagram: [{
      jumlah: 6,
      label: ['Mulai', 'Bandingkan', 'Kiri > Kanan', 'Tukar Posisi', 'Geser Kanan', 'Selesai'],
      node: ['0->1', '1->2', '2-Ya>3', '3->4', '2-Tidak>4', '4-Belum Rapi-Ulangi>1', '4-Rapi>5'],
      detail: [
        'Memulai proses pengurutan data acak agar tersusun secara menaik (ascending).',
        'Menentukan pasangan dua elemen bersebelahan (kiri dan kanan) yang akan dibandingkan.',
        'Memeriksa apakah nilai pada kotak kiri lebih besar daripada nilai pada kotak kanan.',
        'Jika kotak kiri lebih besar, tukar posisi kedua kotak agar elemen yang lebih besar bergeser ke kanan.',
        'Geser penunjuk ke pasangan kotak berikutnya di sebelah kanan untuk dibandingkan lagi.',
        'Seluruh elemen telah diperiksa dalam beberapa putaran dan tidak ada lagi elemen yang perlu ditukar.'
      ]
    }],
    isi: `<p>Metode pengurutan yang paling sederhana dan sangat visual cara kerjanya adalah <b>Bubble Sort</b>.</p>
        <p>Bubble Sort disebut demikian karena algoritma ini bekerja seperti gelembung udara yang naik ke permukaan air. Dalam algoritma ini, elemen yang memiliki nilai lebih besar (atau sebaliknya) akan "mengapung" ke posisi akhir secara bertahap.</p>
        <hr>
        <p><b>Algoritmanya:</b></p>
        [diagram]`
  },
  // Slide 32
  {
    layout: 'simulasi',
    penomoran: 'lanjutan',
    judul: 'Simulasi Pengurutan',
    path: './asset/content/simulasi/sorting.html',
    perintah: `<b>Panduan Singkat:</b>
    <ol>
      <li>Bagian kiri atas adalah gambaran bentuk File Manager di hp mu. Di bagian ini juga ditampilkan proses visual pengurutan Bubble Sort.</li>
      <li>Bagian kiri bawah adalah log proses pengurutan yang sedang berlangsung.</li>
      <li>Bagian kanan berisi kategori pengurutan berdasarkan kriteria yang kamu inginkan, pilih salah satu lalu tekan Mulai untuk memulai pengurutan.</li>
      <li>Pojok kanan atas, ada tombol kontrol untuk mengatur kecepatan pengurutan yang sedang dilakukan.</li>
    </ol></p>`,
    poe: {
      pertanyaan: 'Di bawah ini manakah pernyataan yang benar tentang Bubble Sort?',
      opsi: [
        'Bubble Sort melakukan perbandingan bertahap untuk bisa memindahkan elemen ekstrim ke posisi paling akhir.',
        'Bubble Sort langsung memindahkan elemen ekstrim ke posisi paling akhir tanpa proses.',
      ],
      jawaban: 0,
      penjelasan: 'Seperti penjelasan sebelumnya, Algoritma Bubble Sort memang melakukan pemindahan nilai ekstrim ke posisi paling akhir seperti gelembung air. Namun tetap saja Bubble Sort membutuhkan proses perbandingan yang berulang-ulang untuk bisa memindahkan nilai ekstrim tersebut.'
    }
  },

  // Slide 33 (Kuis)
  {
    layout: 'kuis',
    kuisType: 'urut',
    penomoran: 'lanjutan',
    judul: 'Kuis Algoritma Dasar',
    isi: '<p>Urutkan langkah-langkah algoritma Bubble Sort di bawah ini dari langkah pertama hingga langkah terakhir dengan menyeret kartu (drag) atau mengetuk opsi.</p>',
    urut: [
      'Bandingkan dua elemen data pertama (paling kiri).',
      'Jika elemen kiri lebih besar, tukar posisi kedua elemen.',
      'Geser penunjuk ke kanan untuk membandingkan pasangan berikutnya.',
      'Ulangi proses hingga elemen terbesar berada di posisi paling kanan.',
      'JIka belum terurut, ulangi seluruh putaran hingga tidak ada lagi pertukaran yang diperlukan.'
    ]
  },

  // Slide 34 (Tambahan)
  {
    layout: 'tambahan',
    penomoran: 'lanjutan',
    judul: 'Materi Tambahan'
  },

  // Slide 35
  {
    layout: 'kartu',
    penomoran: 'level 2',
    judul: 'Studi Kasus Lainnya',
    pengayaan: 1,
    isi: '<p>Selain kasus pencarian dan pengurutan, ilmuwan komputer juga bertemu dengan permasalahan lainnya yang perlu dipecahkan. Kasus di bawah ini tidak akan kita bahas lebih lanjut. Berikut adalah contoh kasus lainnya:</p>',
    daftar: [
      {
        img: './asset/img/dynamic_programming.webp',
        judul: 'Pemrograman Dinamis',
        deskripsi: 'Mengoptimalkan perhitungan dengan menyimpan hasil kalkulasi sebelumnya agar tidak melakukan kalkulasi yang sama secara berulang.',
        mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
      },
      {
        img: './asset/img/string_matching.webp',
        judul: 'Pencocokan String',
        deskripsi: 'Mendeteksi pola kata pendek di dalam dokumen teks raksasa (seperti DNA) secara efisien.',
        mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
      },
      {
        img: './asset/img/geometry.webp',
        judul: 'Geometri Komputasi',
        deskripsi: 'Menggunakan representasi digital objek-objek geometris untuk mencegah tabrakan objek atau pemetaan rute peta.',
        mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
      },
      {
        img: './asset/img/graph_algorithms.webp',
        judul: 'Permasalahan Graph',
        deskripsi: 'Memproses data yang saling terhubung dalam jaringan interkoneksi raksasa, mencegah komputer terjebak loop melingkar.',
        mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
      }
    ]
  },

  // ==========================================
  // TOPIK 4: PENERAPAN (Slide 36)
  // ==========================================
  // Slide 36
  {
    layout: 'teks',
    penomoran: 'level 1',
    judul: 'Penerapan di Kehidupan Sehari-Hari',
    isi: `<p>Seiring meledaknya jumlah data digital, kebutuhan akan struktur data dan algoritma yang matang menjadi penentu hidup dan matinya sistem teknologi modern. Berikut adalah contoh pemecahan masalah nyata:</p>
    [numbering 2]`,
    img: './asset/img/penerapan_kehidupan.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 37
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Pencarian Kontak',
    isi: `<p>Setiap kali kamu mengetik nama di kolom pencarian WhatsApp, aplikasi melakukan penyaringan ribuan kontak secara instan dalam milidetik. Padahal dulu, saat orang masih menggunakan telepon rumah, untuk menelpon seseorang perlu menggunakan buku yang bernama Yellow Pages sebagai referensi untuk mencari nomor orang yang ingin dituju. Tentu saja hal tersebut sangat merepotkan.</p>
    <p>Saat ini, berkat adanya teknologi yang canggih serta struktur data yang baik, pencarian kontak bisa lebih cepat dengan menggunakan aplikasi-aplikasi komunikasi seperti Whatsapp. Dengan aplikasi tersebut, bukan hanya kontak saja yang bisa dicari, melainkan pesan, gambar, video, dan file lainnya yang telah terkirim bertahun-tahun yang lalu pun, masih bisa ditemukan dengan sangat cepat.</p>`,
    img: './asset/img/pencarian_kontak.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 38
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Navigasi Peta',
    isi: `<p>Dahulu kala saat nenek moyang kita pergi melaut, mereke menggunakan rasi bintang sebagai penunjuk arah. Zaman semakin berkembang, kompas dan peta pun diciptakan. Namun kompas belum cukup untuk menentukan jalan tercepat saat ada hambatan, seperti jalan buntu atau macet. </p>
    <p>Akhirnya, ditemukanlah teknologi GPS yang dimanfaatkan oleh aplikasi navigasi seperti Google Maps. Aplikasi tersebut menganalisis ribuan persimpangan jalan, kondisi lalu lintas, serta beberapa landmark. Dari data-data tersebut, banyak hal yang bisa diprediksi seperti jalan tercepat, tempat yang memiliki banyak kemacetan, dan lain sebagainya.</p>`,
    img: './asset/img/navigasi_peta.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 39
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Pemesanan Tiket',
    isi: `<p>Apakah kamu mengetahui aplikasi pemesanan tiket seperti TIX ID? Aplikasi tersebut merupakan salah satu contoh aplikasi pemesanan tiket. Aplikasi ini menggunakan struktur data dan algoritma yang sangat ketat berdasarkan milidetik waktu transaksi untuk mencegah kesalahan pada pemesanan tiket.</p>
    <p>Bayangkan saja, dulu sebelum ada aplikasi ini terjadi banyak sekali masalah dalam pemesanan tiket seperti ada tiket yang terjual ganda atau harga tiket yang tidak sesuai. Apa yang terjadi jika masalah ini tidak diatasi? Pastinya akan mengecewakan bagi para pembeli tiket bahkan lebih parah bisa menyebabkan kisruh yang lebih besar. Maka dari itu, dengan dibuatkan aplikasi pemesanan tiket seperti TIX ID, masalah-masalah tersebut dapat diminimalisir dengan mudah.</p>`,
    img: './asset/img/pemesanan_tiket.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },
  // Slide 39
  {
    layout: 'teks',
    penomoran: 'level 2',
    judul: 'Ekspedisi Paket',
    isi: `<p>Apakah kamu salah satu orang yang suka memesan paket secara online? Jika iya, kamu pastinya tidak asing dengan perusahan seperti JNE. Dulu pengiriman paket belum semasif sekarang. Orang yang mengantarkan paketmu masih mudah mencari alamat karena masih sedikit orang yang berbelanja online.</p>
    <p>Namun saat ini, hampir setiap hari kita berbelanja online. Bayangkan saja betapa pusingnya jika prosedu pengiriman paket masih menggunakan prosedur yang lama, maka pasti paket kita akan sangat sulit ditemukan bahkan berisiko hilang karena banyaknya paket yang harus diantar ke berbagai alamat. Perusahaan ekspesdisi paket seperti JNE akhirnya memutakhirkan prosedur pengiriman paket dengan menerapkan struktur data dan algoritma yang tepat sehingga bisa dilacak dengan hanya menggunakan resi saja.</p>`,
    img: './asset/img/ekspedisi_paket.webp',
    imgSize: 'normal',
    imgPosition: 'kanan',
    mediaSource: 'Ilustrasi dibuat menggunakan AI Generative Image (ChatGPT/OpenAI), 2026.'
  },

  // ==========================================
  // RINGKASAN (Slide 41)
  // ==========================================
  // Slide 41
  {
    layout: 'ringkasan',
    penomoran: 'level 1',
    judul: 'Ringkasan Materi',
    daftarRefleksi: [
      {
        topik: 'Pendahuluan & Kompleksitas',
        icon: '<i class="bi bi-rocket-takeoff-fill"></i>',
        tampilkanGambar: 1,
        gambarList: [
          { path: './asset/img/pendahuluan.webp', source: 'Canva AI - Ilustrasi Pendahuluan' },
          { path: './asset/img/apersepsi.webp', source: 'Canva AI - Ilustrasi Apersepsi Kecepatan Aplikasi' }
        ],
        poin: [
          {
            teks: 'Pondasi Program Komputer',
            detail: 'Menurut Niklaus Wirth, aplikasi atau program komputer yang baik merupakan gabungan dari struktur data dan algoritma yang tepat. Kode program yang luar biasa tidak berguna tanpa struktur penyimpanan rapi dan langkah penyelesaian efisien.'
          },
          {
            teks: 'Kompleksitas Ruang',
            detail: 'Berkaitan dengan seberapa efisien memori komputer digunakan untuk menyimpan data.'
          },
          {
            teks: 'Kompleksitas Waktu',
            detail: 'Berhubungan dengan seberapa cepat sebuah proses dapat diselesaikan oleh komputer.'
          }
        ]
      },
      {
        topik: 'Struktur Data Dasar',
        icon: '<i class="bi bi-box-seam-fill"></i>',
        tampilkanGambar: 1,
        gambarList: [
          { path: './asset/img/struktur_data.webp', source: 'Canva AI - Ilustrasi Struktur Data' },
          { path: './asset/img/array.webp', source: 'ChatGPT/OpenAI - Visualisasi Array' },
          { path: './asset/img/stack.webp', source: 'ChatGPT/OpenAI - Visualisasi Stack' }
        ],
        poin: [
          {
            teks: 'Definisi Struktur Data',
            detail: 'Cara terorganisasi untuk menyimpan, menyusun, dan merepresentasikan data di dalam sistem komputer agar dapat diakses dan dikelola secara efisien.'
          },
          {
            teks: 'Struktur Data Linier',
            detail: '<b>Array:</b> Tipe data seragam, memori bersebelahan, indeks kaku, akses acak cepat.<br><b>Linked List:</b> Simpul (node) dinamis yang saling terhubung melalui penunjuk (pointer).<br><b>Stack:</b> Tumpukan satu arah dengan prinsip LIFO (Last In First Out).<br><b>Queue:</b> Antrean dua pintu dengan prinsip FIFO (First In First Out).'
          },
          {
            teks: 'Struktur Data Non-Linier',
            detail: '<b>Tree (Pohon):</b> Hubungan hierarki bercabang satu arah tanpa loop dari root ke leaf.<br><b>Graph (Graf):</b> Jaringan interkoneksi bebas yang dibentuk oleh vertex (titik) dan edge (garis hubungan).'
          }
        ]
      },
      {
        topik: 'Algoritma Standar',
        icon: '<i class="bi bi-cpu-fill"></i>',
        tampilkanGambar: 1,
        gambarList: [
          { path: './asset/img/definisi_algoritma.webp', source: 'ChatGPT/OpenAI - Visualisasi Algoritma' },
          { path: './asset/img/searching.webp', source: 'ChatGPT/OpenAI - Visualisasi Pencarian' },
          { path: './asset/img/sorting.webp', source: 'ChatGPT/OpenAI - Visualisasi Pengurutan' }
        ],
        poin: [
          {
            teks: 'Definisi Algoritma',
            detail: 'Urutan langkah-langkah logis, terstruktur, dan sistematis yang disusun secara runtut untuk memecahkan suatu masalah atau menyelesaikan suatu pekerjaan tertentu.'
          },
          {
            teks: 'Pencarian & Pengurutan',
            detail: '<b>Pencarian:</b> Linear Search (berurutan) vs Binary Search (membagi dua data terurut secara cepat).<br><b>Pengurutan:</b> Bubble Sort (penukaran bersebelahan) vs Merge Sort (Divide and Conquer secara rekursif).'
          },
          {
            teks: 'Studi Kasus Algoritma Lainnya',
            detail: '<b>Pemrograman Dinamis:</b> Menghindari kalkulasi berulang dengan memori sub-masalah.<br><b>Pencocokan String:</b> Mendeteksi pola kata pendek di dokumen teks raksasa.'
          }
        ]
      },
      {
        topik: 'Penerapan Sehari-Hari',
        icon: '<i class="bi bi-globe-americas"></i>',
        tampilkanGambar: 1,
        gambarList: [
          { path: './asset/img/pencarian_kontak.webp', source: 'ChatGPT/OpenAI - Ilustrasi Pencarian Kontak' },
          { path: './asset/img/navigasi_peta.webp', source: 'ChatGPT/OpenAI - Ilustrasi Peta Navigasi' }
        ],
        poin: [
          {
            teks: 'Pencarian Kontak & Peta',
            detail: '<b>Kontak HP:</b> Menggunakan data alfabetis terurut dan algoritma pencarian cepat.<br><b>Peta Navigasi:</b> Menganalisis ribuan persimpangan jalan dan kemacetan secara instan untuk menentukan rute terbaik.'
          },
          {
            teks: 'Bioskop & Logistik Paket',
            detail: '<b>Tiket Bioskop Daring:</b> Menggunakan Queue (FIFO) untuk memastikan keadilan transaksi milidetik dan mencegah double booking.<br><b>Logistik Paket:</b> Memetakan gudang sortir ke dalam Graph dan mencari rute transportasi logistik terbaik.'
          }
        ]
      }
    ]
  }
];
