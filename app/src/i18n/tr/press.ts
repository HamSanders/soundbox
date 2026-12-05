import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Basın kiti | Mirli",
    description:
      "Mirli'yi haberleştirenler için alıntılanabilir tanımlar, bir bilgi sayfası ve indirilebilir videolar, ekran görüntüleri ve logolar. Mirli, kendi bilgisayarınızda ses efektleri, müzik ve konuşma üreten ücretsiz bir uygulamadır.",
    imageAlt: "Mirli basın kiti",
  },
  hero: {
    eyebrow: "Basın kiti",
    title: "Mirli hakkında yazan ya da çekim yapan herkes için",
    lede: "Bu sayfadaki her şeyi Mirli'yle ilgili haberlerde ücretsiz kullanabilirsiniz; kaynak belirtirseniz seviniriz. Sayılar README'den, model kataloğundan ve tek bir bilgisayarda ölçülen çalıştırmalardan geliyor; aşağıdaki her dosya doğrudan iner.",
    videos: "Videolar",
    contact: "İletişim",
  },
  describe: {
    title: "Tek cümlede",
    body: "Bunlardan birini olduğu gibi alıntılayın. Mirli büyük M ile, tek kelime olarak yazılır. Eski adı Soundbox'tı ve GitHub deposu hâlâ bu adı taşıyor.",
    copy: "Kopyala",
    line: {
      label: "Tek cümle",
      copyLabel: "Tek cümleyi kopyala",
      text: "Mirli, açık ağırlıklı yapay zekâ modelleriyle kendi bilgisayarınızda ses efektleri, müzik ve konuşma üreten, hesap gerektirmeyen ve hiçbir şey yüklemeyen ücretsiz, açık kaynaklı bir uygulamadır.",
    },
    paragraph: {
      label: "Tek paragraf",
      copyLabel: "Tek paragrafı kopyala",
      text: "Mirli, kendi bilgisayarınızda ses efektleri, müzik, sözlü şarkılar ve konuşma üreten, Windows ve macOS için ücretsiz, MIT lisanslı bir uygulamadır. Açık ağırlıklı modelleri bir C++ çalışma ortamı olan audio.cpp ile çalıştırır, bu yüzden kurulacak Python yoktur. Hiçbir şey yüklenmez ve hesap gerekmez. Dört model baştan sona doğrulanmış ve varsayılan olarak açıktır; çoğu metin okuma modeli olan {optIn} model daha açılabilir ve her biri indirilmeden önce lisansını gösterir. Model yüklendikten sonra RTX 5080'de beş saniyelik bir ses efekti 1,3 saniye sürer. Klipler çok kanallı bir zaman çizelgesinde düzenlenebilir ve yerleşik bir MCP sunucusu, Claude Code ve Cursor gibi kodlama ajanlarının ses üretip bunları bir projeye kaydetmesini sağlar.",
    },
  },
  facts: {
    title: "Bilgi sayfası",
    items: {
      price: { term: "Fiyat", detail: "Ücretsiz; abonelik, kredi ya da hesap yok." },
      licence: {
        term: "Lisans",
        detail:
          "Mirli'nin kendisi MIT'dir. Her modelin ağırlıklarının kendi lisansı vardır, indirmeden önce gösterilir ve çıktıyla neler yapabileceğinize o lisans karar verir.",
      },
      runsOn: {
        term: "Nerede çalışır",
        detail:
          "Kendi bilgisayarınızda. NVIDIA GPU'lar CUDA, Apple silicon ise Metal kullanır. Desteklenen bir GPU yoksa CPU'da çalışır; orada bir klip saniyeler yerine dakikalar sürer. Ağırlıklar indirildikten sonra çevrimdışı çalışır.",
      },
      runtime: {
        term: "Çalışma ortamı",
        detail:
          "Her model, yerel bir C++ çalışma ortamı olan <link>audio.cpp</link> ile çalışır; bu yüzden ne Python ne de CUDA araç seti gerekir.",
      },
      models: {
        term: "Modeller",
        detail:
          "Baştan sona doğrulanmış ve varsayılan olarak açık {verified} model: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo ve MiniMax Music 3. {optIn} model daha açılabilir; bunların 45'i metin okuma modelidir.",
      },
      makes: {
        term: "Neler üretir",
        detail:
          "Ses efektleri ve ortam sesleri, enstrümantal parçalar, şarkı sözlerinden şarkılar, konuşma, klonlanmış sesler, ses dönüştürme ve stem ayırma.",
      },
      install: {
        term: "Kurulum",
        detail:
          "Windows 10 ve 11 (x64) ile macOS (Apple silicon ve Intel) için yükleyiciler. Linux x64 için AppImage veya .deb, ekransız bir sunucu için Docker.",
      },
      agents: {
        term: "Ajanlar için",
        detail:
          "Claude Code, Cursor ve diğer tüm MCP istemcileri için {tools} araçlı bir MCP sunucusu, üç ajan becerisi (bir oyunun tüm ses geçişi dahil) ve yerel bir HTTP API.",
      },
      data: {
        term: "Veriler",
        detail:
          "Sesler ~/.soundbox altında WAV dosyaları olarak kaydedilir; kitaplık da yanlarında tek bir SQLite dosyasıdır. Hiçbir yere hiçbir şey gönderilmez.",
      },
    },
  },
  timings: {
    title: "Bir üretim ne kadar sürer",
    body: "audio.cpp 0.9.2 ile bir RTX 5080 (16 GB) üzerinde ölçüldü. Sıcak, modelin zaten yüklü olduğu anlamına gelir. Daha küçük bir GPU daha yavaştır; yalnızca CPU'da aynı klip dakikalar sürer.",
    request: "İstek",
    model: "Model",
    time: "Süre",
    rows: {
      sfx: { what: "5 sn ses efekti", time: "sıcak 1,3 sn, soğuk 11,8 sn" },
      instrumental: { what: "10 sn enstrümantal", time: "8,0 sn" },
      song: { what: "15 sn sözlü şarkı", time: "sıcak 15 sn, ilk yüklemede 151 sn" },
      orchestral: { what: "15 sn orkestral parça", time: "42 sn" },
    },
  },
  videos: {
    title: "Videolar",
    body: "Mirli'yle ilgili haberlerde tamamını ya da kısaltılmış hâlini kullanın; kaynak belirtirseniz seviniriz. Her biri 10 MB'nin altında, X'in olduğu gibi kabul ettiği bir H.264 MP4 dosyasıdır. “___ hayat verin” videolarındaki her ses, ekranda gösterilen istemle Mirli'de üretildi.",
    vertical: "Dikey",
    poster: "Poster",
    note: "Tur, perde arkası ve ajanlar videoları projenin önceki adresiyle, <old>{old}</old> ile biter; bu adres <new>{new}</new> adresine yönlendirir. Perde arkası videosu {version} sürümünde kurgulandı, bu yüzden içindeki sürüm etiketi güncel sürümden eskidir.",
    items: {
      vibe: {
        title: "30 saniyelik tur",
        goodFor: "Mirli'nin neler ürettiği ve kimin için olduğu; içinde üretilmiş bir şarkı eşliğinde kurgulandı.",
      },
      tech: {
        title: "Perde arkası",
        goodFor:
          "Python kurulumu yerine audio.cpp, model değiştirme ve ölçülmüş üretim süreleri. Teknik bir kitleye uygun.",
      },
      agents: {
        title: "Ajanlar ve MCP",
        goodFor:
          "Bir ajan MCP üzerinden bir kapı çarpma sesi ister ve bir WAV dosyasının yolunu geri alır. Yapay zekâ kodlama araçlarıyla ilgili haberlere uygun.",
      },
      games: {
        title: "Oyunlarınıza hayat verin",
        goodFor: "Claude Code altı ses üretir ve bunları küçük bir Godot oyununa bağlar.",
      },
      models3d: {
        title: "3D modellerinize hayat verin",
        goodFor: "Sessiz bir Blender yaratığı uyanır, homurdanır ve kükrer.",
      },
      playlist: {
        title: "Çalma listenize hayat verin",
        goodFor:
          "Üç modelden altı parça boş bir çalma listesini doldurur. İkisi sözlü şarkıdır.",
      },
      hauntedHouse: {
        title: "Perili evinize hayat verin",
        goodFor: "Sessiz bir perili ev, Cadılar Bayramı için yedi ses efekti ve bir müzik altyapısı kazanır.",
      },
      gamesVertical: {
        title: "Oyunlarınıza hayat verin (dikey)",
        goodFor: "Aynı video, Shorts, Reels ve TikTok için kurgulanmış hâli.",
      },
      playlistVertical: {
        title: "Çalma listenize hayat verin (dikey)",
        goodFor: "Aynı video, Shorts, Reels ve TikTok için kurgulanmış hâli.",
      },
    },
  },
  stills: {
    title: "Ekran görüntüleri ve GIF'ler",
    body: "Koyu temada çalışan uygulamadan alındı. Tam boyutlu dosya için birine tıklayın.",
    gifs: "GIF'ler",
    items: {
      studio: {
        alt: "Mirli stüdyosu: üç sese dağıtılmış bir senaryo ve altında beş kanalda anlatım, diyalog, müzik altyapısı, ortam sesi ve ses efektleri olan bir zaman çizelgesi",
        caption: "Stüdyo; zaman çizelgesinin üstünde üç sese dağıtılmış bir senaryoyla.",
      },
      sfx: {
        alt: "SFX sayfası: istem oluşturucunun yanında lisans rozetleri, modelleri ve süreleriyle on ses efekti",
        caption: "Ses efektleri sayfası. Her kayıt istemini, modelini ve seed değerini saklar.",
      },
      music: {
        alt: "Music sayfası: model, lisans, söz anahtarı, stiller ve tempo içeren bir istek formunun yanında, biri oynatıcıda olan yedi üretilmiş parça",
        caption: "Müzik sayfası bir stil istemi ya da şarkı sözü alır.",
      },
      models: {
        alt: "Models sayfası: her biri ses efektleri, müzik ve ses için boyutuyla birer model adlandıran Fast, Balanced, Quality ve Max paketleri",
        caption: "Model paketleri ses efektleri, müzik ve ses için birer model kurar.",
      },
      agents: {
        alt: "Agents sayfası: günün çağrı sayıları, kopyalanıp yapıştırılabilen bağlantı komutları ve bağlanmış MCP istemcileri",
        caption: "Ajanlar sayfası, bağlanmış her MCP istemcisini ve neleri çağırdığını listeler.",
      },
      library: {
        alt: "Mirli kitaplığı: oynatıcının üstünde lisans rozetleri, modelleri ve süreleriyle tek listede müzik, ses efektleri ve konuşma",
        caption: "Ses efektleri, müzik ve konuşma tek kitaplıkta.",
      },
      voiceLab: {
        alt: "Voice Lab: bir klipten klonlanmış ya da bir modelde hazır gelen kayıtlı sesler, kart ve tablo olarak, her birinin yaptığı okuma sayısıyla",
        caption: "Voice Lab'de kayıtlı ve klonlanmış sesler.",
      },
      threeModels: {
        alt: "Stable Audio 3.0 Small Music, MiniMax Music 3 ve ACE-Step 1.5 Turbo ile üretilmiş aynı istem ve seed, RTX 5080'de ölçülmüş üretim süreleriyle",
        caption: "Üç müzik modelinde aynı istem, üretim süreleriyle.",
      },
      timings: {
        alt: "Mirli'nin doğrulanmış modellerinin RTX 5080'de ölçülmüş üretim süreleri",
        caption: "RTX 5080'de ölçülmüş üretim süreleri.",
      },
      swapModels: {
        alt: "Mirli'de bir istemin arkasındaki modeli değiştirme",
        caption: "Bir istemin arkasındaki modeli değiştirmek.",
      },
      noPython: {
        alt: "Tek bir model için alışılmış Python kurulumunun üstü çizilmiş, yerine tek bir yerel audio.cpp ikili dosyası gelmiş",
        caption: "Python kurulumu yerine tek bir yerel ikili dosya.",
      },
    },
  },
  brand: {
    title: "Logo, renkler ve yazı tipleri",
    body: "Logo, yuvarlatılmış bir karo üzerinde, bir ses dalgası olarak başlayan tek bir kalem çizgisiyle çizilmiş bir M'dir. Arka planınıza hangi karo uyuyorsa onu kullanın; lütfen rengini değiştirmeyin ya da yeniden çizmeyin.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Dusk karo", alt: "Mirli logosu, Dusk karo" },
      paper: { label: "Paper karo", alt: "Mirli logosu, Paper karo" },
    },
    colours: "Renkler",
    colourUses: {
      dusk: "Koyu temanın arka planı: sıcak bir koyu gri, asla saf siyah değil.",
      paper: "Açık temanın arka planı ve koyu temadaki metin.",
      ink: "Açık zemindeki metin, logo ve düğmeler.",
      chalk: "Koyu temadaki etiketler ve ikincil metin.",
      beak: "Sesin olduğu yer: oynatma imleci, çalışan bir model. Bir nokta ya da ince bir çizgi, asla metin değil.",
    },
    type: "Yazı tipleri",
    typeBody:
      "Yalnızca logo, logo yazısı ve sayfa başlıkları için dar bir afiş yazı tipi olan <display>Big Shoulders Display</display>; arayüz ve uzun okunan her şey için <inter>Inter</inter>; etiketler ve her sesin altındaki kayıt satırı için <courier>Courier Prime</courier>. Üçü de SIL Open Font License altında ücretsizdir.",
  },
  links: {
    title: "Bağlantılar",
    items: {
      source: "GitHub'da kaynak kod",
      release: "En son sürümü indirin",
      docs: "Belgeler",
      sfx: "Ses efekti örnekleri",
      music: "Müzik örnekleri",
      models: "Modeller ve lisanslar",
      mcp: "MCP sunucusu",
    },
  },
  contact: {
    title: "İletişim",
    email:
      "Mirli'nin kurucusu Anthony Saviano'dur. Röportajlar, inceleme soruları ya da başka bir biçimde dosya için <mail>{email}</mail> adresine e-posta gönderin. Yatırımcılar ve iş ortakları <invest>{investorEmail}</invest> adresine yazabilir.",
    issue:
      "Röportajlar, inceleme soruları ya da başka bir biçimde dosya için <issue>GitHub'da bir issue açın</issue>.",
  },
};

export default press;
