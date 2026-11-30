import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Text-to-speech, kloning suara, dan naskah | Mirli",
    description:
      "Text-to-speech, kloning suara, dan naskah multi-pembicara di komputer Anda sendiri. {count} model suara open-weight, masing-masing dengan lisensinya. Beberapa di antaranya nonkomersial.",
  },
  hero: {
    badge: "Text-to-speech · kloning suara · lokal",
    title: "Text-to-speech, kloning suara, dan naskah",
    lede: "Ketik satu baris dan dapatkan versi bacaannya sebagai klip di library Anda. Kloning suara dari WAV yang Anda unggah atau suara yang sudah Anda buat, lalu pakai di mana saja seperti pembicara bawaan. Tulis naskah dengan pembicara, jeda, dan gaya penyampaian, dan studio akan membacanya baris demi baris ke timeline yang bisa Anda atur ulang. Semuanya berjalan di komputer Anda sendiri, dengan model open-weight yang Anda pilih dan unduh.",
    install: "Panduan instalasi",
    models: "Lihat model suara",
  },
  storyCaption:
    "Setiap baris naskah adalah klip di jalur pembicaranya. Geser satu klip lebih awal dan naskah akan menyesuaikan urutannya: timeline-lah yang menentukan urutan baca.",
  oneLine: {
    title: "Satu baris, satu klip",
    lede: "Kasus paling sederhana adalah satu kali pembacaan.",
    library:
      "Ketik satu baris, pilih suara, tekan Speak. Hasilnya adalah suara biasa di library Anda: bisa diberi tag, dicari, dan diekspor sebagai WAV, dan tetap ada setelah Anda meninggalkan halaman.",
    delivery:
      "Gaya penyampaian diatur terpisah dari teks. Menulis <code>{cue}</code> di dalam teks membuat model mengucapkan kata “{word}” dengan lantang, jadi penyampaian punya kontrol sendiri. Mirli membaca tabel parameter setiap keluarga model, dan kontrol yang Anda lihat adalah yang diterima model itu. Model tanpa kontrol penyampaian tidak menampilkannya.",
  },
  hear: {
    title: "Dengarkan sebuah suara",
    lede: "Pembuka sebuah tulisan dari blog situs ini, dibacakan oleh suara di Chatterbox.",
  },
  stories: {
    title: "Naskah yang tersimpan",
    lede: "Story adalah daftar baris yang berurutan. Setiap baris punya tempat di naskah dan posisi di timeline.",
    perLine:
      "Tulis baris-barisnya, beri masing-masing pembicara, lalu suarakan satu per satu. Proses generate dilakukan per baris, jadi saat satu pembacaan salah (kata yang salah ucap, intonasi datar) Anda cukup membuat ulang baris itu tanpa mengubah sisa naskah.",
    timeline:
      "Baris-barisnya ada di timeline multi-trek. Anda bisa memindahkan, memotong, dan mengurutkan ulang klip, serta membisukan jalur. Setelah selesai, story diekspor sebagai satu file WAV hasil mix. Menghapus story tetap menyimpan audionya di library, kecuali Anda memilih untuk menghapusnya juga.",
    fromAudio:
      "Story juga bisa dimulai dari audio yang sudah ada: berikan suara dari library dan suara itu akan terbuka sebagai story, bisa juga dipisah menjadi stem dengan setiap stem di jalurnya sendiri.",
  },
  cast: {
    title: "Menyusun pemeran",
    lede: "Suara punya library-nya sendiri. Pilih pembicara bawaan atau kloning dari sebuah klip.",
    builtIn: {
      title: "Suara bawaan",
      body: "Banyak keluarga model menyertakan pembicara bernama. Menyimpannya sebagai suara memberinya nama dan catatan Anda sendiri, sehingga Anda bisa memerankan “operator yang kelelahan” di setiap naskah dan mendapatkan pembicara yang sama.",
    },
    cloned: {
      title: "Suara hasil kloning",
      body: "Model yang mendukung kloning menerima klip referensi (suara yang sudah ada di library Anda, atau WAV yang Anda unggah) dan membacakan teks baru dengan suara itu. Di Voice Lab, Anda bisa mencoba setiap suara dengan bacaan uji sebelum memakainya di naskah.",
    },
    consent:
      "Hampir tidak ada lisensi model ini yang mewajibkan izin dari pemilik suara sebelum Anda mengkloningnya. Mendapatkan izin itu adalah tanggung jawab Anda.",
  },
  tuning: {
    title: "Kontrol untuk setiap model",
    lede: "Panel parameter dibangun dari apa yang diterima setiap model. Ganti model, dan kontrolnya ikut berubah.",
    definitions:
      "Mirli menyertakan definisi parameter untuk <num>29 keluarga model</num>, total <num>165 kontrol</num>, berupa slider, angka, sakelar, pilihan, dan teks. Definisi ini diambil dari file parameter milik audio.cpp sendiri dan dicek terhadap kode sumber tiap keluarga. Pengaturan penyampaian (“bagaimana baris ini diucapkan”) dan pengaturan sampler (“seberapa keras sampler bekerja”) dikelompokkan terpisah.",
    unknownKeys:
      "Ini adalah opsi permintaan, dan audio.cpp menerima kunci yang tidak dikenal tanpa peringatan, jadi parameter yang salah ketik tidak memunculkan error. Karena panel dibangun dari definisi yang sebenarnya, panel tidak pernah menampilkan kontrol yang akan diabaikan oleh model.",
    demo: "Demo ini menunjukkan dua perilaku dari aplikasi. Beberapa parameter tidak berpengaruh sampai parameter lain diaktifkan, jadi kontrol yang bergantung akan berwarna abu-abu sampai syaratnya terpenuhi. Hanya nilai yang Anda ubah yang dikirim: jika tidak ada yang diubah, permintaan tidak membawa opsi apa pun dan nilai default model yang berlaku.",
    shared:
      "Panel yang sama dipakai untuk efek suara dan musik. Panel ini ditampilkan di sini karena model suara punya paling banyak hal untuk diatur.",
  },
  agents: {
    title: "Agen juga bisa menulis dan menyuarakan naskah",
    lede: "Tool story ada di permukaan MCP yang sama dengan semua fitur Mirli lainnya.",
    tools:
      "Agen yang terhubung bisa mengucapkan satu baris, membuat story, menambah baris dengan pembicara dan gaya penyampaian per baris, merevisinya, lalu menyuarakan hasilnya, lewat endpoint yang sama dengan yang dipakai aplikasi. Setiap file hasil generate dikembalikan dengan path absolut, jadi agen bisa meneruskan narasi ke ffmpeg atau memasukkannya ke proyek video.",
    live: "Halaman story menjaga koneksi langsung, jadi baris yang ditulis agen langsung muncul tanpa perlu refresh. Halaman Agents mencatat setiap panggilan beserta klien yang membuatnya.",
  },
  models: {
    title: "{count} model suara, masing-masing dengan lisensi dan status verifikasinya",
    lede: "Suara adalah kategori terbesar di katalog: {count} dari {total} model adalah text-to-speech, konversi suara, atau kloning. Lisensinya juga paling beragam.",
    verified: {
      other:
        "Setiap model suara di katalog bersifat opt-in: model baru muncul di pemilih aplikasi setelah Anda mengaktifkannya di halaman Models. {count} dari {total} model sudah diverifikasi dari awal sampai akhir; sisanya berasal dari daftar model bawaan audio.cpp dan ditandai belum terverifikasi. Setiap halaman model menyebutkan statusnya.",
    },
    licences:
      "Lisensinya sangat beragam. Dari {count} model: {nonCommercial} nonkomersial, {conditional} mengizinkan penggunaan komersial hanya dengan syarat (batas pendapatan, kewajiban atribusi, lisensi suara per pembicara), dan {unknown} belum punya lisensi yang dipastikan sehingga dianggap nonkomersial. Untuk pekerjaan komersial, baca entri model yang bersangkutan sebelum membuat apa pun yang akan Anda rilis.",
    cta: "Baca ulasan lisensi di /models",
  },
  close: {
    eyebrow: "Menjalankannya",
    title: "Fitur suara sudah termasuk dalam aplikasi",
    body: "Voice Studio, story, dan Voice Lab adalah bagian dari Mirli. Semuanya memakai server lokal yang sama di <code>{address}</code> dan library yang sama, tanpa akun. Sebelum pembacaan pertama, Anda perlu model text-to-speech. Cek lisensinya dulu: lisensi suara lebih beragam daripada kategori lain mana pun di katalog.",
    install: "Panduan instalasi",
    models: "Jelajahi model",
    studio: "Studio",
  },
};

export default voices;
