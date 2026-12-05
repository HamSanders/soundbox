import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Yerel ses üretimi için MCP sunucusu | Mirli",
    description:
      "Claude Code, Claude Desktop, Cursor ya da herhangi bir MCP istemcisini tek satırla Mirli'ye bağlayın. Ses efektleri, müzik ve konuşma kendi GPU'nuzda üretilir ve mutlak dosya yolları olarak döner. API anahtarı yok, hesap yok, üretim başına ücret yok.",
    imageAlt: "Claude Code'u Mirli'nin MCP sunucusuna bağlayan tek komut",
  },
  hero: {
    eyebrow: "MCP sunucusu",
    title: "Ajanınıza bir ses stüdyosu verin",
    lede: "Ses efektleri, müzik ve konuşma; kendi bilgisayarınızda üretilir ve ajanınızın kullanabileceği dosya yolları olarak teslim edilir. Claude, Cursor, VS Code, Codex ya da herhangi bir MCP istemcisini tek satır bağlar.",
    facts: {
      noKey: "API anahtarı ya da hesap yok",
      free: "Üretim başına ücretsiz",
      gpu: "GPU'nuzda çalışır",
      paths: "Dosya yolu döndürür",
    },
    download: "Mirli'yi indirin",
    reference: "Araç başvurusu",
    running:
      "Mirli'nin çalışıyor olması gerekir: sunucu uygulamanın içinde, <code>127.0.0.1:17494</code> adresinde yaşar. Bilgisayarınızdan hiçbir şey dışarı çıkmaz.",
  },
  setup: {
    title: "İstemcinizi kurun",
    intro:
      "Önce Mirli'yi kurup başlatın (<install>kurulum rehberi</install> model ağırlıklarının indirilmesini de anlatır). Ayrı bir arka plan hizmeti yoktur: uygulama çalışıyorsa sunucu da açıktır. Sonra istemcinizi seçin. Her kayıt, o üreticinin kendi MCP belgelerine göre kontrol edildi; bağlantıları her birinin altında.",
    then: "Sonra sade bir dille bir ses isteyin, örneğin: “{prompt}”",
  },
  path: {
    title: "Geri gelen şey bir dosya yolu",
    body: "<code>soundbox.generate</code> aracından gelen her sonuç, diskinizdeki bir WAV dosyasının mutlak yolunu taşır. Ajanın çözmesi gereken bir base64 verisi, süresi dolan imzalı bir URL ya da ikinci bir çağrıda baytlarla değiştirilecek bir kimlik yoktur. Bir sonraki adımı sıradan bir kabuk işidir:",
    copy: "ffmpeg örneğini kopyala",
    why: "Bu, ajan ile Mirli aynı bilgisayarda çalıştığı ve aynı dosya sistemini paylaştığı için işe yarar.",
  },
  example: {
    title: "Uygulamalı bir örnek",
    intro: "Ajanınızın sohbetinde göründüğü hâliyle: tek bir tur, tek bir araç çağrısı, tek bir dosya.",
    hear: "Benzer bir kapı sesini dinleyin",
    caption:
      "İkinci adım sıradan bir kabuk kopyalama işlemidir, çünkü ilk adım aynı diskte bir yol döndürdü. Sohbet metni bu örnek için yazıldı; çağrı ve sonucunun biçimi gerçektir.",
    longer: "Daha uzun bir çalışma için <post>Claude Code'un bir Godot oyunu için altı ses yapışına</post> bakın; gerçek çağrılar, başarısız olan bir jingle ve yeniden çekimi de orada.",
  },
  skills: {
    title: "Beceriler",
    body: "Mirli ayrıca üç ajan becerisiyle gelir. Biri tek tek ses efektleri yapar, biri sahneler ve hikâyeler yazıp seslendirir, biri de tam bir ses geçişi yapar: oyunun kodunu okur, gereken her sesi belirler, onları üretir ve yerine bağlar. Uygulamanın Agents sayfasından ya da <code>soundbox skills install</code> ile kurun, Claude Code onları kullanmaya başlar. Cursor ve Codex aynı becerileri kabul eder. <docs>Beceriler nasıl çalışır</docs>.",
  },
  tools: {
    title: "Ajanınızın aldığı araçlar",
    intro:
      "{groups} grupta toplam {tools} araç. Argümanlar, varsayılanlar ve dönüş biçimleri <reference>araç başvurusunda</reference>.",
    slow: "yavaş",
    destructive: "yıkıcı",
    groups: {
      sounds: {
        title: "Sesler",
        intro:
          "Bir ses efekti yapın ve sonra yeniden bulun. Ses türündeki her sonuç bu bilgisayardaki bir WAV dosyasının mutlak yolunu taşır; ajan oradan sonra sıradan dosya araçlarını kullanabilir.",
      },
      voices: {
        title: "Konuşma",
        intro:
          "Konuşulan kelimeler ayrı bir yoldan gider: soundbox.generate onları söylemez. speak tek seferlik okumadır. Saklamak ve üzerinde yeniden çalışmak istediğiniz her şeyi bir hikâyeye koyun.",
      },
      stories: {
        title: "Hikâyeler",
        intro:
          "Hikâye kalıcı bir senaryodur. Her satırın zamanda bir konumu vardır, tek başına yeniden okunabilir ve onu oluşturan sohbet bittikten sonra da kalır.",
      },
      arrangement: {
        title: "Düzenleme",
        intro:
          "Bir hikâyenin altındaki zaman çizelgesi: bir klibin hangi kanalda olduğu, ne kadar yüksek sesli olduğu ve açtığınızda stüdyonun ne gösterdiği.",
      },
      studio: {
        title: "Açık stüdyo",
        intro:
          "Stüdyo, kişinin şu anda gördüğü hâliyle: oynatma imleci, seçim, paneller. Düzenlemeler stüdyonun kendi kontrollerinden geçer, böylece her biri kişinin geri alma geçmişine girer. Uygulamada açık bir stüdyo gerekir.",
      },
      audiobooks: {
        title: "Sesli kitaplar",
        intro:
          "Bir kitap bölümlerden oluşur ve her bölüm bir hikâyedir. Bir taslağı içe aktarın, metnini ve bölümlerini düzenleyin, rolleri dağıtın, telaffuzları düzeltin, seslendirin, altına müzik koyun, ardından mastering yapıp dışa aktarın; hepsi bir ajandan. Silinen kitap çöp kutusuna gider.",
      },
    },
  },
  models: {
    title: "Ulaştığı modeller",
    intro:
      "Mirli açık ağırlıklı modelleri yerelde çalıştırır ve kendi modelini eğitmez. Her modelin lisansı indirmeden önce gösterilir. Çıktı sizindir; onunla neler yapabileceğinizi modelin şartları belirler. <code>list_models</code> aynı bilgiyi <code>commercial_use</code> olarak bildirir; böylece bir ajan üretmeden önce kontrol edebilir.",
    licence: {
      yes: "Ticari kullanılabilir",
      conditional: "Ticari (koşullu)",
      no: "Ticari değil",
      unknown: "Lisans teyit edilmedi",
    },
  },
  faq: {
    title: "Sorular",
    setup: "İstemcinizi kurun",
    reference: "Araç başvurusunu okuyun",
    items: {
      what: {
        question: "MCP nedir?",
        answer:
          "Model Context Protocol, bir yapay zekâ ajanına çağırabileceği araçlar vermek için açık bir standarttır. Mirli kendi süreci içinde bir MCP sunucusu çalıştırır; böylece ona bağlı bir ajan, siz bulunduğunuz sohbetten çıkmadan ses efektleri, müzik ve konuşma üretebilir ve bunları düzenleyebilir.",
      },
      clients: {
        question: "Hangi istemcilerle çalışır?",
        answer:
          "MCP konuşan her şeyle. Claude Code, Codex, Devin ve opencode URL'yi tek bir komutla alır; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue ve Antigravity bir yapılandırma dosyasında alır, Cursor, VS Code, Goose ve LM Studio'nun ayrıca tek tıkla kurulum bağlantıları vardır. Claude Desktop yapılandırmasından yalnızca stdio sunucularını çalıştırır, bu yüzden mcp-remote köprüsü üzerinden bağlanır. Bu sayfadaki kurulum bölümünde her biri için adımlar tek tek yazıyor.",
      },
      key: {
        question: "API anahtarı gerekir mi?",
        answer:
          "Hayır. Anahtar da hesap da yoktur, çünkü kimlik doğrulama da bulut da yoktur: sunucu 127.0.0.1 üzerinde dinler ve ajan aynı bilgisayarda çalışır. HTTP üzerinden bağlanırken ajan tarafında kurulacak bir şey yoktur.",
      },
      cost: {
        question: "Üretim başına maliyeti nedir?",
        answer:
          "Hiçbir şey. Üretim, indirdiğiniz açık ağırlıklı modellerle kendi GPU'nuzda yapılır; saniye başına ücret ya da model erişimi için abonelik yoktur. Mirli'nin kendisi MIT lisanslıdır.",
      },
      time: {
        question: "Bir üretim ne kadar sürer?",
        answer:
          "Modele ve klibin uzunluğuna göre birkaç saniye ile bir dakika arası. Araç çağrısı ses diske yazılana kadar bekler; böylece ajan bitmiş bir dosya alır ve sorgulaması gereken bir iş kimliği olmaz.",
      },
      commercial: {
        question: "Çıktıyı ticari olarak kullanabilir miyim?",
        answer:
          "Modele bağlı. Her modelin lisansı kendi sayfasında yazar ve list_models aracı commercial_use alanını yes, no ya da conditional olarak bildirir; böylece ticari bir iş üzerinde çalışan bir ajan üretmeden önce kontrol edebilir.",
      },
      leaves: {
        question: "Bilgisayarımdan dışarı bir şey çıkıyor mu?",
        answer:
          "Hayır. Ağırlıklar diskinizde, çıkarım bilgisayarınızda çalışır ve WAV dosyası sizin dosya sisteminize yazılır.",
      },
      ownAgent: {
        question: "Kendi ajanımla kullanabilir miyim?",
        answer:
          "Evet. Her MCP istemcisi aynı URL ile HTTP üzerinden bağlanabilir; sunucuda Claude'a özgü hiçbir şey yoktur. MCP'yi atlamak isterseniz aynı yerel sunucunun sunduğu HTTP API'yi çağırın.",
      },
      open: {
        question: "Uygulamayı açık tutmam gerekir mi?",
        answer:
          "Evet. MCP sunucusu ana Mirli sürecinin içinde çalışır, bu yüzden ayrıca başlatılacak bir arka plan hizmeti yoktur. Uygulama çalışıyorsa araçlar kullanılabilir. Çalışmıyorsa araçlar ne yapılması gerektiğini söyleyen bir hata döndürür; GPU için yarışacak ikinci bir kopya başlatmazlar.",
      },
    },
  },
  clients: {
    picker: "MCP istemcisi",
    formerlyTitle: "{name} (eski adıyla {formerly})",
    serverUrl: "Sunucu URL'si",
    copyUrl: "MCP sunucusu URL'sini kopyala",
    fullSetup: "{name} için tam kurulum",
    needsNode: "stdio köprüsü için Node.js gerekir",
    formerly: "eski adıyla {formerly}",
    http: "doğrudan HTTP üzerinden bağlanır",
    bridge: "bir stdio köprüsü üzerinden bağlanır",
    configLives: "Yapılandırmanın yeri",
    checkWorked: "Çalıştığını kontrol edin",
    clientList: "MCP istemci listesi",
    vendorDocs: "{name} MCP belgeleri",
  },
};

export default mcp;
