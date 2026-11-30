import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Ücretsiz yapay zekâ müzik üretici: şarkılar ve enstrümantaller | Mirli",
    description:
      "Bir metin isteminden enstrümantal parçalar ve sözlü şarkılar yapın. Mirli ücretsiz ve açık kaynaklı bir yapay zekâ müzik üreticisidir. Amapiano ve drill'den orkestral ve chiptune'a kadar {count} parçayı dinleyin, her birinin arkasındaki istemi olduğu gibi kopyalayın.",
    breadcrumb: "Müzik",
    playlist: "Mirli ile yapılmış müzikler",
  },
  rail: {
    listen: "Dinle",
    learn: "Öğren",
    links: {
      featured: "Öne çıkanlar",
      trending: "Şu an popüler",
      instrumental: "Enstrümantal",
      vocal: "Sözlü şarkılar",
      "game-music": "Oyun müziği",
      artists: "Daha fazla örnek",
      "music-flow": "Bir parça nasıl yapılır",
      craft: "İstem nasıl yazılır",
      agents: "Ajanlar için",
      why: "Ücretsiz ve açık",
      faq: "Sorular",
    },
    cta: {
      title: "Kendinizinkini yapın",
      body: "Buradaki her istemi kopyalayabilir, düzenleyebilir ve yeniden üretebilirsiniz.",
      action: "Üreticiyi açın",
    },
  },
  player: {
    play: "{title} parçasını oynat",
    pause: "{title} parçasını duraklat",
    copyPrompt: "İstemi kopyala",
    copyCurrent: "Bu parçanın istemini kopyala",
  },
  kind: {
    sung: "sözlü",
    instrumental: "enstrümantal",
  },
  hero: {
    eyebrow: "Ücretsiz · Açık kaynak · Dinlenecek {count} parça",
    title: "Ücretsiz yapay zekâ müzik üretici",
    lede: "Bir parçayı anlatın, Mirli üretsin: bir stil isteminden enstrümantal bir parça ya da yazdığınız sözleri söyleyen tam bir şarkı. Suno'ya ücretsiz ve açık kaynaklı bir alternatiftir; hesap gerekmez, parça başına ücret yoktur.",
    body: "Bu sayfadaki her parça, onu üreten istemin tam hâliyle gelir. Oynat'a basın, istemi kopyalayın, enstrümanları ya da tempoyu değiştirin ve kendinizinkini yapın.",
    generate: "Kendiniz üretin",
    listen: "Önce dinleyin",
    featured: "Öne çıkanlar",
  },
  featured: {
    title: "Öne çıkanlar",
    lede: "Synthwave'den orkestral hibrite, sözlü power pop'a kadar kataloğun bir kesiti. Dinlemek için bir kapakta oynat'a basın ya da istemi ve sözleri okumak için açın.",
  },
  trending: {
    title: "Şu an popüler",
    lede: "Amapiano ve melodic drill'den corridos tumbados, hyperpop ve UK garage'a kadar güncel {count} sahne; her biri zaten tanıdığınız bir türde yirmi saniyelik bir kayıt.",
    note: "Tür listesi güncel sahnelerin bir anlık görüntüsüdür. Bu istemlerin hiçbiri bir sanatçının ya da plağın adını anmaz. Enstrümanları, ritimleri ve prodüksiyon tekniklerini anar; modeller de buna karşılık verir.",
  },
  instrumental: {
    title: "Enstrümantal müzik",
    lede: "Oyun, diyalog ve filmin altında durmak için yapılmış, Stable Audio 3.0 Small Music ile üretilmiş döngü ve müzik parçaları: toplam {count}. Her satır arkasındaki istemi gösterir; birini kopyalayıp enstrümanları, tempoyu ya da havayı değiştirebilirsiniz.",
  },
  vocal: {
    title: "Sözlü şarkılar",
    lede: "Şarkı sözlerini alıp söyleyen model ACE-Step'ten şarkılar: toplam {count}. Sözleri yazın, stili anlatın, gerisini o seslendirir. Her parça sayfası kaydın arkasındaki sözleri olduğu gibi gösterir.",
  },
  gameMusic: {
    title: "Oyun müziği",
    lede: "Ses efekti sayfalarından temalar, döngüler ve kısa müzik vuruşları: toplam {count}. 8-bit ve chiptune müzikler, boss temaları, fanfarlar ve koro parçaları. Her biri, kategorisinin diğer seslerinin bulunduğu örnek sayfasına bağlanır.",
  },
  artists: {
    title: "Daha fazla örnek",
    lede: "Her biri kendi tarzında yirmi parça daha. Birini dinlemek için oynat'a basın ya da istemini kopyalayıp kendi tarifinizi ekleyerek benzerini yapın.",
    sub: "Daha fazla örnek · {genre}",
    play: "{name}, imza parça",
    copy: "{name} persona istemini kopyala",
  },
  craft: {
    title: "Müzik için istem nasıl yazılır",
    lede: "Sonucu her şeyden çok üç alışkanlık değiştirir.",
    items: {
      instruments: {
        heading: "Enstrümanları ve nasıl çalındıklarını söyleyin",
        body: "“Destansı savaş müziği” modele seslendirecek hiçbir şey vermez. “Staccato kalın yaylı ostinato, bakır üflemeli vuruşları, ilk vuruşta taiko davulları” her partiyi ve nasıl çalındığını söyler; sonuç bir düzenleme olarak gelir. Partileri tek tek söylemek, saklayacağınız ilk kayıtla yeniden üreteceğiniz kayıt arasındaki en büyük farkı yaratır.",
      },
      tempo: {
        heading: "Tempoyu BPM olarak verin",
        body: "Bir BPM sayısı, “hızlı”, “sürükleyici” ve “yoğun” kelimelerinin hepsinden daha çok etki eder, çünkü modelin yorumlayacağı bir şey kalmaz. Ritim önemliyse her zaman verin (yarış müziği için 165, ağır bir blues için 68), sıfatları da tını için kullanın.",
      },
      lyrics: {
        heading: "Sözleri, üretime sığacak kadar kısa tutun",
        body: "ACE-Step söz bloğunu kelimesi kelimesine söyler ve 20 saniyelik bir üretimde birkaç dizeye yer vardır. Tam bir kıta verirseniz heceleri aceleye getirir ya da sonunu sessizce atlar. [verse] ya da [chorus] etiketli, tekrar eden iki ya da dört kısa dize kullanın. Ses tarifini isteme yazın: söz alanı yalnızca söylenecek kelimeler olarak okunur.",
      },
    },
  },
  agents: {
    title: "Film müziğini bir ajan yazsın",
    mcp: "Mirli bir MCP sunucusu çalıştırır; böylece bir kodlama ajanı müziği sizin yaptığınız gibi yapabilir. Bir istemle (parça sözlü olacaksa bir söz bloğuyla da) <code>soundbox.generate</code> aracını çağırır ve doğrudan bir oyuna, videoya ya da uygulamaya koyabileceği bir WAV dosyasının yolunu geri alır.",
    api: "Bu sayfadaki her parça, o sunucunun üzerine kurulu olduğu HTTP API ile üretildi; yani duyduğunuz şey bir ajanın yapabileceği şeydir.",
    connect: "Bir ajan bağlayın",
    reference: "API ve MCP başvurusu",
  },
  why: {
    title: "Ücretsiz, açık kaynak ve tamamen sizin",
    free: "Mirli MIT lisanslı ve ücretsizdir. Hesap, API anahtarı ya da parça başına ücret yoktur ve ürettikleriniz üzerinde kendine ait hiçbir şart koymaz.",
    local:
      "Müzik modelleri açık ağırlıklıdır ve kendi bilgisayarınızda çalışır; istemleriniz de parçalarınız da sizde kalır ve ağırlıklar indirildikten sonra ağ bağlantısı kapalıyken de çalışmaya devam eder.",
    terms:
      "Her parça onu üreten modelin adını verir, çünkü ticari kullanım şartlarını model belirler. Sözlü parçalar MIT lisanslı ACE-Step'i kullanır. Enstrümantaller Stable Audio 3.0 Small Music'i kullanır; yıllık geliri 1 milyon USD'nin altında olanlar için ticari kullanımı ücretsizdir. <terms>Tüm modellerin şartlarını okuyun</terms>.",
  },
  faq: {
    title: "Sorular",
    items: {
      commercial: {
        question: "Bu müziği ticari bir oyunda ya da videoda kullanabilir miyim?",
        answer:
          "Parçayı hangi modelin ürettiğine bağlı; her satırda model adı yazar. Enstrümantaller Stability AI Community License kapsamındaki Stable Audio 3.0 Small Music'ten gelir: yıllık geliri 1 milyon USD'nin altında olanlar için ticari kullanım ücretsizdir, üstünde Enterprise lisansı gerekir. Sözlü parçalar, LICENSE dosyası MIT olan ACE-Step 1.5'ten gelir: ticari kullanıma eşik olmadan izin verilir. Oyun müziği aynı MIT lisansıyla ACE-Step 1.5 XL Turbo'dan gelir (fragman korosu ACE-Step 1.5 Turbo'dan). Mirli'nin kendisi MIT'dir ve ürettikleriniz üzerinde hiçbir şart koymaz.",
      },
      length: {
        question: "Üretilen bir parça ne kadar uzun olabilir?",
        answer:
          "Stable Audio 3.0 Small Music tek seferde 120 saniyeye, ACE-Step 60 saniyeye kadar üretir. Katalogdaki parçalar yaklaşık 20 saniyedir; oyun müziği ise döngü ya da müzik parçası uzunluğunda, 8 ile 30 saniye arasındadır. Sınırdan uzun bir şey için bölümler üretip onları düzenleyin.",
      },
      vocals: {
        question: "Vokalli müzik için hangi modeli kullanmalıyım?",
        answer:
          "ACE-Step. Stable Audio'nun vokal yolu yoktur ve kelimeleri söyleyemez; ondan nakarat isterseniz sesin olacağı yerde bir melodi hattı olan enstrümantal bir parça alırsınız. ACE-Step ayrı bir söz alanı alır ve sözleri kelimesi kelimesine söyler; istem ise türü ve enstrümantasyonu belirler.",
      },
      cloud: {
        question: "Bu bulutta mı çalışıyor?",
        answer:
          "Hayır. Her iki model de kendi bilgisayarınızda, yerel bir ikili dosya olan audio.cpp üzerinden, kuantize GGUF ağırlıklarla çalışır. Python yığını, hesap, API anahtarı ya da parça başına ücret yoktur. Ağırlıklar indirildikten sonra ağ bağlantısı kapalıyken de çalışır. Bu sayfadaki parçalar bu şekilde, tek bir masaüstü GPU'sunda üretildi.",
      },
      durations: {
        question: "Süreler neden istenen süreyle eşleşmiyor?",
        answer:
          "Buradaki her parça için 20 saniye istendi ve sonuçlar 10,7 ile 20,0 saniye arasında geldi. Difüzyon ses modelleri, saniyeye yalnızca yaklaşık olarak karşılık gelen bir latent uzunluğa göre üretir; yani istenen süre bir hedeftir. Tam bir uzunluğa ihtiyacınız varsa gerekenden uzun üretip kırpın.",
      },
      agents: {
        question: "Bunları benim yerime bir ajan üretebilir mi?",
        answer:
          "Evet. Mirli bir MCP sunucusu sunar; böylece bir kodlama ajanı bir istem ve bir söz bloğuyla soundbox.generate aracını çağırıp projeye koyabileceği bir WAV dosyasının mutlak yolunu geri alabilir. Bu sayfadaki her parça, o sunucunun üzerine kurulu olduğu HTTP API ile üretildi.",
      },
    },
  },
  related: {
    title: "İlgili koleksiyonlar",
    lede: "Daha fazla oyun müziği ve kataloğun geri kalanı.",
    links: {
      "8bit": "8-bit arka plan müziği",
      chiptune: "Chiptune müzik",
      sfx: "Tüm ses efekti koleksiyonları",
      models: "Mirli'nin çalıştırdığı modeller",
    },
  },
  footer:
    "Bu sayfada gerçek bir sanatçı, yayın ya da plak yer almıyor. Sesler her parçada adı geçen modellerle yapıldı ve web için MP3'e dönüştürüldü; her dosya eksiksiz iner. <github>GitHub'da Mirli</github>.",
};

export default music;
