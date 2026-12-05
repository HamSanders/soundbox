import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Serwer MCP do lokalnego generowania dźwięku | Mirli",
    description:
      "Podłącz Claude Code, Claude Desktop, Cursor albo dowolnego klienta MCP do Mirli jedną linijką. Efekty dźwiękowe, muzyka i mowa generują się na twoim własnym GPU i wracają jako bezwzględne ścieżki plików. Bez klucza API, bez konta, bez opłat za generowanie.",
    imageAlt: "Jedno polecenie, które podłącza Claude Code do serwera MCP Mirli",
  },
  hero: {
    eyebrow: "Serwer MCP",
    title: "Daj swojemu agentowi studio dźwięku",
    lede: "Efekty dźwiękowe, muzyka i mowa, generowane na twoim komputerze i oddawane jako ścieżki plików, z których agent może od razu korzystać. Jedna linijka podłącza Claude, Cursor, VS Code, Codex albo dowolnego klienta MCP.",
    facts: {
      noKey: "Bez klucza API i konta",
      free: "Generowanie za darmo",
      gpu: "Działa na twoim GPU",
      paths: "Zwraca ścieżki plików",
    },
    download: "Pobierz Mirli",
    reference: "Dokumentacja narzędzi",
    running:
      "Mirli musi być uruchomione: serwer działa w aplikacji, pod adresem <code>127.0.0.1:17494</code>. Nic nie opuszcza twojego komputera.",
  },
  setup: {
    title: "Skonfiguruj klienta",
    intro:
      "Najpierw zainstaluj i uruchom Mirli (<install>instrukcja instalacji</install> opisuje pobieranie wag modeli). Nie ma osobnego demona: jeśli aplikacja działa, serwer też. Potem wybierz klienta. Każdy wpis został sprawdzony z dokumentacją MCP danego producenta, podlinkowaną pod spodem.",
    then: "Potem poproś o dźwięk zwykłymi słowami, na przykład: „{prompt}”",
  },
  path: {
    title: "Wraca ścieżka do pliku",
    body: "Każdy wynik <code>soundbox.generate</code> zawiera bezwzględną ścieżkę do pliku WAV na twoim dysku. Agent nie musi dekodować base64, nie dostaje podpisanego URL-a, który wygasa, ani identyfikatora do wymiany na bajty w drugim wywołaniu. Następny krok to zwykła praca w powłoce:",
    copy: "Kopiuj przykład z ffmpeg",
    why: "To działa, bo agent i Mirli działają na tym samym komputerze i dzielą system plików.",
  },
  example: {
    title: "Przykład krok po kroku",
    intro: "Jedna tura, jedno wywołanie narzędzia i jeden plik, tak jak wygląda to w czacie twojego agenta.",
    hear: "Posłuchaj podobnych drzwi",
    caption:
      "Drugi krok to zwykłe kopiowanie w powłoce, bo pierwszy zwrócił ścieżkę na tym samym dysku. Treść czatu została napisana na potrzeby tej ilustracji; wywołanie i kształt jego wyniku są prawdziwe.",
    longer: "Dłuższy przykład: <post>Claude Code tworzy sześć dźwięków do gry w Godot</post>, z prawdziwymi wywołaniami, nieudanym dżinglem i powtórką.",
  },
  skills: {
    title: "Skille",
    body: "Mirli ma też trzy skille agenta. Jeden tworzy pojedyncze efekty dźwiękowe, drugi pisze i udźwiękawia sceny i historie, a trzeci robi pełne udźwiękowienie: czyta kod gry, ustala każdy potrzebny dźwięk, generuje je i podpina. Zainstaluj je ze strony Agents w aplikacji albo poleceniem <code>soundbox skills install</code>, a Claude Code je wykryje. Cursor i Codex przyjmują te same skille. <docs>Jak działają skille</docs>.",
  },
  tools: {
    title: "Narzędzia, które dostaje agent",
    intro:
      "Narzędzia: {tools}, grupy: {groups}. Argumenty, wartości domyślne i kształty wyników znajdziesz w <reference>dokumentacji narzędzi</reference>.",
    slow: "wolne",
    destructive: "nieodwracalne",
    groups: {
      sounds: {
        title: "Dźwięki",
        intro:
          "Zrób efekt dźwiękowy i znajdź go później. Każdy wynik będący dźwiękiem zawiera bezwzględną ścieżkę do pliku WAV na tym komputerze, więc dalej agent może używać swoich zwykłych narzędzi do plików.",
      },
      voices: {
        title: "Głosy",
        intro:
          "Słowa mówione idą osobną drogą: soundbox.generate ich nie wypowie. speak to jednorazowy odczyt. Wszystko, co chcesz zachować i dopracować, umieść w historii (story).",
      },
      stories: {
        title: "Historie",
        intro:
          "Historia to scenariusz, który zostaje. Każda kwestia ma swoje miejsce w czasie, można ją przeczytać ponownie osobno i przetrwa rozmowę, w której powstała.",
      },
      arrangement: {
        title: "Aranżacja",
        intro:
          "Oś czasu pod historią: na której ścieżce leży klip, jak jest głośny i co pokazuje studio, gdy je otworzysz.",
      },
      studio: {
        title: "Otwarte studio",
        intro:
          "Studio takie, jakie użytkownik widzi w tej chwili: głowica odtwarzania, zaznaczenie, panele. Edycje przechodzą przez własne kontrolki studia, więc każda trafia na jego stos cofania. Wymaga otwartego studia w aplikacji.",
      },
      audiobooks: {
        title: "Audiobooki",
        intro:
          "Książka to rozdziały, a każdy rozdział to historia. Zaimportuj rękopis, uporządkuj tekst i rozdziały, obsadź role, popraw wymowę, nagraj głosy, podłóż muzykę, a potem zrób mastering i eksport, wszystko z poziomu agenta. Usunięta książka trafia do kosza.",
      },
    },
  },
  models: {
    title: "Modele, do których sięga",
    intro:
      "Mirli uruchamia lokalnie modele z otwartymi wagami i nie trenuje własnych. Licencję każdego modelu widzisz przed pobraniem. Wynik należy do ciebie, a to, co możesz z nim zrobić, określają warunki modelu. <code>list_models</code> podaje to samo jako <code>commercial_use</code>, więc agent może to sprawdzić przed generowaniem.",
    licence: {
      yes: "Komercyjnie OK",
      conditional: "Komercyjnie (warunkowo)",
      no: "Niekomercyjny",
      unknown: "Licencja niepotwierdzona",
    },
  },
  faq: {
    title: "Pytania",
    setup: "Skonfiguruj klienta",
    reference: "Przeczytaj dokumentację narzędzi",
    items: {
      what: {
        question: "Czym jest MCP?",
        answer:
          "Model Context Protocol to otwarty standard, który daje agentowi AI narzędzia do wywoływania. Mirli uruchamia serwer MCP we własnym procesie, więc podłączony agent może generować efekty dźwiękowe, muzykę i mowę oraz je aranżować, a ty nie wychodzisz z rozmowy, w której już jesteś.",
      },
      clients: {
        question: "Jakie klienty z nim działają?",
        answer:
          "Wszystko, co obsługuje MCP. Claude Code, Codex, Devin i opencode przyjmują URL jednym poleceniem; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue i Antigravity przyjmują go w pliku konfiguracyjnym, a Cursor, VS Code, Goose i LM Studio mają też linki do instalacji jednym kliknięciem. Claude Desktop uruchamia ze swojej konfiguracji tylko serwery stdio, więc łączy się przez mostek mcp-remote. Sekcja konfiguracji na tej stronie ma dokładne kroki dla każdego.",
      },
      key: {
        question: "Czy potrzebuję klucza API?",
        answer:
          "Nie. Nie ma klucza ani konta, bo nie ma uwierzytelniania ani chmury: serwer nasłuchuje na 127.0.0.1, a agent działa na tym samym komputerze. Przy połączeniu przez HTTP po stronie agenta nie trzeba niczego instalować.",
      },
      cost: {
        question: "Ile kosztuje jedno generowanie?",
        answer:
          "Nic. Generowanie działa na twoim własnym GPU, z pobranych modeli o otwartych wagach, więc nie ma opłat za sekundę ani subskrypcji za dostęp do modeli. Samo Mirli jest na licencji MIT.",
      },
      time: {
        question: "Ile trwa generowanie?",
        answer:
          "Od kilku sekund do minuty, zależnie od modelu i długości klipu. Wywołanie narzędzia czeka, aż dźwięk zostanie zapisany na dysku, więc agent dostaje gotowy plik i nie musi odpytywać o status zadania.",
      },
      commercial: {
        question: "Czy mogę używać wyników komercyjnie?",
        answer:
          "To zależy od modelu. Licencja każdego modelu jest podana na jego stronie, a narzędzie list_models zwraca commercial_use jako yes, no albo conditional, więc agent pracujący nad czymś komercyjnym może to sprawdzić przed generowaniem.",
      },
      leaves: {
        question: "Czy coś opuszcza mój komputer?",
        answer:
          "Nie. Wagi są na twoim dysku, inferencja działa na twoim komputerze, a plik WAV zapisuje się w twoim systemie plików.",
      },
      ownAgent: {
        question: "Czy mogę go używać z własnym agentem?",
        answer:
          "Tak. Każdy klient MCP może się połączyć przez HTTP pod tym samym URL-em; nic w serwerze nie jest specyficzne dla Claude. Jeśli chcesz pominąć MCP, wywołuj HTTP API, które udostępnia ten sam lokalny serwer.",
      },
      open: {
        question: "Czy aplikacja musi być otwarta?",
        answer:
          "Tak. Serwer MCP działa w głównym procesie Mirli, więc nie ma osobnego demona do uruchomienia. Jeśli aplikacja działa, narzędzia są dostępne. Jeśli nie, narzędzia zwracają błąd z informacją, co zrobić; nie uruchamiają drugiej kopii, która konkurowałaby o GPU.",
      },
    },
  },
  clients: {
    picker: "Klient MCP",
    formerlyTitle: "{name} (dawniej {formerly})",
    serverUrl: "URL serwera",
    copyUrl: "Kopiuj URL serwera MCP",
    fullSetup: "Pełna konfiguracja {name}",
    needsNode: "Wymaga Node.js do mostka stdio",
    formerly: "dawniej {formerly}",
    http: "łączy się bezpośrednio przez HTTP",
    bridge: "łączy się przez mostek stdio",
    configLives: "Gdzie jest konfiguracja",
    checkWorked: "Sprawdź, czy działa",
    clientList: "Lista klientów MCP",
    vendorDocs: "Dokumentacja MCP: {name}",
  },
};

export default mcp;
