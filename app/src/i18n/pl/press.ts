import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Materiały prasowe | Mirli",
    description:
      "Opisy do cytowania, fakty w pigułce oraz filmy, zrzuty ekranu i logo do pobrania dla wszystkich, którzy piszą o Mirli, darmowej aplikacji generującej efekty dźwiękowe, muzykę i mowę na twoim własnym komputerze.",
    imageAlt: "Materiały prasowe Mirli",
  },
  hero: {
    eyebrow: "Materiały prasowe",
    title: "Mirli dla wszystkich, którzy o nim piszą lub nagrywają",
    lede: "Wszystko na tej stronie możesz za darmo wykorzystać w materiałach o Mirli, a wzmianka o źródle będzie mile widziana. Liczby pochodzą z README, katalogu modeli i pomiarów na jednym komputerze, a każdy plik poniżej pobiera się bezpośrednio.",
    videos: "Filmy",
    contact: "Kontakt",
  },
  describe: {
    title: "W jednym zdaniu",
    body: "Cytuj dowolny z tych opisów dosłownie. Mirli to jedno słowo, pisane wielką literą M. Wcześniej nazywało się Soundbox i repozytorium na GitHubie nadal nosi tę nazwę.",
    copy: "Kopiuj",
    line: {
      label: "Jedno zdanie",
      copyLabel: "Kopiuj jedno zdanie",
      text: "Mirli to darmowa aplikacja open source, która generuje efekty dźwiękowe, muzykę i mowę na twoim własnym komputerze z modeli AI o otwartych wagach, bez konta i bez wysyłania czegokolwiek.",
    },
    paragraph: {
      label: "Jeden akapit",
      copyLabel: "Kopiuj jeden akapit",
      text: "Mirli to darmowa aplikacja na licencji MIT dla Windows i macOS, która generuje efekty dźwiękowe, muzykę, piosenki z tekstem i mowę na twoim własnym komputerze. Uruchamia modele o otwartych wagach przez audio.cpp, środowisko uruchomieniowe w C++, więc nie trzeba instalować Pythona. Nic nie jest wysyłane i nie ma konta. Cztery modele są zweryfikowane od początku do końca i włączone domyślnie; można włączyć kolejne (jest ich {optIn}, w większości do syntezy mowy), a każdy pokazuje swoją licencję przed pobraniem. Na RTX 5080 pięciosekundowy efekt dźwiękowy zajmuje 1,3 sekundy, gdy model jest już wczytany. Klipy można układać na wielościeżkowej osi czasu, a wbudowany serwer MCP pozwala agentom kodującym, takim jak Claude Code i Cursor, robić dźwięki i zapisywać je w projekcie.",
    },
  },
  facts: {
    title: "Fakty w pigułce",
    items: {
      price: { term: "Cena", detail: "Za darmo, bez subskrypcji, kredytów i konta." },
      licence: {
        term: "Licencja",
        detail:
          "Samo Mirli jest na licencji MIT. Wagi każdego modelu mają własną licencję, pokazywaną przed pobraniem, i to ona decyduje, co możesz zrobić z wynikiem.",
      },
      runsOn: {
        term: "Działa na",
        detail:
          "Twoim własnym komputerze. GPU NVIDIA korzystają z CUDA, a Apple silicon z Metal. Bez obsługiwanego GPU działa na CPU, gdzie klip zajmuje minuty zamiast sekund. Po pobraniu wag działa offline.",
      },
      runtime: {
        term: "Środowisko uruchomieniowe",
        detail:
          "Każdy model działa przez <link>audio.cpp</link>, natywne środowisko w C++, więc nie potrzeba ani Pythona, ani CUDA Toolkit.",
      },
      models: {
        term: "Modele",
        detail:
          "Zweryfikowane od początku do końca i włączone domyślnie ({verified}): Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo i MiniMax Music 3. Kolejne można włączyć (jest ich {optIn}), z czego 45 to modele syntezy mowy.",
      },
      makes: {
        term: "Tworzy",
        detail:
          "Efekty dźwiękowe i ambienty, utwory instrumentalne, piosenki z tekstu, mowę, sklonowane głosy, konwersję głosu i rozdzielanie na stemy.",
      },
      install: {
        term: "Instalacja",
        detail:
          "Instalatory na Windows 10 i 11 (x64) oraz macOS (Apple silicon i Intel). Linux x64 jako AppImage lub .deb oraz Docker dla serwera bez interfejsu graficznego.",
      },
      agents: {
        term: "Dla agentów",
        detail:
          "Serwer MCP z narzędziami ({tools}) dla Claude Code, Cursor i każdego innego klienta MCP, trzy skille agenta (w tym pełne udźwiękowienie gry) oraz lokalne HTTP API.",
      },
      data: {
        term: "Dane",
        detail:
          "Dźwięk zapisuje się jako pliki WAV w ~/.soundbox, a biblioteka to jeden plik SQLite obok nich. Nic nie jest nigdzie wysyłane.",
      },
    },
  },
  timings: {
    title: "Ile trwa generowanie",
    body: "Zmierzone na RTX 5080 (16 GB) z audio.cpp 0.9.2. „Na ciepło” oznacza, że model był już wczytany. Słabsze GPU jest wolniejsze, a na samym CPU ten sam klip zajmuje minuty.",
    request: "Zapytanie",
    model: "Model",
    time: "Czas",
    rows: {
      sfx: { what: "Efekt dźwiękowy 5 s", time: "1,3 s na ciepło, 11,8 s na zimno" },
      instrumental: { what: "Utwór instrumentalny 10 s", time: "8,0 s" },
      song: { what: "Piosenka z tekstem 15 s", time: "15 s na ciepło, 151 s przy pierwszym wczytaniu" },
      orchestral: { what: "Utwór orkiestrowy 15 s", time: "42 s" },
    },
  },
  videos: {
    title: "Filmy",
    body: "Używaj ich w całości albo skróconych w materiałach o Mirli, a wzmianka o źródle będzie mile widziana. Każdy to plik MP4 H.264 poniżej 10 MB, który X przyjmuje bez przeróbek. W filmach z serii „Bring your ___ to life” („Ożyw swoje…”) każdy dźwięk został wygenerowany w Mirli z promptu widocznego na ekranie.",
    vertical: "Pionowy",
    poster: "Plakat",
    note: "Filmy z prezentacją, zajrzeniem pod maskę i agentami kończą się poprzednim adresem projektu, <old>{old}</old>, który przekierowuje na <new>{new}</new>. Film o tym, co pod maską, zmontowano przy wersji {version}, więc jego numer wersji jest starszy niż bieżące wydanie.",
    items: {
      vibe: {
        title: "Prezentacja w 30 sekund",
        goodFor: "Co tworzy Mirli i dla kogo jest, zmontowane do piosenki wygenerowanej w aplikacji.",
      },
      tech: {
        title: "Pod maską",
        goodFor:
          "audio.cpp zamiast środowiska Pythona, zmiana modeli i zmierzone czasy generowania. Dla technicznej publiczności.",
      },
      agents: {
        title: "Agenci i MCP",
        goodFor:
          "Agent prosi przez MCP o trzaśnięcie drzwiami i dostaje ścieżkę do pliku WAV. Do materiałów o narzędziach AI dla programistów.",
      },
      games: {
        title: "Ożyw swoje gry",
        goodFor: "Claude Code robi sześć dźwięków i podpina je do małej gry w Godocie.",
      },
      models3d: {
        title: "Ożyw swoje modele 3D",
        goodFor: "Niemy stwór z Blendera budzi się, szczebiocze i ryczy.",
      },
      playlist: {
        title: "Ożyw swoją playlistę",
        goodFor:
          "Sześć utworów z trzech modeli wypełnia pustą playlistę. Dwa z nich to piosenki z tekstem.",
      },
      hauntedHouse: {
        title: "Ożyw swój nawiedzony dom",
        goodFor: "Niemy nawiedzony dom dostaje siedem efektów dźwiękowych i podkład muzyczny, na Halloween.",
      },
      gamesVertical: {
        title: "Ożyw swoje gry (pionowy)",
        goodFor: "Ten sam film, zmontowany pod Shorts, Reels i TikToka.",
      },
      playlistVertical: {
        title: "Ożyw swoją playlistę (pionowy)",
        goodFor: "Ten sam film, zmontowany pod Shorts, Reels i TikToka.",
      },
    },
  },
  stills: {
    title: "Zrzuty ekranu i GIF-y",
    body: "Zrobione w działającej aplikacji w ciemnym motywie. Kliknij, żeby otworzyć plik w pełnym rozmiarze.",
    gifs: "GIF-y",
    items: {
      studio: {
        alt: "Studio Mirli: scenariusz obsadzony trzema głosami nad osią czasu z narracją, dialogiem, podkładem muzycznym, ambientem i efektami dźwiękowymi na pięciu ścieżkach",
        caption: "Studio ze scenariuszem obsadzonym trzema głosami nad osią czasu.",
      },
      sfx: {
        alt: "Strona SFX: edytor promptu obok dziesięciu efektów dźwiękowych z plakietkami licencji, modelami i długościami",
        caption: "Strona efektów dźwiękowych. Każda wersja zachowuje prompt, model i seed.",
      },
      music: {
        alt: "Strona Music: formularz z modelem, licencją, przełącznikiem tekstu, stylami i tempem obok siedmiu wygenerowanych utworów, z jednym w odtwarzaczu",
        caption: "Strona muzyki przyjmuje prompt stylu albo tekst piosenki.",
      },
      models: {
        alt: "Strona Models: pakiety Fast, Balanced, Quality i Max, każdy z jednym modelem do efektów dźwiękowych, muzyki i głosu oraz jego rozmiarem",
        caption: "Pakiety modeli instalują po jednym modelu do efektów dźwiękowych, muzyki i głosu.",
      },
      agents: {
        alt: "Strona Agents: liczba wywołań z dnia, polecenia połączenia do skopiowania i klienty MCP, które się połączyły",
        caption: "Strona agentów pokazuje każdego klienta MCP, który się połączył, i co wywoływał.",
      },
      library: {
        alt: "Biblioteka Mirli: muzyka, efekty dźwiękowe i mowa na jednej liście z plakietkami licencji, modelami i długościami, nad odtwarzaczem",
        caption: "Efekty dźwiękowe, muzyka i mowa w jednej bibliotece.",
      },
      voiceLab: {
        alt: "Voice Lab: zapisane głosy jako karty i w tabeli, sklonowane z klipu lub wbudowane w model, z liczbą odczytów każdego",
        caption: "Zapisane i sklonowane głosy w Voice Lab.",
      },
      threeModels: {
        alt: "Ten sam prompt i seed wygenerowane przez Stable Audio 3.0 Small Music, MiniMax Music 3 i ACE-Step 1.5 Turbo, ze zmierzonymi czasami generowania na RTX 5080",
        caption: "Ten sam prompt na trzech modelach muzycznych, z czasami generowania.",
      },
      timings: {
        alt: "Czasy generowania zweryfikowanych modeli Mirli, zmierzone na RTX 5080",
        caption: "Czasy generowania zmierzone na RTX 5080.",
      },
      swapModels: {
        alt: "Zmiana modelu dla promptu w Mirli",
        caption: "Zmiana modelu dla tego samego promptu.",
      },
      noPython: {
        alt: "Typowe środowisko Pythona dla jednego modelu przekreślone i zastąpione jednym natywnym programem audio.cpp",
        caption: "Jeden natywny program zamiast środowiska Pythona.",
      },
    },
  },
  brand: {
    title: "Znak, kolory i krój pisma",
    body: "Znak to litera M narysowana jedną linią pióra, która zaczyna się jak fala dźwiękowa, na zaokrąglonym kafelku. Użyj kafelka, który pasuje do twojego tła, i prosimy: nie zmieniaj kolorów ani nie przerysowuj znaku.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Kafelek Dusk", alt: "Znak Mirli, kafelek Dusk" },
      paper: { label: "Kafelek Paper", alt: "Znak Mirli, kafelek Paper" },
    },
    colours: "Kolory",
    colourUses: {
      dusk: "Tło ciemnego motywu: ciepła ciemna szarość, nigdy czysta czerń.",
      paper: "Tło jasnego motywu i tekst w ciemnym motywie.",
      ink: "Tekst na jasnym tle, znak i przyciski.",
      chalk: "Etykiety i tekst drugorzędny w ciemnym motywie.",
      beak: "Tam, gdzie dzieje się dźwięk: głowica odtwarzania, działający model. Kropka albo cienka linia, nigdy tekst.",
    },
    type: "Krój pisma",
    typeBody:
      "<display>Big Shoulders Display</display>, wąski krój plakatowy, tylko do znaku, logotypu i tytułów stron; <inter>Inter</inter> do interfejsu i wszystkiego, co czyta się dłużej; oraz <courier>Courier Prime</courier> do etykiet i linii logu pod każdym dźwiękiem. Wszystkie trzy są darmowe na licencji SIL Open Font License.",
  },
  links: {
    title: "Linki",
    items: {
      source: "Kod źródłowy na GitHubie",
      release: "Pobierz najnowsze wydanie",
      docs: "Dokumentacja",
      sfx: "Próbki efektów dźwiękowych",
      music: "Próbki muzyki",
      models: "Modele i licencje",
      mcp: "Serwer MCP",
    },
  },
  contact: {
    title: "Kontakt",
    email:
      "Założycielem Mirli jest Anthony Saviano. W sprawie wywiadów, pytań do recenzji albo pliku w innym formacie napisz na <mail>{email}</mail>. Inwestorzy i partnerzy mogą pisać na <invest>{investorEmail}</invest>.",
    issue:
      "W sprawie wywiadów, pytań do recenzji albo pliku w innym formacie <issue>otwórz zgłoszenie na GitHubie</issue>.",
  },
};

export default press;
