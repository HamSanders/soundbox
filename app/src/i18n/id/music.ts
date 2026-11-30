import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Generator musik AI gratis: lagu dan instrumental | Mirli",
    description:
      "Buat instrumental dan lagu berlirik dari prompt teks. Mirli adalah generator musik AI yang gratis dan open source. Dengarkan {count} trek, dari amapiano dan drill sampai orkestra dan chiptune, lalu salin prompt persis di balik masing-masing.",
    breadcrumb: "Musik",
    playlist: "Musik yang dibuat dengan Mirli",
  },
  rail: {
    listen: "Dengarkan",
    learn: "Pelajari",
    links: {
      featured: "Pilihan",
      trending: "Sedang populer",
      instrumental: "Instrumental",
      vocal: "Lagu berlirik",
      "game-music": "Musik game",
      artists: "Sampel lainnya",
      "music-flow": "Cara trek dibuat",
      craft: "Cara menulis prompt",
      agents: "Untuk agen",
      why: "Gratis dan terbuka",
      faq: "Pertanyaan",
    },
    cta: {
      title: "Buat sendiri",
      body: "Setiap prompt di sini bebas Anda salin, ubah, dan render ulang.",
      action: "Buka generator",
    },
  },
  player: {
    play: "Putar {title}",
    pause: "Jeda {title}",
    copyPrompt: "Salin prompt",
    copyCurrent: "Salin prompt trek ini",
  },
  kind: {
    sung: "vokal",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Gratis · Open source · {count} trek untuk didengar",
    title: "Generator musik AI gratis",
    lede: "Jelaskan treknya dan Mirli akan membuatnya: instrumental dari prompt gaya, atau lagu utuh yang menyanyikan lirik tulisan Anda. Mirli adalah alternatif Suno yang gratis dan open source, tanpa akun dan tanpa tagihan per trek.",
    body: "Setiap trek di halaman ini dilengkapi prompt persis yang membuatnya. Tekan putar, salin prompt-nya, ganti instrumen atau temponya, dan buat versi Anda sendiri.",
    generate: "Buat sendiri",
    listen: "Dengarkan dulu",
    featured: "Pilihan",
  },
  featured: {
    title: "Pilihan",
    lede: "Potongan dari katalog, dari synthwave, orkestra hibrida, hingga power pop bervokal. Tekan putar di sampul untuk mendengarkannya, atau buka untuk membaca prompt dan liriknya.",
  },
  trending: {
    title: "Sedang populer",
    lede: "{count} skena terkini, dari amapiano dan melodic drill sampai corridos tumbados, hyperpop, dan UK garage, masing-masing berupa potongan dua puluh detik dalam genre yang sudah Anda kenal.",
    note: "Daftar genre ini adalah potret skena saat ini. Tidak ada prompt yang menyebut nama artis atau rekaman. Prompt-nya menyebut instrumen, ritme, dan teknik produksi, dan itulah yang direspons oleh model.",
  },
  instrumental: {
    title: "Musik instrumental",
    lede: "{count} loop dan cue yang dibuat untuk mengiringi gameplay, dialog, dan film, dibuat dengan Stable Audio 3.0 Small Music. Setiap baris menampilkan prompt-nya, jadi Anda bisa menyalinnya lalu mengganti instrumen, tempo, atau suasananya.",
  },
  vocal: {
    title: "Lagu berlirik",
    lede: "{count} lagu dari ACE-Step, model yang menerima lirik dan menyanyikannya. Tulis kata-katanya, jelaskan gayanya, dan model akan membawakannya. Setiap halaman trek menampilkan lirik persis di balik hasilnya.",
  },
  gameMusic: {
    title: "Musik game",
    lede: "{count} tema, loop, dan sting dari halaman efek suara: skor 8-bit dan chiptune, tema bos, fanfare, dan cue paduan suara. Masing-masing tertaut ke halaman sampelnya, tempat suara lain dari kategori yang sama berada.",
  },
  artists: {
    title: "Sampel lainnya",
    lede: "Dua puluh trek lagi, masing-masing dengan gayanya sendiri. Tekan putar untuk mendengarkan, atau salin prompt-nya dan tambahkan arahan Anda sendiri untuk membuat yang serupa.",
    sub: "Sampel lainnya · {genre}",
    play: "{name}, trek andalan",
    copy: "Salin prompt persona {name}",
  },
  craft: {
    title: "Cara menulis prompt untuk musik",
    lede: "Tiga kebiasaan ini paling banyak mengubah hasilnya.",
    items: {
      instruments: {
        heading: "Sebutkan instrumennya dan cara memainkannya",
        body: "“Musik pertempuran epik” tidak memberi model apa pun untuk dimainkan. “Ostinato senar rendah staccato, hentakan ansambel brass, pukulan drum taiko di ketukan pertama” menyebut setiap bagian dan cara memainkannya, dan hasil render pun kembali sebagai aransemen. Menyebut bagian-bagiannya adalah pembeda terbesar antara hasil pertama yang layak disimpan dan yang harus diulang.",
      },
      tempo: {
        heading: "Tetapkan tempo dalam BPM",
        body: "Angka BPM menggeser hasil lebih jauh daripada gabungan “cepat”, “menghentak”, dan “intens”, karena tidak ada yang perlu ditafsirkan oleh model. Tetapkan BPM setiap kali ritme penting (165 untuk musik balapan, 68 untuk blues lambat) dan pakai kata sifat untuk warna suara.",
      },
      lyrics: {
        heading: "Buat lirik cukup pendek agar muat dalam render",
        body: "ACE-Step menyanyikan blok lirik apa adanya, dan render 20 detik hanya muat beberapa baris. Beri satu bait penuh dan suku katanya akan terburu-buru atau ekornya terpotong tanpa peringatan. Pakai dua atau empat baris pendek yang diulang, dengan tag [verse] atau [chorus]. Taruh deskripsi vokal di prompt: kolom lirik hanya dibaca sebagai kata-kata untuk dinyanyikan.",
      },
    },
  },
  agents: {
    title: "Biarkan agen menulis soundtrack-nya",
    mcp: "Mirli menjalankan server MCP, jadi agen coding bisa membuat musik dengan cara yang sama seperti Anda. Agen memanggil <code>soundbox.generate</code> dengan prompt, ditambah blok lirik jika treknya perlu dinyanyikan, lalu menerima path ke file WAV yang bisa langsung dimasukkan ke game, video, atau aplikasi.",
    api: "Setiap trek di halaman ini dibuat lewat HTTP API yang menjadi dasar server tersebut, jadi yang Anda dengar adalah hasil yang bisa dibuat oleh agen.",
    connect: "Hubungkan agen",
    reference: "Referensi API dan MCP",
  },
  why: {
    title: "Gratis, open source, dan milik Anda",
    free: "Mirli berlisensi MIT dan gratis. Tidak ada akun, kunci API, atau tagihan per trek, dan Mirli tidak menambahkan ketentuan apa pun atas hasil yang Anda buat.",
    local:
      "Model musiknya open-weight dan berjalan di komputer Anda sendiri, jadi prompt dan trek Anda tetap di tangan Anda, dan tetap bisa dipakai tanpa jaringan setelah bobot model diunduh.",
    terms:
      "Setiap trek mencantumkan model yang membuatnya, karena ketentuan penggunaan komersial berasal dari model. Trek bervokal memakai ACE-Step, yang berlisensi MIT. Trek instrumental memakai Stable Audio 3.0 Small Music, yang gratis untuk penggunaan komersial selama pendapatan tahunan di bawah USD $1 juta. <terms>Baca ketentuan setiap model</terms>.",
  },
  faq: {
    title: "Pertanyaan",
    items: {
      commercial: {
        question: "Bolehkah musik ini dipakai di game atau video komersial?",
        answer:
          "Tergantung model mana yang merender treknya; setiap baris mencantumkannya. Trek instrumental berasal dari Stable Audio 3.0 Small Music, di bawah Stability AI Community License: gratis untuk penggunaan komersial selama pendapatan tahunan di bawah USD $1 juta, dan di atas itu wajib memakai lisensi Enterprise. Trek bervokal berasal dari ACE-Step 1.5, yang file LICENSE-nya MIT: penggunaan komersial diizinkan tanpa batas. Musik game berasal dari ACE-Step 1.5 XL Turbo (paduan suara trailer dari ACE-Step 1.5 Turbo), dengan lisensi MIT yang sama. Mirli sendiri berlisensi MIT dan tidak menambahkan ketentuan apa pun atas hasil yang Anda buat.",
      },
      length: {
        question: "Seberapa panjang trek yang bisa dibuat?",
        answer:
          "Stable Audio 3.0 Small Music bisa merender hingga 120 detik dalam sekali jalan, dan ACE-Step hingga 60 detik. Trek di katalog panjangnya sekitar 20 detik, dan musik game 8 sampai 30 detik, sepanjang loop atau cue. Untuk yang lebih panjang dari batas itu, buat per bagian lalu susun.",
      },
      vocals: {
        question: "Model mana yang sebaiknya dipakai untuk musik bervokal?",
        answer:
          "ACE-Step. Stable Audio tidak punya jalur vokal dan tidak bisa menyanyikan kata-kata; minta chorus dan Anda akan mendapat instrumental dengan melodi utama di tempat vokal seharusnya. ACE-Step menerima kolom lirik terpisah dan menyanyikannya apa adanya, sementara prompt menentukan genre dan instrumentasi.",
      },
      cloud: {
        question: "Apakah ini berjalan di cloud?",
        answer:
          "Tidak. Kedua model berjalan di komputer Anda sendiri lewat audio.cpp, sebuah binary native, dari bobot GGUF terkuantisasi. Tidak ada stack Python, akun, kunci API, atau tagihan per trek. Setelah bobot diunduh, semuanya bisa jalan tanpa jaringan. Trek di halaman ini dirender dengan cara ini di satu GPU desktop.",
      },
      durations: {
        question: "Kenapa durasinya tidak sesuai dengan yang diminta?",
        answer:
          "Setiap trek di sini diminta 20 detik dan hasilnya antara 10,7 dan 20,0 detik. Model audio difusi merender ke panjang laten yang hanya kira-kira sesuai dengan detik, jadi durasi yang diminta adalah target. Jika Anda butuh panjang yang persis, buat lebih panjang dari yang dibutuhkan lalu potong.",
      },
      agents: {
        question: "Bisakah agen yang membuatnya, bukan saya?",
        answer:
          "Bisa. Mirli menyediakan server MCP, jadi agen coding bisa memanggil soundbox.generate dengan prompt dan blok lirik lalu menerima path absolut ke file WAV yang bisa dimasukkan ke proyek. Setiap trek di halaman ini dibuat lewat HTTP API yang menjadi dasar server tersebut.",
      },
    },
  },
  related: {
    title: "Koleksi terkait",
    lede: "Soundtrack game lainnya, dan sisa katalog.",
    links: {
      "8bit": "Musik latar 8-bit",
      chiptune: "Musik chiptune",
      sfx: "Semua koleksi efek suara",
      models: "Model yang dijalankan Mirli",
    },
  },
  footer:
    "Halaman ini tidak menampilkan artis, rilisan, atau rekaman nyata. Audionya dibuat oleh model yang disebut di setiap trek dan dienkode ke MP3 untuk web; setiap file bisa diunduh utuh. <github>Mirli di GitHub</github>.",
};

export default music;
