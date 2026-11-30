import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Metin okuma, ses klonlama ve senaryolar | Mirli",
    description:
      "Kendi bilgisayarınızda metin okuma, ses klonlama ve çok konuşmacılı senaryolar. Her biri lisansıyla listelenmiş {count} açık ağırlıklı ses modeli. Bazıları ticari olmayan kullanım içindir.",
  },
  hero: {
    badge: "Metin okuma · ses klonlama · yerel",
    title: "Metin okuma, ses klonlama ve senaryolar",
    lede: "Bir cümle yazın, kitaplığınızda bir klip olarak okunsun. Yüklediğiniz bir WAV'dan ya da daha önce yaptığınız bir sesten ses klonlayın ve hazır bir konuşmacının kullanılabileceği her yerde kullanın. Konuşmacılar, duraklamalar ve okuma tarzlarıyla bir senaryo yazın; stüdyo onu satır satır, yeniden düzenleyebileceğiniz bir zaman çizelgesine okusun. Seçip indirdiğiniz açık ağırlıklı modellerle kendi bilgisayarınızda çalışır.",
    install: "Kurulum rehberi",
    models: "Ses modellerini görün",
  },
  storyCaption:
    "Senaryonun her satırı, konuşmacısının kanalında bir kliptir. Birini öne sürükleyin, senaryo da buna göre yeniden sıralanır: okuma sırasını zaman çizelgesi belirler.",
  oneLine: {
    title: "Bir satır, bir klip",
    lede: "En basit durum tek bir okumadır.",
    library:
      "Bir satır yazın, bir ses seçin, Speak'e basın. Sonuç kitaplığınızda sıradan bir sestir: etiketleyebilir, arayabilir, WAV olarak dışa aktarabilirsiniz ve sayfadan çıktıktan sonra da orada kalır.",
    delivery:
      "Okuma tarzı metinden ayrı ayarlanır. Metne <code>{cue}</code> yazarsanız model “{word}” kelimesini yüksek sesle söyler; bu yüzden okuma tarzının kendi kontrolleri vardır. Mirli her model ailesinin parametre tablosunu okur ve gördüğünüz kontroller o modelin kabul ettikleridir. Okuma tarzı kontrolü olmayan bir model hiçbirini göstermez.",
  },
  hear: {
    title: "Bir sesi dinleyin",
    lede: "Bu sitenin blogundaki bir yazının girişi, Chatterbox üzerindeki bir sesle okunmuş hâli.",
  },
  stories: {
    title: "Kalıcı bir senaryo",
    lede: "Bir hikâye, sıralı bir satır listesidir. Her satırın senaryoda bir yeri ve zaman çizelgesinde bir konumu vardır.",
    perLine:
      "Satırları yazın, her birine bir konuşmacı verin ve tek tek seslendirin. Üretim satır satır yapılır; bir okuma yanlış olduğunda (yanlış telaffuz edilmiş bir kelime, cansız bir kayıt) yalnızca o satırı yeniden üretir, senaryonun geri kalanına dokunmazsınız.",
    timeline:
      "Satırlar çok kanallı bir zaman çizelgesinde durur. Klipleri taşıyabilir, bölebilir, yeniden sıralayabilir ve bir kanalı sessize alabilirsiniz. İşiniz bittiğinde hikâye tek bir miks WAV olarak dışa aktarılır. Bir hikâyeyi silmek, siz onu da kaldırmayı seçmedikçe seslerini kitaplıkta bırakır.",
    fromAudio:
      "Bir hikâye mevcut bir sesle de başlayabilir: ona kitaplıktan bir ses verin, bir hikâye olarak açılsın; isterseniz her stem kendi kanalında olacak şekilde stem'lere ayrılır.",
  },
  cast: {
    title: "Oyuncu kadrosu kurmak",
    lede: "Seslerin kendi kitaplığı vardır. Hazır bir konuşmacı seçin ya da bir klipten bir ses klonlayın.",
    builtIn: {
      title: "Hazır sesler",
      body: "Birçok model ailesi adlandırılmış konuşmacılarla gelir. Birini ses olarak kaydetmek ona kendi adınızı ve notlarınızı vermenizi sağlar; böylece “yorgun telsizci”yi her senaryoda kullanıp hep aynı konuşmacıyı alırsınız.",
    },
    cloned: {
      title: "Klonlanmış sesler",
      body: "Klonlamayı destekleyen modeller bir referans klip alır (kitaplığınızdaki bir ses ya da yüklediğiniz bir WAV) ve yeni metni o sesle okur. Voice Lab'de her sesi bir senaryoda kullanmadan önce bir deneme okumasıyla dinlersiniz.",
    },
    consent:
      "Bu modellerin lisanslarının neredeyse hiçbiri, bir konuşmacının sesini klonlamadan önce onun iznini şart koşmaz. Bu izni almak sizin sorumluluğunuzdadır.",
  },
  tuning: {
    title: "Her model için ayrı kontroller",
    lede: "Parametre paneli, her modelin kabul ettiklerinden oluşturulur. Model değiştirmek kontrolleri yeniden kurar.",
    definitions:
      "Mirli <num>29 model ailesi</num> için, kaydırıcılar, sayılar, anahtarlar, seçenekler ve metin alanlarından oluşan toplam <num>165 kontrol</num> içeren parametre tanımlarıyla gelir. Bunlar audio.cpp'nin kendi parametre dosyasından alınmıştır ve her ailenin kaynak koduyla karşılaştırılarak denetlenmiştir. Okuma tarzı ayarları (“bu satır nasıl söylenmeli”) ve örnekleyici ayarları (“örnekleyici ne kadar çalışmalı”) ayrı gruplanır.",
    unknownKeys:
      "Bunlar istek seçenekleridir ve audio.cpp bilinmeyen anahtarları sessizce kabul eder; yani yanlış yazılmış bir parametre hata vermez. Panel gerçek tanımlardan oluşturulduğu için modelin yok sayacağı bir kontrolü asla göstermez.",
    demo: "Demo, uygulamadan iki davranışı gösterir. Bazı parametreler başka biri açık olmadan hiçbir şey yapmaz; bu yüzden bağımlı kontroller, bağlı oldukları ayar açılana kadar gri görünür. Yalnızca değiştirdiğiniz değerler gönderilir: hiçbir şeyi değiştirmezseniz istek hiçbir seçenek taşımaz ve modelin kendi varsayılanları geçerli olur.",
    shared:
      "Aynı panel ses efektlerini ve müziği de yönetir. Burada gösterilmesinin nedeni, en çok ayar yapılacak şeyin ses modellerinde olması.",
  },
  agents: {
    title: "Ajanlar da senaryo yazıp seslendirebilir",
    lede: "Hikâye araçları, Mirli'deki diğer her şeyle aynı MCP yüzeyinde.",
    tools:
      "Bağlı bir ajan, uygulamanın kullandığı uç noktalarla tek seferlik bir satır okutabilir, bir hikâye oluşturabilir, konuşmacıları ve satır bazında okuma tarzlarıyla satırlar ekleyebilir, onları düzeltebilir ve sonucu seslendirebilir. Üretilen her dosya mutlak bir yolla geri döner; böylece ajan anlatımı ffmpeg'e verebilir ya da bir video projesine koyabilir.",
    live: "Hikâye sayfası açık bir canlı bağlantı tutar; bir ajanın yazdığı satırlar sayfayı yenilemeden, yazıldıkları anda görünür. Agents sayfası her çağrıyı onu yapan istemciyle eşleştirir.",
  },
  models: {
    title: "{count} ses modeli, her biri lisansı ve doğrulama durumuyla",
    lede: "Ses, katalogdaki en büyük kategoridir: {total} modelden {count} tanesi metin okuma, ses dönüştürme ya da klonlama modelidir. Lisansları da en çok bunlarda değişir.",
    verified: {
      one: "Katalogdaki her ses modeli isteğe bağlıdır: Models sayfasında açtıktan sonra uygulamanın seçicisinde görünür. {total} modelden biri baştan sona doğrulandı; geri kalanı audio.cpp'nin sunduğu model listesinden gelir ve doğrulanmamış olarak işaretlidir. Her model sayfası hangisi olduğunu belirtir.",
      other:
        "Katalogdaki her ses modeli isteğe bağlıdır: Models sayfasında açtıktan sonra uygulamanın seçicisinde görünür. {total} modelden {count} tanesi baştan sona doğrulandı; geri kalanı audio.cpp'nin sunduğu model listesinden gelir ve doğrulanmamış olarak işaretlidir. Her model sayfası hangisi olduğunu belirtir.",
    },
    licences:
      "Lisanslar çok farklıdır. {count} modelden {nonCommercial} tanesi ticari olmayan kullanım içindir, {conditional} tanesi ticari kullanıma yalnızca belirli koşullarla izin verir (gelir sınırları, atıf yükümlülükleri, konuşmacı başına ses lisansları) ve {unknown} tanesinin teyit edilmiş bir lisansı yoktur, ticari olmayan kabul edilir. Ticari bir iş için, yayımlamayı planladığınız bir şeyi üretmeden önce o modelin sayfasını okuyun.",
    cta: "Lisans değerlendirmelerini /models sayfasında okuyun",
  },
  close: {
    eyebrow: "Çalıştırmak",
    title: "Sesler uygulamayla birlikte gelir",
    body: "Voice Studio, hikâyeler ve Voice Lab Mirli'nin bir parçasıdır. Aynı yerel sunucuyu (<code>{address}</code>) ve aynı kitaplığı kullanırlar, hesap gerekmez. İlk okumadan önce bir metin okuma modeline ihtiyacınız var. Önce lisansını kontrol edin: ses lisansları katalogdaki diğer tüm kategorilerden daha çok değişir.",
    install: "Kurulum rehberi",
    models: "Modellere göz atın",
    studio: "Stüdyo",
  },
};

export default voices;
