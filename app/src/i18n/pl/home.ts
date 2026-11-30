import type { Messages } from "../en";

const home: Messages["home"] = {
  seo: {
    title:
      "Mirli: darmowa lokalna alternatywa dla ElevenLabs i Suno do efektów dźwiękowych, muzyki i głosów AI",
    description:
      "Darmowa alternatywa open source dla ElevenLabs i Suno, działająca na twoim własnym GPU: efekty dźwiękowe AI, muzyka z tekstem, synteza mowy i klonowanie głosu. Bez konta i bez kredytów, działa offline, z serwerem MCP dla Claude Code i Cursor.",
  },
  hero: {
    eyebrow: "Kliknij odtwarzanie na dowolnej karcie",
    title: "Darmowa alternatywa open source dla ElevenLabs i Suno",
    lede: "Efekty dźwiękowe, muzyka i głosy.",
    star: "Daj gwiazdkę na GitHubie",
    noGpu: "Nie masz karty graficznej? <cloud>Zapisz się na listę oczekujących Mirli Cloud</cloud>",
    shotAlt:
      "Aplikacja Mirli na stronie Music: panel Create z wyborem modelu ACE-Step, przełącznikiem utworu instrumentalnego i promptem stylu, obok listy siedmiu wygenerowanych utworów z plakietkami licencji i odtwarzacza na dole.",
    measured:
      "Każdy klip powyżej powstał na jednym stacjonarnym GPU. Pięciosekundowy efekt dźwiękowy zajmuje 1,3 s na RTX 5080, gdy model jest już wczytany. <more>Posłuchaj setek kolejnych</more>",
  },
  makes: {
    eyebrow: "Co tworzy",
    title: "Efekty dźwiękowe, muzyka i głosy AI",
    sfx: {
      title: "Efekty dźwiękowe",
      body: "Opisz materiał, akcję i przestrzeń, a dostaniesz plik WAV z zapisanym obok promptem i seedem.",
      cta: "Przeglądaj efekty dźwiękowe",
    },
    music: {
      title: "Muzyka, z tekstem lub bez",
      body: "Prompt stylu daje utwór instrumentalny. Dodaj tekst piosenki, a model, który śpiewa, zrobi resztę.",
      cta: "Posłuchaj utworów",
    },
    voice: {
      title: "Synteza mowy i klonowanie głosu",
      body: "Przeczytaj scenariusz na głos albo sklonuj głos z krótkiego klipu i obsadź nim kwestie w scenariuszu.",
      cta: "Jak działają głosy",
    },
  },
  studio: {
    eyebrow: "Studio",
    title: "Ułóż wszystko na jednej osi czasu",
    body: "Rozłóż efekty dźwiękowe, muzykę i kwestie mówione na wielościeżkowej osi czasu, dodaj efekty i zmiksuj do jednego pliku.",
    cta: "Zobacz studio",
  },
  agents: {
    eyebrow: "Dla agentów",
    title: "Niech twój agent kodujący robi dźwięki",
    body: "Mirli uruchamia serwer MCP, więc Claude Code, Cursor albo dowolny klient MCP może generować dźwięk i wrzucać pliki prosto do twojego projektu. Uruchom aplikację, a potem wpisz:",
    connect: "Podłącz agenta",
    reference: "Dokumentacja API i MCP",
  },
  compare: {
    eyebrow: "Porównanie",
    title: "Mirli czy usługa w chmurze",
    body: "Otwarte modele oddają część powtarzalności w zamian za pełną kontrolę.",
    hosted: "W chmurze (ElevenLabs, Suno i podobne)",
    rows: {
      runsOn: ["Działa na", "Ich GPU", "Twoim komputerze"],
      cost: ["Koszt", "Subskrypcja lub kredyty", "Twój prąd"],
      models: ["Modele", "Zamknięte, dopracowane, powtarzalne", "Otwarte wagi; jakość zależy od modelu"],
      rights: [
        "Prawa do wyników",
        "Ich regulamin",
        "Licencja modelu, który je wygenerował, widoczna od razu",
      ],
      offline: ["Offline", "Nie", "Tak, po pobraniu wag"],
      source: ["Kod źródłowy", "Zamknięty", "MIT"],
    },
    note: "Usługi w chmurze się różnią i zmieniają swoje warunki, więc to porównanie jest ogólne. Jeśli chcesz jednego dopracowanego głosu bez żadnej konfiguracji, usługa w chmurze lepiej się sprawdzi.",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Pytania",
    more: "Więcej w <docs>dokumentacji</docs> i na <models>stronie modeli</models>.",
    items: {
      free: {
        question: "Czy to naprawdę za darmo?",
        answer:
          "Aplikacja jest na licencji MIT. Nie ma konta ani licznika kredytów. Wagi modeli to osobna sprawa: każdy ma własną licencję, kilka zabrania użytku komercyjnego, a licencję widzisz przed pobraniem modelu.",
      },
      gpu: {
        question: "Czy potrzebuję GPU?",
        answer:
          "Kilka GB VRAM wystarcza na zweryfikowane modele, a MiniMax Music 3 potrzebuje około 10 GB. Bez dedykowanego GPU też działa, tylko wolno: klip, który na GPU zajmuje sekundy, na CPU zajmuje minuty.",
      },
      offline: {
        question: "Czy działa offline?",
        answer:
          "Tak, po pobraniu wag. Generowanie odbywa się na twoim komputerze i nic nie jest wysyłane. Jedyne zapytanie, które aplikacja wykonuje sama, to codzienne sprawdzenie nowszej wersji, które wysyła tylko wersję i platformę. Możesz to wyłączyć w ustawieniach.",
      },
      commercial: {
        question: "Czy mogę użyć wygenerowanych dźwięków w projekcie komercyjnym?",
        answer:
          "Decyduje o tym licencja modelu, który zrobił dźwięk, a nie aplikacja. Strona Models pokazuje każdą licencję przed pobraniem, a każdy model, którego licencji nie dało się ustalić, jest traktowany jako niekomercyjny. To nie jest porada prawna: przeczytaj licencję, zanim coś wydasz.",
      },
      mac: {
        question: "Czy działa na Macu?",
        answer:
          "Są instalatory dla Maków z Apple silicon i z Intelem oraz dla Windows 10 i 11. Żaden ze zweryfikowanych modeli nie został jeszcze potwierdzony na Macu, więc traktuj aplikację na Macu jako nieprzetestowaną. Na Linuksie uruchamiasz ją ze źródeł.",
      },
      models: {
        question: "Jakie modele uruchamia?",
        answer:
          "Cztery są zweryfikowane od początku do końca i włączone domyślnie: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo i MiniMax Music 3. Dziesiątki kolejnych możesz włączyć na stronie Models, a licencję każdego zobaczysz przed pobraniem.",
      },
      renamed: {
        question: "Czy to nie nazywało się Soundbox?",
        answer:
          "Tak. Mirli to dawny Soundbox: ta sama aplikacja pod nową nazwą. Istniejące instalacje, ustawienia i biblioteki działają jak dotąd, a polecenie soundbox, narzędzia MCP soundbox.* i repozytorium na GitHubie na razie zachowują starą nazwę.",
      },
    },
  },
  download: {
    eyebrow: "Pobieranie",
    title: "Pobierz Mirli",
    body: "Jeden instalator na Windows lub macOS. Modele pobierają się w aplikacji, gdy pierwszy raz któryś wybierzesz. Wersje nie są jeszcze podpisane, więc przy pierwszym uruchomieniu system poprosi o potwierdzenie.",
    agentLabel: "Albo zleć instalację agentowi",
    agentPrompt: "Zainstaluj Mirli na tym komputerze i sprawdź, czy działa, według instrukcji",
    readme: "Przeczytaj README",
    guide: "Instrukcja instalacji",
  },
  cloud: {
    eyebrow: "Mirli Cloud · Już wkrótce",
    title: "Nie masz karty graficznej? Skorzystaj z Mirli Cloud",
    body: "Modele uruchamiane za ciebie. Twórz efekty dźwiękowe, muzykę i głosy w przeglądarce albo w aplikacji Mirli i płać tylko za to, co zrobisz. Zapisz się na listę oczekujących, a wyślemy ci jednego maila, gdy wystartujemy.",
    cta: "Zapisz się na listę",
  },
  footer: {
    licenceLead: "Mirli jest na licencji MIT. Wagi modeli nie są.",
    licence:
      "Każdy model ma własną licencję, a kilka zabrania użytku komercyjnego. Mirli pobiera wagi z Hugging Face na twoje polecenie i ich nie rozpowszechnia. To, co możesz zrobić z wygenerowanym dźwiękiem, określa licencja modelu, który go stworzył.",
    label: "Stopka",
    elsewhere: "Gdzie indziej",
    waitlist: "Lista oczekujących Mirli Cloud",
    models: "Modele i licencje",
    api: "API i MCP",
    press: "Materiały prasowe",
    install: "Instalacja",
    guides: "Poradniki",
    elevenlabs: "Alternatywa dla ElevenLabs",
    suno: "Alternatywa dla Suno",
    sfx: "Generator efektów dźwiękowych",
    gameAudio: "Dźwięk do gier",
    voiceovers: "Synteza mowy i klonowanie",
    languages: "Języki",
  },
};

export default home;
