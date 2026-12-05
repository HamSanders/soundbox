import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Server MCP untuk membuat suara secara lokal | Mirli",
    description:
      "Hubungkan Claude Code, Claude Desktop, Cursor, atau klien MCP apa pun ke Mirli dalam satu baris. Efek suara, musik, dan ucapan dibuat di GPU Anda sendiri dan dikembalikan sebagai path file absolut. Tanpa kunci API, tanpa akun, tanpa tagihan per generate.",
    imageAlt: "Satu perintah yang menghubungkan Claude Code ke server MCP Mirli",
  },
  hero: {
    eyebrow: "Server MCP",
    title: "Beri agen Anda sebuah studio suara",
    lede: "Efek suara, musik, dan ucapan, dibuat di komputer Anda sendiri dan diserahkan kembali sebagai path file yang bisa dipakai agen Anda. Satu baris sudah cukup untuk menghubungkan Claude, Cursor, VS Code, Codex, atau klien MCP apa pun.",
    facts: {
      noKey: "Tanpa kunci API atau akun",
      free: "Gratis per generate",
      gpu: "Berjalan di GPU Anda",
      paths: "Mengembalikan path file",
    },
    download: "Unduh Mirli",
    reference: "Referensi tool",
    running:
      "Mirli harus dalam keadaan berjalan: servernya ada di dalam aplikasi, di <code>127.0.0.1:17494</code>. Tidak ada yang keluar dari komputer Anda.",
  },
  setup: {
    title: "Siapkan klien Anda",
    intro:
      "Instal dan jalankan Mirli terlebih dahulu (<install>panduan instalasi</install> menjelaskan cara mengunduh bobot model). Tidak ada daemon terpisah: jika aplikasi berjalan, server juga aktif. Lalu pilih klien Anda. Setiap entri sudah dicek terhadap dokumentasi MCP resmi vendornya, yang ditautkan di bagian bawah masing-masing.",
    then: "Lalu minta suara dengan bahasa sehari-hari, misalnya: “{prompt}”",
  },
  path: {
    title: "Yang dikembalikan adalah path",
    body: "Setiap hasil dari <code>soundbox.generate</code> membawa path absolut ke file WAV di disk Anda. Agen tidak perlu mendekode base64, tidak ada URL bertanda tangan yang kedaluwarsa, dan tidak ada id yang harus ditukar dengan data di panggilan kedua. Langkah berikutnya hanyalah pekerjaan shell biasa:",
    copy: "Salin contoh ffmpeg",
    why: "Ini bisa terjadi karena agen dan Mirli berjalan di komputer yang sama dan berbagi sistem file.",
  },
  example: {
    title: "Contoh nyata",
    intro: "Satu giliran dengan satu panggilan tool, menghasilkan satu file, seperti yang tampil di chat agen Anda.",
    hear: "Dengarkan pintu seperti itu",
    caption:
      "Langkah kedua hanyalah perintah copy biasa di shell, karena langkah pertama mengembalikan path di disk yang sama. Kalimat chat ditulis untuk ilustrasi ini; panggilan dan bentuk hasilnya nyata.",
    longer: "Untuk sesi yang lebih panjang, lihat <post>Claude Code membuat enam suara untuk game Godot</post>, lengkap dengan panggilan aslinya, jingle yang gagal, dan pengulangannya.",
  },
  skills: {
    title: "Skill",
    body: "Mirli juga menyertakan tiga skill agen. Satu membuat efek suara tunggal, satu menulis dan menyuarakan adegan dan cerita, dan satu lagi mengerjakan sound pass lengkap: membaca kode game, menentukan setiap suara yang dibutuhkan, membuatnya, lalu memasangnya. Pasang dari halaman Agents di aplikasi, atau dengan <code>soundbox skills install</code>, dan Claude Code akan memakainya. Cursor dan Codex memakai skill yang sama. <docs>Cara kerja skill</docs>.",
  },
  tools: {
    title: "Tool yang didapat agen Anda",
    intro:
      "Ada {tools} tool, dalam {groups} kelompok. Argumen, nilai default, dan bentuk hasilnya ada di <reference>referensi tool</reference>.",
    slow: "lambat",
    destructive: "destruktif",
    groups: {
      sounds: {
        title: "Suara",
        intro:
          "Buat efek suara dan temukan lagi. Setiap hasil berupa suara membawa path absolut ke file WAV di komputer ini, jadi agen bisa langsung memakai tool file biasanya dari situ.",
      },
      voices: {
        title: "Ucapan",
        intro:
          "Kata-kata yang diucapkan punya jalur tersendiri: soundbox.generate tidak akan mengucapkannya. speak untuk pembacaan sekali jalan. Taruh apa pun yang ingin disimpan dan diolah ulang di dalam story.",
      },
      stories: {
        title: "Story",
        intro:
          "Story adalah naskah yang tersimpan. Setiap baris punya posisi waktu, bisa dibaca ulang sendiri-sendiri, dan tetap ada setelah percakapan yang membuatnya selesai.",
      },
      arrangement: {
        title: "Aransemen",
        intro:
          "Timeline di balik story: di jalur mana sebuah klip berada, seberapa keras suaranya, dan apa yang ditampilkan studio saat Anda membukanya.",
      },
      studio: {
        title: "Studio yang terbuka",
        intro:
          "Studio seperti yang sedang dilihat pengguna saat ini: playhead, pilihan, dan panel. Edit dilakukan lewat kontrol studio itu sendiri, jadi setiap edit masuk ke riwayat undo mereka. Membutuhkan studio yang terbuka di aplikasi.",
      },
      audiobooks: {
        title: "Buku audio",
        intro:
          "Sebuah buku terdiri dari bab, dan setiap bab adalah sebuah cerita. Impor naskah, rapikan teks dan babnya, tentukan pemeran, perbaiki pelafalan, suarakan, tambahkan musik di bawahnya, lalu master dan ekspor, semuanya dari agen. Buku yang dihapus masuk ke tempat sampah.",
      },
    },
  },
  models: {
    title: "Model yang bisa dijangkau",
    intro:
      "Mirli menjalankan model open-weight secara lokal dan tidak melatih modelnya sendiri. Lisensi setiap model ditampilkan sebelum Anda mengunduhnya. Hasilnya milik Anda, dan ketentuan model mengatur apa yang boleh Anda lakukan dengannya. <code>list_models</code> melaporkan hal yang sama sebagai <code>commercial_use</code>, jadi agen bisa mengeceknya sebelum membuat sesuatu.",
    licence: {
      yes: "Komersial OK",
      conditional: "Komersial (bersyarat)",
      no: "Nonkomersial",
      unknown: "Lisensi belum dipastikan",
    },
  },
  faq: {
    title: "Pertanyaan",
    setup: "Siapkan klien Anda",
    reference: "Baca referensi tool",
    items: {
      what: {
        question: "Apa itu MCP?",
        answer:
          "Model Context Protocol adalah standar terbuka untuk memberi agen AI tool yang bisa dipanggilnya. Mirli menjalankan server MCP di dalam prosesnya sendiri, jadi agen yang terhubung bisa membuat efek suara, musik, dan ucapan, serta menyusunnya, tanpa Anda harus meninggalkan percakapan yang sedang berlangsung.",
      },
      clients: {
        question: "Klien apa saja yang bisa dipakai?",
        answer:
          "Apa pun yang mendukung MCP. Claude Code, Codex, Devin, dan opencode menerima URL lewat satu perintah; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue, dan Antigravity menerimanya lewat file konfigurasi, dan Cursor, VS Code, Goose, serta LM Studio juga punya tautan instalasi sekali klik. Claude Desktop hanya menjalankan server stdio dari konfigurasinya, jadi terhubung lewat jembatan mcp-remote. Bagian penyiapan di halaman ini berisi langkah persis untuk masing-masing.",
      },
      key: {
        question: "Apakah saya perlu kunci API?",
        answer:
          "Tidak. Tidak ada kunci dan tidak ada akun, karena tidak ada autentikasi dan tidak ada cloud: server mendengarkan di 127.0.0.1 dan agen berjalan di komputer yang sama. Lewat HTTP, tidak ada yang perlu diinstal di sisi agen.",
      },
      cost: {
        question: "Berapa biaya per generate?",
        answer:
          "Gratis. Proses generate berjalan di GPU Anda sendiri dengan model open-weight yang sudah Anda unduh, jadi tidak ada tagihan per detik dan tidak ada langganan untuk akses model. Mirli sendiri berlisensi MIT.",
      },
      time: {
        question: "Berapa lama satu kali generate?",
        answer:
          "Beberapa detik sampai satu menit, tergantung model dan panjang klip. Panggilan tool menunggu sampai audio ditulis ke disk, jadi agen menerima file yang sudah jadi dan tidak perlu memantau id job.",
      },
      commercial: {
        question: "Bolehkah hasilnya dipakai secara komersial?",
        answer:
          "Tergantung modelnya. Lisensi setiap model tercantum di halamannya, dan tool list_models melaporkan commercial_use sebagai yes, no, atau conditional, jadi agen yang mengerjakan proyek komersial bisa mengeceknya sebelum membuat sesuatu.",
      },
      leaves: {
        question: "Apakah ada yang keluar dari komputer saya?",
        answer:
          "Tidak. Bobot model ada di disk Anda, inferensi berjalan di komputer Anda, dan file WAV ditulis ke sistem file Anda.",
      },
      ownAgent: {
        question: "Bisakah dipakai dengan agen buatan saya sendiri?",
        answer:
          "Bisa. Klien MCP apa pun bisa terhubung lewat HTTP dengan URL yang sama; tidak ada bagian server yang khusus untuk Claude. Jika ingin melewati MCP, panggil HTTP API yang disediakan oleh server lokal yang sama.",
      },
      open: {
        question: "Apakah aplikasinya harus tetap terbuka?",
        answer:
          "Ya. Server MCP berjalan di dalam proses utama Mirli, jadi tidak ada daemon terpisah yang perlu dijalankan. Jika aplikasi berjalan, tool tersedia. Jika tidak, tool mengembalikan error yang jelas tindak lanjutnya; tool tidak menjalankan salinan kedua yang akan berebut GPU.",
      },
    },
  },
  clients: {
    picker: "Klien MCP",
    formerlyTitle: "{name} (dulu {formerly})",
    serverUrl: "URL server",
    copyUrl: "Salin URL server MCP",
    fullSetup: "Penyiapan lengkap {name}",
    needsNode: "Membutuhkan Node.js untuk jembatan stdio",
    formerly: "dulu {formerly}",
    http: "terhubung langsung lewat HTTP",
    bridge: "terhubung lewat jembatan stdio",
    configLives: "Lokasi file konfigurasi",
    checkWorked: "Cek apakah berhasil",
    clientList: "Daftar klien MCP",
    vendorDocs: "Dokumentasi MCP {name}",
  },
};

export default mcp;
