const CONFIG_BERLATIH = {
  mode: "section-based", // "section-based" atau "item-based"
  waktuGlobal: "auto", // "auto" (3 menit * jumlah soal) atau angka dalam detik (misal: 1800 untuk 30 menit)
  waktuPerSoal: 90, // default waktu per soal untuk item-based dalam detik (90 = 1 menit 30 detik)
  limitSoal: 10, // jumlah soal yang ditampilkan
  acakSoal: true, // acak urutan soal
  acakOpsi: true, // acak pilihan opsi untuk PG dan PG Kompleks
  instruksi: [
    "Ujian ini bertujuan untuk menguji pemahaman Anda setelah menyelesaikan seluruh materi pembelajaran.",
    "Terdapat beberapa tipe soal seperti Pilihan Ganda, Pilihan Ganda Kompleks, Isian Singkat, dan Benar/Salah.",
    "Pastikan Anda menjawab setiap pertanyaan dengan jujur dan fokus.",
    "Pada mode Section-based, Anda dapat berpindah soal secara bebas dan menandai jawaban ragu-ragu.",
    "Pada mode Item-based, soal dikerjakan secara linier (satu per satu) dan tidak dapat kembali ke soal sebelumnya.",
    "Nilai akhir akan ditampilkan setelah Anda menyelesaikan seluruh rangkaian soal ujian."
  ]
};

