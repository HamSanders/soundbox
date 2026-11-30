import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Darmowy generator muzyki AI: piosenki i utwory instrumentalne | Mirli",
    description:
      "Twórz utwory instrumentalne i piosenki z tekstem na podstawie opisu. Mirli to darmowy generator muzyki AI open source. Posłuchaj utworów ({count}), od amapiano i drillu po muzykę orkiestrową i chiptune, i skopiuj dokładny prompt każdego z nich.",
    breadcrumb: "Muzyka",
    playlist: "Muzyka zrobiona w Mirli",
  },
  rail: {
    listen: "Słuchaj",
    learn: "Poznaj",
    links: {
      featured: "Polecane",
      trending: "Teraz popularne",
      instrumental: "Instrumentalne",
      vocal: "Śpiewane z tekstem",
      "game-music": "Muzyka do gier",
      artists: "Więcej próbek",
      "music-flow": "Jak powstaje utwór",
      craft: "Jak pisać prompty",
      agents: "Dla agentów",
      why: "Za darmo i otwarte",
      faq: "Pytania",
    },
    cta: {
      title: "Zrób własny",
      body: "Każdy prompt stąd możesz skopiować, zmienić i wygenerować od nowa.",
      action: "Otwórz generator",
    },
  },
  player: {
    play: "Odtwórz {title}",
    pause: "Wstrzymaj {title}",
    copyPrompt: "Kopiuj prompt",
    copyCurrent: "Kopiuj prompt tego utworu",
  },
  kind: {
    sung: "śpiewany",
    instrumental: "instrumentalny",
  },
  hero: {
    eyebrow: "Za darmo · Open source · Utwory do posłuchania: {count}",
    title: "Darmowy generator muzyki AI",
    lede: "Opisz utwór, a Mirli go zrobi: instrumental z promptu stylu albo całą piosenkę, która śpiewa napisany przez ciebie tekst. To darmowa alternatywa open source dla Suno, bez konta i bez opłat za utwór.",
    body: "Każdy utwór na tej stronie ma dołączony dokładny prompt, który go stworzył. Kliknij odtwarzanie, skopiuj prompt, zmień instrumenty albo tempo i zrób własny.",
    generate: "Wygeneruj własny",
    listen: "Najpierw posłuchaj",
    featured: "Polecane",
  },
  featured: {
    title: "Polecane",
    lede: "Przekrój katalogu, od synthwave przez orkiestrowy hybrid po śpiewany power pop. Kliknij okładkę, żeby posłuchać, albo otwórz utwór, żeby przeczytać prompt i tekst.",
  },
  trending: {
    title: "Teraz popularne",
    lede: "Aktualne sceny ({count}), od amapiano i melodic drillu po corridos tumbados, hyperpop i UK garage. Każda to dwudziestosekundowy fragment w gatunku, który już znasz.",
    note: "Lista gatunków to migawka obecnych scen. Żaden z tych promptów nie wymienia artysty ani płyty. Wymieniają instrumenty, rytmy i techniki produkcji, i na to właśnie reagują modele.",
  },
  instrumental: {
    title: "Muzyka instrumentalna",
    lede: "Pętle i podkłady ({count}) zrobione pod rozgrywkę, dialogi i film, stworzone w Stable Audio 3.0 Small Music. Każdy wiersz pokazuje swój prompt, więc możesz go skopiować i zmienić instrumenty, tempo albo nastrój.",
  },
  vocal: {
    title: "Piosenki z tekstem",
    lede: "Piosenki ({count}) z ACE-Step, modelu, który bierze tekst piosenki i go śpiewa. Napisz słowa, opisz styl, a model je wykona. Strona każdego utworu pokazuje dokładny tekst tej wersji.",
  },
  gameMusic: {
    title: "Muzyka do gier",
    lede: "Motywy, pętle i krótkie akcenty ({count}) ze stron efektów dźwiękowych: ścieżki 8-bit i chiptune, motywy bossów, fanfary i chóry. Każdy prowadzi do swojej strony z próbkami, gdzie są inne dźwięki z tej kategorii.",
  },
  artists: {
    title: "Więcej próbek",
    lede: "Dwadzieścia kolejnych utworów, każdy w innym stylu. Kliknij odtwarzanie, żeby posłuchać, albo skopiuj prompt i dodaj własne wskazówki, żeby zrobić coś podobnego.",
    sub: "Więcej próbek · {genre}",
    play: "{name}, utwór sztandarowy",
    copy: "Kopiuj prompt persony {name}",
  },
  craft: {
    title: "Jak pisać prompty do muzyki",
    lede: "Trzy nawyki zmieniają wynik bardziej niż cokolwiek innego.",
    items: {
      instruments: {
        heading: "Nazwij instrumenty i sposób gry",
        body: "„Epicka muzyka bitewna” nie daje modelowi nic do zagrania. „Staccatowe ostinato niskich smyczków, krótkie akcenty sekcji dętej blaszanej, uderzenia taiko na raz” nazywa każdą partię i sposób jej gry, a wynik wraca jako aranżacja. Nazwanie partii robi największą różnicę między pierwszą wersją, którą zostawiasz, a taką, którą losujesz od nowa.",
      },
      tempo: {
        heading: "Podaj tempo w BPM",
        body: "Liczba BPM zmienia wynik bardziej niż „szybki”, „napędzający” i „intensywny” razem wzięte, bo model nie musi niczego interpretować. Podawaj ją zawsze, gdy liczy się rytm (165 dla muzyki wyścigowej, 68 dla wolnego bluesa), a przymiotników używaj do barwy.",
      },
      lyrics: {
        heading: "Pisz tekst na tyle krótki, żeby się zmieścił",
        body: "ACE-Step śpiewa blok tekstu dosłownie, a w 20-sekundowym utworze mieści się kilka linijek. Daj mu całą zwrotkę, a będzie połykać sylaby albo po cichu utnie końcówkę. Użyj dwóch lub czterech krótkich, powtarzanych linijek oznaczonych [verse] lub [chorus]. Opis głosu umieść w prompcie: pole tekstu jest czytane wyłącznie jako słowa do zaśpiewania.",
      },
    },
  },
  agents: {
    title: "Niech agent napisze ścieżkę dźwiękową",
    mcp: "Mirli uruchamia serwer MCP, więc agent kodujący może robić muzykę tak samo jak ty. Wywołuje <code>soundbox.generate</code> z promptem (i blokiem tekstu, jeśli utwór ma być śpiewany) i dostaje ścieżkę do pliku WAV, który może wrzucić prosto do gry, filmu albo aplikacji.",
    api: "Każdy utwór na tej stronie powstał przez HTTP API, na którym zbudowany jest ten serwer, więc to, co słyszysz, agent też może zrobić.",
    connect: "Podłącz agenta",
    reference: "Dokumentacja API i MCP",
  },
  why: {
    title: "Za darmo, open source i na zawsze twoje",
    free: "Mirli jest darmowe i na licencji MIT. Nie ma konta, klucza API ani opłat za utwór, a aplikacja nie narzuca żadnych własnych warunków na to, co wygenerujesz.",
    local:
      "Modele muzyczne mają otwarte wagi i działają na twoim komputerze, więc twoje prompty i utwory zostają u ciebie, a po pobraniu wag wszystko działa bez sieci.",
    terms:
      "Każdy utwór podaje model, który go stworzył, bo warunki użytku komercyjnego wynikają z modelu. Utwory śpiewane używają ACE-Step na licencji MIT. Instrumentalne używają Stable Audio 3.0 Small Music, darmowego do użytku komercyjnego przy rocznych przychodach poniżej 1 mln USD. <terms>Przeczytaj warunki każdego modelu</terms>.",
  },
  faq: {
    title: "Pytania",
    items: {
      commercial: {
        question: "Czy mogę użyć tej muzyki w komercyjnej grze albo filmie?",
        answer:
          "To zależy od modelu, który wygenerował utwór; każdy wiersz go podaje. Utwory instrumentalne pochodzą ze Stable Audio 3.0 Small Music na licencji Stability AI Community License: darmowej do użytku komercyjnego przy rocznych przychodach poniżej 1 mln USD, powyżej tej kwoty wymagana jest licencja Enterprise. Utwory śpiewane pochodzą z ACE-Step 1.5, którego plik LICENSE to MIT: użytek komercyjny jest dozwolony bez żadnego progu. Muzyka do gier pochodzi z ACE-Step 1.5 XL Turbo (chór ze zwiastuna z ACE-Step 1.5 Turbo), na tej samej licencji MIT. Samo Mirli jest na licencji MIT i nie narzuca żadnych warunków na to, co wygenerujesz.",
      },
      length: {
        question: "Jak długi może być wygenerowany utwór?",
        answer:
          "Stable Audio 3.0 Small Music generuje do 120 sekund za jednym razem, a ACE-Step do 60. Utwory z katalogu mają około 20 sekund, a muzyka do gier od 8 do 30, czyli długość pętli albo podkładu. Jeśli potrzebujesz czegoś dłuższego niż limit, wygeneruj fragmenty i je zaaranżuj.",
      },
      vocals: {
        question: "Którego modelu użyć do muzyki z wokalem?",
        answer:
          "ACE-Step. Stable Audio nie ma ścieżki wokalnej i nie potrafi śpiewać słów; poproś go o refren, a dostaniesz instrumental z melodią prowadzącą tam, gdzie byłby głos. ACE-Step przyjmuje osobne pole tekstu i śpiewa go dosłownie, a prompt ustala gatunek i instrumentację.",
      },
      cloud: {
        question: "Czy to działa w chmurze?",
        answer:
          "Nie. Oba modele działają na twoim komputerze przez audio.cpp, natywny program, z kwantyzowanych wag GGUF. Nie ma stosu Pythona, konta, klucza API ani opłat za utwór. Po pobraniu wag działa bez sieci. Utwory na tej stronie zostały wygenerowane w ten sposób na jednym stacjonarnym GPU.",
      },
      durations: {
        question: "Dlaczego długości nie zgadzają się z tym, o co proszono?",
        answer:
          "Każdy utwór tutaj był zamawiany na 20 sekund, a wyszedł z długością od 10,7 do 20,0. Dyfuzyjne modele audio generują do długości latentnej, która tylko w przybliżeniu przekłada się na sekundy, więc żądana długość to cel. Jeśli potrzebujesz dokładnej długości, wygeneruj dłuższy fragment i go przytnij.",
      },
      agents: {
        question: "Czy agent może je generować zamiast mnie?",
        answer:
          "Tak. Mirli udostępnia serwer MCP, więc agent kodujący może wywołać soundbox.generate z promptem i blokiem tekstu i dostać bezwzględną ścieżkę do pliku WAV, który wrzuci do projektu. Każdy utwór na tej stronie powstał przez HTTP API, na którym zbudowany jest ten serwer.",
      },
    },
  },
  related: {
    title: "Powiązane kolekcje",
    lede: "Więcej ścieżek dźwiękowych do gier i reszta katalogu.",
    links: {
      "8bit": "Muzyka tła 8-bit",
      chiptune: "Muzyka chiptune",
      sfx: "Wszystkie kolekcje efektów dźwiękowych",
      models: "Modele, które uruchamia Mirli",
    },
  },
  footer:
    "Na tej stronie nie ma żadnego prawdziwego artysty, wydania ani płyty. Dźwięk stworzyły modele podane przy każdym utworze, a na potrzeby sieci został zakodowany do MP3; każdy plik pobiera się w całości. <github>Mirli na GitHubie</github>.",
};

export default music;
