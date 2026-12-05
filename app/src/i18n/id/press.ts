import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Kit pers | Mirli",
    description:
      "Deskripsi untuk dikutip, lembar fakta, serta video, tangkapan layar, dan logo yang bisa diunduh untuk siapa pun yang meliput Mirli, aplikasi gratis yang membuat efek suara, musik, dan ucapan di komputer Anda sendiri.",
    imageAlt: "Kit pers Mirli",
  },
  hero: {
    eyebrow: "Kit pers",
    title: "Mirli, untuk siapa pun yang menulis atau membuat video tentangnya",
    lede: "Semua yang ada di halaman ini bebas dipakai untuk liputan tentang Mirli, dan pencantuman kredit sangat kami hargai. Angka-angkanya berasal dari README, katalog model, dan pengukuran di satu komputer, dan setiap file di bawah bisa langsung diunduh.",
    videos: "Video",
    contact: "Kontak",
  },
  describe: {
    title: "Dalam satu kalimat",
    body: "Kutip salah satu dari keduanya apa adanya. Mirli ditulis sebagai satu kata, dengan M kapital. Dulu namanya Soundbox, dan repositori GitHub-nya masih memakai nama itu.",
    copy: "Salin",
    line: {
      label: "Satu kalimat",
      copyLabel: "Salin versi satu kalimat",
      text: "Mirli adalah aplikasi gratis dan open source yang membuat efek suara, musik, dan ucapan di komputer Anda sendiri dari model AI open-weight, tanpa akun dan tanpa ada yang diunggah.",
    },
    paragraph: {
      label: "Satu paragraf",
      copyLabel: "Salin versi satu paragraf",
      text: "Mirli adalah aplikasi gratis berlisensi MIT untuk Windows dan macOS yang membuat efek suara, musik, lagu berlirik, dan ucapan di komputer Anda sendiri. Mirli menjalankan model open-weight lewat audio.cpp, sebuah runtime C++, jadi tidak ada Python yang perlu diinstal. Tidak ada yang diunggah dan tidak ada akun. Empat model sudah diverifikasi dari awal sampai akhir dan aktif secara default; {optIn} model lainnya, kebanyakan text-to-speech, bisa diaktifkan, dan masing-masing menampilkan lisensinya sebelum diunduh. Di RTX 5080, efek suara lima detik selesai dalam 1,3 detik setelah modelnya dimuat. Klip bisa disusun di timeline multi-trek, dan server MCP bawaan memungkinkan agen coding seperti Claude Code dan Cursor membuat suara dan menyimpannya ke dalam proyek.",
    },
  },
  facts: {
    title: "Lembar fakta",
    items: {
      price: { term: "Harga", detail: "Gratis, tanpa langganan, kredit, atau akun." },
      licence: {
        term: "Lisensi",
        detail:
          "Mirli sendiri berlisensi MIT. Bobot setiap model punya lisensinya sendiri, ditampilkan sebelum diunduh, dan lisensi itulah yang menentukan apa yang boleh Anda lakukan dengan hasilnya.",
      },
      runsOn: {
        term: "Berjalan di",
        detail:
          "Komputer Anda sendiri. GPU NVIDIA memakai CUDA dan Apple silicon memakai Metal. Tanpa GPU yang didukung, aplikasi berjalan di CPU, dan satu klip butuh beberapa menit, bukan detik. Bisa dipakai offline setelah bobot model diunduh.",
      },
      runtime: {
        term: "Runtime",
        detail:
          "Setiap model berjalan lewat <link>audio.cpp</link>, runtime C++ native, jadi Python maupun CUDA toolkit tidak diperlukan.",
      },
      models: {
        term: "Model",
        detail:
          "{verified} sudah diverifikasi dari awal sampai akhir dan aktif secara default: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo, dan MiniMax Music 3. {optIn} lainnya bisa diaktifkan, 45 di antaranya text-to-speech.",
      },
      makes: {
        term: "Membuat",
        detail:
          "Efek suara dan ambience, instrumental, lagu dari lirik, ucapan, suara hasil kloning, konversi suara, dan pemisahan stem.",
      },
      install: {
        term: "Instalasi",
        detail:
          "Installer untuk Windows 10 dan 11 (x64) dan macOS (Apple silicon dan Intel). Linux x64 sebagai AppImage atau .deb, dan Docker untuk server tanpa layar.",
      },
      agents: {
        term: "Untuk agen",
        detail:
          "Server MCP dengan {tools} tool untuk Claude Code, Cursor, dan klien MCP lainnya, tiga skill agen (termasuk sound pass lengkap untuk game), dan HTTP API lokal.",
      },
      data: {
        term: "Data",
        detail:
          "Audio disimpan sebagai file WAV di ~/.soundbox, dan library-nya berupa satu file SQLite di sampingnya. Tidak ada yang dikirim ke mana pun.",
      },
    },
  },
  timings: {
    title: "Berapa lama satu kali generate",
    body: "Diukur di RTX 5080 (16 GB) dengan audio.cpp 0.9.2. Warm berarti model sudah dimuat. GPU yang lebih kecil akan lebih lambat, dan dengan CPU saja klip yang sama butuh beberapa menit.",
    request: "Permintaan",
    model: "Model",
    time: "Waktu",
    rows: {
      sfx: { what: "Efek suara 5 detik", time: "1,3 detik warm, 11,8 detik cold" },
      instrumental: { what: "Instrumental 10 detik", time: "8,0 detik" },
      song: { what: "Lagu berlirik 15 detik", time: "15 detik warm, 151 detik saat pertama dimuat" },
      orchestral: { what: "Musik orkestra 15 detik", time: "42 detik" },
    },
  },
  videos: {
    title: "Video",
    body: 'Pakai utuh atau dipotong untuk liputan tentang Mirli, dan pencantuman kredit sangat kami hargai. Setiap video berformat MP4 H.264 di bawah 10 MB, yang diterima X apa adanya. Di seri video “Hidupkan ___ Anda”, setiap suara dibuat di Mirli dari prompt yang tampil di layar.',
    vertical: "Vertikal",
    poster: "Poster",
    note: "Video “Tur 30 detik”, “Di balik layar”, dan “Agen dan MCP” diakhiri dengan alamat lama proyek, <old>{old}</old>, yang dialihkan ke <new>{new}</new>. Video “Di balik layar” dipotong di versi {version}, jadi label versinya lebih lama dari rilis saat ini.",
    items: {
      vibe: {
        title: "Tur 30 detik",
        goodFor: "Apa yang dibuat Mirli dan untuk siapa, diiringi lagu yang dibuat di Mirli.",
      },
      tech: {
        title: "Di balik layar",
        goodFor:
          "audio.cpp sebagai pengganti instalasi Python, berganti model, dan waktu render yang diukur. Cocok untuk audiens teknis.",
      },
      agents: {
        title: "Agen dan MCP",
        goodFor:
          "Sebuah agen meminta suara pintu dibanting lewat MCP dan menerima path ke file WAV. Cocok untuk liputan tentang tool coding AI.",
      },
      games: {
        title: "Hidupkan game Anda",
        goodFor: "Claude Code membuat enam suara dan memasangnya ke sebuah game Godot kecil.",
      },
      models3d: {
        title: "Hidupkan model 3D Anda",
        goodFor: "Makhluk Blender yang diam terbangun, berceloteh, dan mengaum.",
      },
      playlist: {
        title: "Hidupkan playlist Anda",
        goodFor:
          "Enam trek dari tiga model mengisi playlist kosong. Dua di antaranya lagu berlirik.",
      },
      hauntedHouse: {
        title: "Hidupkan rumah hantu Anda",
        goodFor: "Rumah hantu yang sunyi mendapat tujuh efek suara dan musik latar, untuk Halloween.",
      },
      gamesVertical: {
        title: "Hidupkan game Anda (vertikal)",
        goodFor: "Video yang sama, dipotong untuk Shorts, Reels, dan TikTok.",
      },
      playlistVertical: {
        title: "Hidupkan playlist Anda (vertikal)",
        goodFor: "Video yang sama, dipotong untuk Shorts, Reels, dan TikTok.",
      },
    },
  },
  stills: {
    title: "Tangkapan layar dan GIF",
    body: "Diambil dari aplikasi yang sedang berjalan dengan tema gelap. Klik salah satunya untuk file ukuran penuh.",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Studio Mirli: naskah yang dibagikan ke tiga suara, di atas timeline berisi narasi, dialog, musik latar, ambience, dan efek suara di lima jalur",
        caption: "Studio, dengan naskah yang dibagikan ke tiga suara di atas timeline.",
      },
      sfx: {
        alt: "Halaman SFX: penyusun prompt di samping sepuluh efek suara dengan lencana lisensi, model, dan durasinya",
        caption: "Halaman efek suara. Setiap hasil menyimpan prompt, model, dan seed-nya.",
      },
      music: {
        alt: "Halaman Music: formulir permintaan dengan model, lisensi, sakelar lirik, gaya, dan tempo, di samping tujuh trek hasil generate, salah satunya di pemutar",
        caption: "Halaman musik menerima prompt gaya atau lirik.",
      },
      models: {
        alt: "Halaman Models: paket Fast, Balanced, Quality, dan Max, masing-masing menyebut satu model untuk efek suara, musik, dan suara beserta ukurannya",
        caption: "Paket model menginstal masing-masing satu model untuk efek suara, musik, dan suara.",
      },
      agents: {
        alt: "Halaman Agents: jumlah panggilan hari ini, perintah koneksi untuk disalin, dan klien MCP yang sudah terhubung",
        caption: "Halaman agen mencantumkan setiap klien MCP yang sudah terhubung dan apa yang dipanggilnya.",
      },
      library: {
        alt: "Library Mirli: musik, efek suara, dan ucapan dalam satu daftar dengan lencana lisensi, model, dan durasi, di atas pemutar",
        caption: "Efek suara, musik, dan ucapan dalam satu library.",
      },
      voiceLab: {
        alt: "Voice Lab: suara tersimpan dalam bentuk kartu dan tabel, hasil kloning dari klip atau bawaan model, dengan jumlah pembacaan masing-masing",
        caption: "Suara tersimpan dan hasil kloning di Voice Lab.",
      },
      threeModels: {
        alt: "Prompt dan seed yang sama dirender oleh Stable Audio 3.0 Small Music, MiniMax Music 3, dan ACE-Step 1.5 Turbo, dengan waktu render yang diukur di RTX 5080",
        caption: "Prompt yang sama di tiga model musik, dengan waktu render.",
      },
      timings: {
        alt: "Waktu render model terverifikasi Mirli, diukur di RTX 5080",
        caption: "Waktu render yang diukur di RTX 5080.",
      },
      swapModels: {
        alt: "Mengganti model di balik sebuah prompt di Mirli",
        caption: "Mengganti model di balik sebuah prompt.",
      },
      noPython: {
        alt: "Instalasi Python yang biasa untuk satu model dicoret, diganti satu binary audio.cpp native",
        caption: "Satu binary native sebagai pengganti instalasi Python.",
      },
    },
  },
  brand: {
    title: "Logo, warna, dan huruf",
    body: "Logonya berupa huruf M yang digambar dengan satu goresan pena yang berawal dari gelombang suara, di atas ubin bersudut bulat. Pakai ubin yang cocok dengan latar Anda, dan mohon jangan mengubah warna atau menggambar ulang logonya.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Ubin Dusk", alt: "Logo Mirli, ubin Dusk" },
      paper: { label: "Ubin Paper", alt: "Logo Mirli, ubin Paper" },
    },
    colours: "Warna",
    colourUses: {
      dusk: "Latar tema gelap: abu-abu gelap yang hangat, tidak pernah hitam pekat.",
      paper: "Latar tema terang, dan warna teks di tema gelap.",
      ink: "Teks di atas Paper, logo, dan tombol.",
      chalk: "Label dan teks sekunder di tema gelap.",
      beak: "Tanda suara sedang berlangsung: playhead, model yang sedang berjalan. Berupa titik atau garis tipis, tidak pernah untuk teks.",
    },
    type: "Huruf",
    typeBody:
      "<display>Big Shoulders Display</display>, huruf poster yang ramping, hanya untuk logo, wordmark, dan judul halaman; <inter>Inter</inter> untuk antarmuka dan semua teks yang dibaca panjang; dan <courier>Courier Prime</courier> untuk label dan baris log di bawah setiap suara. Ketiganya gratis di bawah SIL Open Font License.",
  },
  links: {
    title: "Tautan",
    items: {
      source: "Kode sumber di GitHub",
      release: "Unduh rilis terbaru",
      docs: "Dokumentasi",
      sfx: "Sampel efek suara",
      music: "Sampel musik",
      models: "Model dan lisensi",
      mcp: "Server MCP",
    },
  },
  contact: {
    title: "Kontak",
    email:
      "Anthony Saviano adalah pendiri Mirli. Untuk wawancara, pertanyaan ulasan, atau file dalam format lain, kirim email ke <mail>{email}</mail>. Investor dan mitra bisa menghubungi <invest>{investorEmail}</invest>.",
    issue:
      "Untuk wawancara, pertanyaan ulasan, atau file dalam format lain, <issue>buka issue di GitHub</issue>.",
  },
};

export default press;