const dtLatih = [
  {
    t: 'pg',
    konteks: 'Sebuah aplikasi edit foto berbasis AI mampu memproses filter wajah dalam waktu sangat instan (0,5 detik), namun langsung menghabiskan 80% kapasitas RAM ponsel hingga menyebabkan aplikasi lain tertutup otomatis.',
    instruksiSoal: 'Pilihlah satu jawaban yang paling tepat.',
    soal: 'Berdasarkan kasus di atas, pengembang aplikasi berhasil mengatasi tantangan... namun gagal dalam mengoptimalkan...',
    opsi: [
      'Space Complexity, Time Complexity',
      'Time Complexity, Space Complexity',
      'Struktur Data, Algoritma',
      'Linear Search, Binary Search',
      'LIFO, FIFO'
    ],
    j: 1,
    msg: 'Aplikasi berjalan cepat berarti sukses mengatasi tantangan Time Complexity (Kompleksitas Waktu). Namun, karena sangat boros memakan RAM/memori, aplikasi tersebut gagal mengoptimalkan Space Complexity (Kompleksitas Ruang/Memori).'
  },
  {
    t: 'pg',
    konteks: 'Di sebuah platform e-commerce, terdapat fitur Flash Sale. Sistem harus memproses transaksi pembeli berdasarkan siapa yang menekan tombol "Beli" terlebih dahulu. Jika kuota barang habis, pembeli berikutnya akan masuk ke daftar tunggu.',
    instruksiSoal: 'Pilihlah satu jawaban yang paling tepat.',
    soal: 'Struktur data yang paling adil dan tepat untuk mendasari sistem transaksi ini adalah...',
    opsi: [
      'Stack, karena pembeli terakhir harus dilayani duluan agar sistem segar.',
      'Binary Search, karena sistem harus membagi dua jumlah pembeli.',
      'Queue, karena menganut prinsip First In, First Out (FIFO) demi keadilan antrean.',
      'Merge Sort, karena data pembeli harus dipecah terlebih dahulu lalu digabungkan.',
      'Bubble Sort, karena transaksi yang berdekatan harus saling ditukar posisinya.'
    ],
    j: 2,
    msg: 'Prinsip siapa yang datang duluan akan dilayani duluan adalah ciri khas dari Queue (Antrean) dengan mekanisme FIFO (First In, First Out).'
  },
  {
    t: 'pg',
    instruksiSoal: 'Pilihlah satu jawaban yang paling tepat.',
    soal: 'Seorang programmer ingin menyimpan data pengguna yang jumlahnya sering bertambah dan berkurang secara dinamis setiap detiknya. Jika ia ingin proses penambahan dan penghapusan data berjalan sangat cepat tanpa harus menggeser posisi data lainnya di memori, struktur data yang paling tepat digunakan adalah...',
    opsi: [
      'Array, karena menggunakan sistem indeks berurutan.',
      'Linked List, karena simpulnya terhubung dinamis via pointer tanpa perlu bersebelahan di memori.',
      'Stack, karena data lama otomatis terhapus saat data baru masuk.',
      'Tree, karena data bercabang selalu membutuhkan memori statis.',
      'Queue, karena elemen baru selalu menyisip di posisi depan.'
    ],
    j: 1,
    msg: 'Linked List sangat fleksibel untuk penambahan/penghapusan data dinamis karena elemen (simpul) disimpan secara acak dan saling terhubung melalui pointer, sehingga tidak memerlukan pergeseran elemen memori secara manual seperti pada Array.'
  },
  {
    t: 'pg',
    instruksiSoal: 'Pilihlah satu jawaban yang paling tepat.',
    soal: 'Mengapa algoritma Bubble Sort dikategorikan kurang efisien untuk mengurutkan data dalam jumlah besar (seperti jutaan data transaksi nasabah)?',
    opsi: [
      'Karena Bubble Sort hanya dapat mengurutkan data bertipe huruf saja.',
      'Karena Bubble Sort membutuhkan alokasi memori tambahan yang sangat besar untuk memecah data.',
      'Karena Bubble Sort harus membandingkan dan menukar posisi elemen bersebelahan secara berulang-ulang hingga selesai.',
      'Karena Bubble Sort menerapkan prinsip LIFO yang menghambat pembacaan data.',
      'Karena Bubble Sort langsung menempatkan semua elemen acak ke posisi akhir tanpa perbandingan.'
    ],
    j: 2,
    msg: 'Bubble Sort memiliki kompleksitas waktu yang tidak efisien untuk data besar (O(n²)) karena ia harus membandingkan pasangan elemen yang bersebelahan satu per satu dan menukarnya secara berulang kali pada setiap putaran hingga seluruh data benar-benar terurut.'
  },
  {
    t: 'pg_kompleks',
    instruksiSoal: 'Pilihlah semua jawaban yang benar (jawaban benar antara 2 s.d 4 opsi).',
    soal: 'Manakah di antara aktivitas atau fitur teknologi berikut yang secara langsung menerapkan prinsip kerja Stack (Last In, First Out)?',
    opsi: [
      'Menekan tombol "Back" pada browser untuk kembali ke halaman yang baru saja dibuka.',
      'Mengambil piring paling atas dari tumpukan piring bersih di prasmanan.',
      'Fitur "Undo" (Ctrl+Z) untuk membatalkan tindakan terakhir di Microsoft Word.',
      'Proses pencetakan 5 dokumen secara berurutan pada satu mesin printer.',
      'Antrean kendaraan di gerbang tol otomatis.'
    ],
    j: [0, 1, 2],
    msg: 'Tombol back pada browser, tumpukan piring, dan fitur undo semuanya mengambil/membatalkan objek yang terakhir kali masuk/terjadi (LIFO). Sedangkan antrean printer dan gerbang tol adalah Queue (FIFO).'
  },
  {
    t: 'pg_kompleks',
    instruksiSoal: 'Pilihlah semua jawaban yang benar (jawaban benar antara 2 s.d 4 opsi).',
    soal: 'Seorang analis program sedang merancang struktur data dan algoritma untuk aplikasi baru. Manakah pernyataan di bawah ini yang benar mengenai karakteristik Array, Linked List, Linear Search, dan Bubble Sort?',
    opsi: [
      'Linear Search dapat dijalankan pada kumpulan data yang acak maupun yang sudah terurut.',
      'Array sangat cepat dalam melakukan akses acak (random access) data karena menggunakan indeks memori yang bersebelahan.',
      'Linked List lebih lambat dalam penyisipan (insert) data di tengah dibandingkan dengan Array.',
      'Bubble Sort mengurutkan data dengan membandingkan elemen bersebelahan dan menukarnya secara bertahap.',
      'Menghapus elemen di tengah Array secara otomatis akan merapatkan elemen lainnya tanpa perlu digeser manual.'
    ],
    j: [0, 1, 3],
    msg: 'Linear Search bekerja dengan memindai satu per satu tanpa syarat keterurutan. Array cepat diakses via indeks karena lokasinya bersebelahan di memori. Bubble Sort bekerja dengan membandingkan dan menukar elemen bersebelahan. Di sisi lain, Linked List lebih cepat untuk penyisipan dibanding Array, dan penghapusan Array tidak otomatis merapatkan data.'
  },
  {
    t: 'pg_kompleks',
    instruksiSoal: 'Pilihlah semua jawaban yang benar (jawaban benar antara 2 s.d 4 opsi).',
    soal: 'Untuk memastikan permasalahan pencarian (searching) dan pengurutan (sorting) dapat diselesaikan secara minimal dan tepat oleh komputer, persyaratan dasar apa saja yang harus terpenuhi?',
    opsi: [
      'Elemen data harus comparable satu sama lain agar bisa diurutkan.',
      'Harus ada kriteria atau kunci pencarian yang jelas sebagai target operasi searching.',
      'Algoritma searching harus memiliki stop condition agar tidak terjadi infinite loop.',
      'Dataset harus selalu dalam keadaan acak agar Linear Search dapat bekerja dengan baik.',
      'Struktur data Stack wajib digunakan sebagai wadah utama sebelum melakukan proses sorting.'
    ],
    j: [0, 1, 2],
    msg: 'Elemen harus sebanding (comparable) agar bisa disorting. Target pencarian dan kondisi henti (stop condition) wajib ada agar pencarian terarah dan program tidak mengalami freeze.'
  },
  {
    t: 'bs',
    instruksiSoal: 'Tentukan apakah pernyataan berikut Benar atau Salah.',
    soal: 'Niklaus Wirth menyatakan bahwa program yang baik terbentuk dari kombinasi algoritma dan struktur data yang tepat. Jika pengembang hanya fokus pada algoritma yang cepat tanpa memedulikan organisasi struktur datanya, program tersebut tetap dijamin efisien di segala situasi.',
    j: false,
    msg: 'Salah. Program yang efisien memerlukan keduanya. Jika struktur data acak-acakan (seperti buku berserakan di perpustakaan), algoritma tercepat sekalipun akan terhambat saat mengakses data secara optimal.'
  },
  {
    t: 'bs',
    instruksiSoal: 'Tentukan apakah pernyataan berikut Benar atau Salah.',
    soal: 'Algoritma Bubble Sort bekerja dengan membandingkan pasangan elemen yang bersebelahan dan menukarnya jika urutannya salah. Pada setiap putaran penuh, nilai tumpukan paling ekstrem (terbesar/terkecil) akan "mengapung" ke posisi akhir, sehingga algoritma ini sangat efisien dan direkomendasikan untuk mengurutkan jutaan data dalam waktu singkat.',
    j: false,
    msg: 'Salah. Meskipun benar bahwa Bubble Sort membandingkan elemen bersebelahan dan memindahkan nilai ekstrem ke ujung secara bertahap, algoritma ini sangat lambat dan tidak efisien untuk data dalam jumlah besar (jutaan data) karena memerlukan perbandingan berulang-ulang (O(n²)).'
  },
  {
    t: 'bs',
    instruksiSoal: 'Tentukan apakah pernyataan berikut Benar atau Salah.',
    soal: 'Algoritma Linear Search dapat digunakan pada dataset yang acak maupun dataset yang sudah terurut, karena mekanisme kerjanya adalah memeriksa elemen satu per satu dari awal hingga akhir.',
    j: true,
    msg: 'Benar. Linear Search tidak memiliki prasyarat keterurutan data. Ia memindai data secara urut dari indeks pertama sampai terakhir (atau sampai data ditemukan) dalam kondisi data apa pun.'
  },
  {
    t: 'isian',
    instruksiSoal: 'Ketikkan jawaban singkat pada kolom yang disediakan.',
    soal: 'Struktur data non-linier yang merepresentasikan hubungan hierarkis "one-to-many" antarelemen disebut...',
    j: ['tree', 'pohon'],
    msg: 'Tree (Pohon) adalah struktur data non-linier yang merepresentasikan hubungan hierarki, contohnya seperti folder komputer atau silsilah keluarga.'
  },
  {
    t: 'isian',
    instruksiSoal: 'Ketikkan jawaban singkat pada kolom yang disediakan.',
    soal: 'Operasi untuk memasukkan/menambahkan data baru ke dalam antrean (Queue) disebut...',
    j: ['enqueue', 'en-queue'],
    msg: 'Operasi penambahan elemen ke bagian belakang antrean disebut Enqueue, sedangkan operasi menghapus dari depan disebut Dequeue.'
  },
  {
    t: 'isian',
    instruksiSoal: 'Ketikkan jawaban singkat pada kolom yang disediakan.',
    media: {
      tipe: 'image',
      url: 'asset/img/stack.webp'
    },
    sumberMedia: 'Dokumentasi MPI Struktur Data',
    soal: 'Perhatikan ilustrasi di atas. Jika dilakukan operasi PUSH(A), PUSH(B), POP(), dan PUSH(C), maka elemen yang saat ini berada di tumpukan paling atas adalah...',
    j: ['c'],
    msg: 'Mula-mula tumpukan kosong. PUSH(A) -> [A]. PUSH(B) -> [A, B]. POP() mengeluarkan elemen teratas yaitu B -> [A]. PUSH(C) -> [A, C]. Maka elemen teratas saat ini adalah C.'
  },
  {
    t: 'pg',
    konteks: 'Konteks Bersama (Soal 14 & 15): Manajemen Pengiriman Barang di Pusat Logistik.\nSebuah pusat logistik menggunakan sistem otomatis untuk memproses paket. Paket yang masuk memiliki nomor ID unik dan berat yang berbeda-beda. Paket-paket tersebut diletakkan di ban berjalan secara berurutan sesuai kedatangan untuk dipindai oleh barcode reader.',
    instruksiSoal: 'Pilihlah satu jawaban yang paling tepat berdasarkan konteks di atas.',
    soal: 'Jika ban berjalan memproses paket secara berurutan berdasarkan waktu kedatangan (first-in-first-out), prinsip struktur data manakah yang sedang digunakan oleh ban berjalan tersebut?',
    opsi: [
      'Stack',
      'Queue',
      'Binary Tree',
      'Graph',
      'Array'
    ],
    j: 1,
    msg: 'Karena ban berjalan memproses paket secara berurutan berdasarkan waktu kedatangan (yang pertama datang diproses pertama), maka ia menggunakan prinsip Queue (FIFO).'
  },
  {
    t: 'isian',
    konteks: 'Konteks Bersama (Soal 14 & 15): Manajemen Pengiriman Barang di Pusat Logistik.\nSebuah pusat logistik menggunakan sistem otomatis untuk memproses paket. Paket yang masuk memiliki nomor ID unik dan berat yang berbeda-beda. Paket-paket tersebut diletakkan di ban berjalan secara berurutan sesuai kedatangan untuk dipindai oleh barcode reader.',
    instruksiSoal: 'Ketikkan jawaban singkat berdasarkan konteks di atas.',
    soal: 'Apabila barcode reader ingin mencari paket dengan ID "LOG-992" secara berurutan satu per satu dari awal ban berjalan hingga akhir, metode pencarian (searching) yang sedang diterapkan adalah...',
    j: ['linear search', 'sequential search', 'pencarian berurutan'],
    msg: 'Pencarian data dengan memeriksa satu per satu dari awal sampai akhir secara berurutan disebut Linear Search atau Sequential Search.'
  }
];
