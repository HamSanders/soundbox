import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Pressekit | Mirli",
    description:
      "Zitierfähige Beschreibungen, ein Datenblatt und Videos, Screenshots und Logos zum Herunterladen für alle, die über Mirli berichten, die kostenlose App, die Soundeffekte, Musik und Sprache auf deinem eigenen Computer generiert.",
    imageAlt: "Pressekit von Mirli",
  },
  hero: {
    eyebrow: "Pressekit",
    title: "Mirli, für alle, die darüber schreiben oder filmen",
    lede: "Alles auf dieser Seite darfst du für Berichte über Mirli frei verwenden, über eine Quellenangabe freuen wir uns. Die Zahlen stammen aus dem README, dem Modellkatalog und Messungen auf einem einzigen Rechner, und jede Datei unten lässt sich direkt herunterladen.",
    videos: "Videos",
    contact: "Kontakt",
  },
  describe: {
    title: "In einem Satz",
    body: "Zitier eine dieser Beschreibungen so, wie sie dasteht. Mirli ist ein Wort, mit großem M. Früher hieß es Soundbox, und das GitHub-Repository trägt noch diesen Namen.",
    copy: "Kopieren",
    line: {
      label: "Ein Satz",
      copyLabel: "Den einen Satz kopieren",
      text: "Mirli ist eine kostenlose Open-Source-App, die mit Open-Weight-KI-Modellen Soundeffekte, Musik und Sprache auf deinem eigenen Computer generiert, ohne Konto und ohne dass etwas hochgeladen wird.",
    },
    paragraph: {
      label: "Ein Absatz",
      copyLabel: "Den einen Absatz kopieren",
      text: "Mirli ist eine kostenlose, MIT-lizenzierte App für Windows und macOS, die Soundeffekte, Musik, Songs mit Text und Sprache auf deinem eigenen Computer generiert. Sie führt Open-Weight-Modelle über audio.cpp aus, eine C++-Runtime, es muss also kein Python installiert werden. Nichts wird hochgeladen, und es gibt kein Konto. Vier Modelle sind vollständig verifiziert und standardmäßig aktiv; weitere {optIn}, die meisten davon Text-to-Speech, lassen sich einschalten, und jedes zeigt seine Lizenz vor dem Download. Auf einer RTX 5080 braucht ein fünf Sekunden langer Soundeffekt 1,3 Sekunden, sobald das Modell geladen ist. Clips lassen sich auf einer Mehrspur-Timeline arrangieren, und ein eingebauter MCP-Server lässt Coding-Agenten wie Claude Code und Cursor Sounds erstellen und in einem Projekt speichern.",
    },
  },
  facts: {
    title: "Datenblatt",
    items: {
      price: { term: "Preis", detail: "Kostenlos, ohne Abo, Credits oder Konto." },
      licence: {
        term: "Lizenz",
        detail:
          "Mirli selbst steht unter MIT. Die Gewichte jedes Modells haben ihre eigene Lizenz, die vor dem Download angezeigt wird, und diese Lizenz entscheidet, was du mit dem Ergebnis machen darfst.",
      },
      runsOn: {
        term: "Läuft auf",
        detail:
          "Deinem eigenen Computer. NVIDIA-GPUs nutzen CUDA und Apple Silicon nutzt Metal. Ohne unterstützte GPU läuft es auf der CPU, wo ein Clip Minuten statt Sekunden dauert. Sobald die Gewichte heruntergeladen sind, funktioniert es offline.",
      },
      runtime: {
        term: "Runtime",
        detail:
          "Jedes Modell läuft über <link>audio.cpp</link>, eine native C++-Runtime, also braucht es weder Python noch das CUDA-Toolkit.",
      },
      models: {
        term: "Modelle",
        detail:
          "{verified} vollständig verifiziert und standardmäßig aktiv: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo und MiniMax Music 3. Weitere {optIn} lassen sich einschalten, 45 davon Text-to-Speech.",
      },
      makes: {
        term: "Erzeugt",
        detail:
          "Soundeffekte und Atmo, Instrumentals, Songs aus einem Songtext, Sprache, geklonte Stimmen, Stimmkonvertierung und Stem-Trennung.",
      },
      install: {
        term: "Installation",
        detail:
          "Installer für Windows 10 und 11 (x64) und macOS (Apple Silicon und Intel). Linux x64 als AppImage oder .deb und Docker für einen Server ohne Bildschirm.",
      },
      agents: {
        term: "Für Agenten",
        detail:
          "Ein MCP-Server mit {tools} Tools für Claude Code, Cursor und jeden anderen MCP-Client, drei Agent-Skills (darunter ein kompletter Sound-Durchgang für Spiele) und eine lokale HTTP-API.",
      },
      data: {
        term: "Daten",
        detail:
          "Audio wird als WAV-Dateien unter ~/.soundbox gespeichert, und die Library ist eine einzige SQLite-Datei daneben. Nichts wird irgendwohin gesendet.",
      },
    },
  },
  timings: {
    title: "Wie lange eine Generierung dauert",
    body: "Gemessen auf einer RTX 5080 (16 GB) mit audio.cpp 0.9.2. Warm heißt, das Modell war bereits geladen. Eine kleinere GPU ist langsamer, und nur auf der CPU dauert derselbe Clip Minuten.",
    request: "Anfrage",
    model: "Modell",
    time: "Zeit",
    rows: {
      sfx: { what: "5 s Soundeffekt", time: "1,3 s warm, 11,8 s kalt" },
      instrumental: { what: "10 s Instrumental", time: "8,0 s" },
      song: { what: "15 s Song mit Text", time: "15 s warm, 151 s beim ersten Laden" },
      orchestral: { what: "15 s Orchesterstück", time: "42 s" },
    },
  },
  videos: {
    title: "Videos",
    body: "Verwende sie ganz oder gekürzt in Berichten über Mirli, über eine Quellenangabe freuen wir uns. Jedes ist ein H.264-MP4 unter 10 MB, das X unverändert annimmt. In den Filmen „Bring your ___ to life“ wurde jeder Sound in Mirli aus dem Prompt generiert, der im Bild zu sehen ist.",
    vertical: "Hochformat",
    poster: "Poster",
    note: "Die Filme „Die 30-Sekunden-Tour“, „Unter der Haube“ und „Agenten und MCP“ enden mit der früheren Adresse des Projekts, <old>{old}</old>, die auf <new>{new}</new> weiterleitet. Der Film „Unter der Haube“ wurde bei {version} geschnitten, sein Versionslabel ist also älter als das aktuelle Release.",
    items: {
      vibe: {
        title: "Die 30-Sekunden-Tour",
        goodFor: "Was Mirli macht und für wen es ist, geschnitten auf einen Song, der damit generiert wurde.",
      },
      tech: {
        title: "Unter der Haube",
        goodFor:
          "audio.cpp statt eines Python-Setups, Modelle tauschen und gemessene Renderzeiten. Passt für ein technisches Publikum.",
      },
      agents: {
        title: "Agenten und MCP",
        goodFor:
          "Ein Agent bittet über MCP um ein Türknallen und bekommt den Pfad zu einer WAV-Datei zurück. Passt für Berichte über KI-Coding-Tools.",
      },
      games: {
        title: "Bring your games to life",
        goodFor: "Claude Code erstellt sechs Sounds und baut sie in ein kleines Godot-Spiel ein.",
      },
      models3d: {
        title: "Bring your 3D models to life",
        goodFor: "Eine stumme Blender-Kreatur erwacht, schnattert und brüllt.",
      },
      playlist: {
        title: "Bring your playlist to life",
        goodFor:
          "Sechs Tracks von drei Modellen füllen eine leere Playlist. Zwei davon sind Songs mit Text.",
      },
      hauntedHouse: {
        title: "Bring your haunted house to life",
        goodFor: "Ein stummes Spukhaus bekommt sieben Soundeffekte und ein Musikbett, für Halloween.",
      },
      gamesVertical: {
        title: "Bring your games to life (Hochformat)",
        goodFor: "Derselbe Film, geschnitten für Shorts, Reels und TikTok.",
      },
      playlistVertical: {
        title: "Bring your playlist to life (Hochformat)",
        goodFor: "Derselbe Film, geschnitten für Shorts, Reels und TikTok.",
      },
    },
  },
  stills: {
    title: "Screenshots und GIFs",
    body: "Aufgenommen in der laufenden App im dunklen Design. Klick auf ein Bild für die Datei in voller Größe.",
    gifs: "GIFs",
    items: {
      studio: {
        alt: "Das Mirli-Studio: ein Skript, verteilt auf drei Stimmen, über einer Timeline mit Erzählung, Dialog, Musikbett, Atmo und Soundeffekten auf fünf Spuren",
        caption: "Das Studio, mit einem auf drei Stimmen verteilten Skript über der Timeline.",
      },
      sfx: {
        alt: "Die SFX-Seite: der Prompt-Editor neben zehn Soundeffekten mit Lizenzbadges, Modellen und Längen",
        caption: "Die Soundeffekt-Seite. Jeder Take behält Prompt, Modell und Seed.",
      },
      music: {
        alt: "Die Music-Seite: ein Formular mit Modell, Lizenz, Songtext-Schalter, Styles und Tempo neben sieben generierten Tracks, einer davon im Player",
        caption: "Die Musikseite nimmt einen Style-Prompt oder einen Songtext.",
      },
      models: {
        alt: "Die Models-Seite: die Pakete Fast, Balanced, Quality und Max, jedes mit einem Modell für Soundeffekte, Musik und Stimme samt Größe",
        caption: "Modellpakete installieren je ein Modell für Soundeffekte, Musik und Stimme.",
      },
      agents: {
        alt: "Die Agents-Seite: Aufrufzahlen des Tages, Verbindungsbefehle zum Kopieren und die MCP-Clients, die sich verbunden haben",
        caption: "Die Agents-Seite listet jeden verbundenen MCP-Client und was er aufgerufen hat.",
      },
      library: {
        alt: "Die Mirli-Library: Musik, Soundeffekte und Sprache in einer Liste mit Lizenzbadges, Modellen und Längen, über dem Player",
        caption: "Soundeffekte, Musik und Sprache in einer Library.",
      },
      voiceLab: {
        alt: "Das Voice Lab: gespeicherte Stimmen als Karten und in einer Tabelle, aus einem Clip geklont oder in ein Modell eingebaut, mit der Anzahl ihrer Lesungen",
        caption: "Gespeicherte und geklonte Stimmen im Voice Lab.",
      },
      threeModels: {
        alt: "Derselbe Prompt und Seed, gerendert von Stable Audio 3.0 Small Music, MiniMax Music 3 und ACE-Step 1.5 Turbo, mit gemessenen Renderzeiten auf einer RTX 5080",
        caption: "Derselbe Prompt auf drei Musikmodellen, mit Renderzeiten.",
      },
      timings: {
        alt: "Renderzeiten der verifizierten Modelle von Mirli, gemessen auf einer RTX 5080",
        caption: "Renderzeiten, gemessen auf einer RTX 5080.",
      },
      swapModels: {
        alt: "Das Modell hinter einem Prompt in Mirli wechseln",
        caption: "Das Modell hinter einem Prompt tauschen.",
      },
      noPython: {
        alt: "Das übliche Python-Setup für ein Modell durchgestrichen und ersetzt durch ein einziges natives audio.cpp-Binary",
        caption: "Ein natives Binary statt eines Python-Setups.",
      },
    },
  },
  brand: {
    title: "Logo, Farben und Schrift",
    body: "Das Logo ist ein M, gezeichnet in einer einzigen Linie, die als Schallwelle beginnt, auf einer abgerundeten Kachel. Nimm die Kachel, die zu deinem Hintergrund passt, und bitte färbe das Logo nicht um und zeichne es nicht neu.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Dusk-Kachel", alt: "Das Mirli-Logo, Dusk-Kachel" },
      paper: { label: "Paper-Kachel", alt: "Das Mirli-Logo, Paper-Kachel" },
    },
    colours: "Farben",
    colourUses: {
      dusk: "Der Hintergrund des dunklen Designs: ein warmes Dunkelgrau, nie reines Schwarz.",
      paper: "Der Hintergrund des hellen Designs und Text im dunklen Design.",
      ink: "Text auf Paper, das Logo und Buttons.",
      chalk: "Beschriftungen und Sekundärtext im dunklen Design.",
      beak: "Dort, wo Klang passiert: der Playhead, ein laufendes Modell. Ein Punkt oder eine dünne Linie, nie Text.",
    },
    type: "Schrift",
    typeBody:
      "<display>Big Shoulders Display</display>, eine schmale Plakatschrift, nur für Logo, Wortmarke und Seitentitel; <inter>Inter</inter> für die Oberfläche und alles, was man länger liest; und <courier>Courier Prime</courier> für Beschriftungen und die Log-Zeile unter jedem Sound. Alle drei sind kostenlos unter der SIL Open Font License.",
  },
  links: {
    title: "Links",
    items: {
      source: "Quellcode auf GitHub",
      release: "Das neueste Release herunterladen",
      docs: "Dokumentation",
      sfx: "Soundeffekt-Samples",
      music: "Musik-Samples",
      models: "Modelle und Lizenzen",
      mcp: "Der MCP-Server",
    },
  },
  contact: {
    title: "Kontakt",
    email:
      "Anthony Saviano hat Mirli gegründet. Für Interviews, Fragen zu Rezensionen oder eine Datei in einem anderen Format schreib an <mail>{email}</mail>. Investoren und Partner erreichen uns unter <invest>{investorEmail}</invest>.",
    issue:
      "Für Interviews, Fragen zu Rezensionen oder eine Datei in einem anderen Format <issue>eröffne ein Issue auf GitHub</issue>.",
  },
};

export default press;
