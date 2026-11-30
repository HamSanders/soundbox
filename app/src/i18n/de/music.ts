import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Kostenloser KI-Musikgenerator: Songs und Instrumentals | Mirli",
    description:
      "Erstelle Instrumentals und Songs mit Songtext aus einem Text-Prompt. Mirli ist ein kostenloser Open-Source-Musikgenerator mit KI. Hör dir Tracks an (aktuell {count}), von Amapiano und Drill bis Orchester und Chiptune, und kopier den genauen Prompt hinter jedem.",
    breadcrumb: "Musik",
    playlist: "Mit Mirli gemachte Musik",
  },
  rail: {
    listen: "Anhören",
    learn: "Lernen",
    links: {
      featured: "Ausgewählt",
      trending: "Gerade beliebt",
      instrumental: "Instrumental",
      vocal: "Gesungen mit Text",
      "game-music": "Game-Musik",
      artists: "Weitere Samples",
      "music-flow": "So entsteht ein Track",
      craft: "Richtig prompten",
      agents: "Für Agenten",
      why: "Kostenlos und offen",
      faq: "Fragen",
    },
    cta: {
      title: "Mach deinen eigenen",
      body: "Jeden Prompt hier darfst du kopieren, bearbeiten und neu rendern.",
      action: "Generator öffnen",
    },
  },
  player: {
    play: "{title} abspielen",
    pause: "{title} pausieren",
    copyPrompt: "Prompt kopieren",
    copyCurrent: "Prompt dieses Tracks kopieren",
  },
  kind: {
    sung: "gesungen",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Kostenlos · Open Source · {count} Tracks zum Anhören",
    title: "Kostenloser KI-Musikgenerator",
    lede: "Beschreib einen Track und Mirli macht ihn: ein Instrumental aus einem Style-Prompt oder einen ganzen Song, der deinen Text singt. Mirli ist eine kostenlose Open-Source-Alternative zu Suno, ohne Konto und ohne Abrechnung pro Track.",
    body: "Jeder Track auf dieser Seite kommt mit dem genauen Prompt, aus dem er entstand. Drück auf Play, kopier den Prompt, ändere Instrumente oder Tempo und mach deinen eigenen.",
    generate: "Eigenen Track generieren",
    listen: "Erst mal reinhören",
    featured: "Ausgewählt",
  },
  featured: {
    title: "Ausgewählt",
    lede: "Ein Querschnitt durch den Katalog, von Synthwave über Orchestral Hybrid bis zu gesungenem Power-Pop. Drück auf ein Cover, um reinzuhören, oder öffne es für Prompt und Songtext.",
  },
  trending: {
    title: "Gerade beliebt",
    lede: "Aktuelle Szenen (insgesamt {count}), von Amapiano und Melodic Drill bis Corridos Tumbados, Hyperpop und UK Garage, jeweils ein zwanzigsekündiger Take in einem Genre, das du schon kennst.",
    note: "Die Genreliste ist eine Momentaufnahme aktueller Szenen. Keiner dieser Prompts nennt einen Künstler oder eine Platte. Sie nennen Instrumente, Rhythmen und Produktionstechniken, und genau darauf reagieren die Modelle.",
  },
  instrumental: {
    title: "Instrumentalmusik",
    lede: "Loops und Cues (insgesamt {count}), gemacht für Gameplay, Dialoge und Film, erstellt mit Stable Audio 3.0 Small Music. Jede Zeile zeigt den Prompt dahinter, damit du einen kopieren und Instrumente, Tempo oder Stimmung ändern kannst.",
  },
  vocal: {
    title: "Songs mit Text",
    lede: "Songs von ACE-Step (insgesamt {count}), dem Modell, das einen Songtext nimmt und singt. Schreib die Worte, beschreib den Stil, und es singt sie. Jede Track-Seite zeigt den genauen Text hinter dem Take.",
  },
  gameMusic: {
    title: "Game-Musik",
    lede: "Themes, Loops und Stings von den Soundeffekt-Seiten (insgesamt {count}): 8-Bit- und Chiptune-Scores, Boss-Themes, Fanfaren und Chor-Cues. Jeder verlinkt auf seine Sample-Seite mit den anderen Sounds seiner Kategorie.",
  },
  artists: {
    title: "Weitere Samples",
    lede: "Zwanzig weitere Tracks, jeder in seinem eigenen Stil. Drück auf Play, um einen anzuhören, oder kopier seinen Prompt und ergänze deine eigene Vorgabe, um etwas Ähnliches zu machen.",
    sub: "Weitere Samples · {genre}",
    play: "{name}, Signature-Track",
    copy: "Persona-Prompt von {name} kopieren",
  },
  craft: {
    title: "So promptest du Musik",
    lede: "Drei Gewohnheiten verändern das Ergebnis mehr als alles andere.",
    items: {
      instruments: {
        heading: "Nenne die Instrumente und wie sie gespielt werden",
        body: "Mit „epische Kampfmusik“ hat ein Modell nichts zu instrumentieren. „Staccato-Ostinato in tiefen Streichern, Stabs vom Blechbläserensemble, Taiko-Schläge auf der Eins“ benennt jeden Part und wie er gespielt wird, und das Ergebnis kommt als Arrangement zurück. Die Parts zu benennen macht den größten Unterschied zwischen einem ersten Take, den du behältst, und einem, den du neu würfelst.",
      },
      tempo: {
        heading: "Gib das Tempo in BPM an",
        body: "Eine BPM-Zahl bewegt das Ergebnis stärker als „schnell“, „treibend“ und „intensiv“ zusammen, weil das Modell nichts interpretieren muss. Gib sie immer an, wenn der Rhythmus zählt (165 für einen Renn-Cue, 68 für einen langsamen Blues), und nimm Adjektive für die Klangfarbe.",
      },
      lyrics: {
        heading: "Halte den Songtext so kurz, dass er in den Render passt",
        body: "ACE-Step singt den Songtext wortwörtlich, und in einem 20-Sekunden-Render ist Platz für eine Handvoll Zeilen. Gib ihm eine ganze Strophe, und es hetzt durch die Silben oder lässt das Ende stillschweigend weg. Nimm zwei oder vier kurze, wiederholte Zeilen, markiert mit [verse] oder [chorus]. Die Beschreibung der Stimme gehört in den Prompt: Das Songtext-Feld wird nur als zu singende Worte gelesen.",
      },
    },
  },
  agents: {
    title: "Lass einen Agenten den Soundtrack schreiben",
    mcp: "Mirli bringt einen MCP-Server mit, also kann ein Coding-Agent Musik genauso erstellen wie du. Er ruft <code>soundbox.generate</code> mit einem Prompt auf, plus einem Songtext, wenn der Track gesungen werden soll, und bekommt den Pfad zu einer WAV-Datei zurück, die er direkt in ein Spiel, ein Video oder eine App legen kann.",
    api: "Jeder Track auf dieser Seite wurde über die HTTP-API erzeugt, auf der dieser Server aufbaut. Was du hörst, kann also auch ein Agent machen.",
    connect: "Agenten verbinden",
    reference: "API- und MCP-Referenz",
  },
  why: {
    title: "Kostenlos, Open Source und deins",
    free: "Mirli steht unter der MIT-Lizenz und ist kostenlos. Es gibt kein Konto, keinen API-Key und keine Abrechnung pro Track, und Mirli stellt keine eigenen Bedingungen an das, was du generierst.",
    local:
      "Die Musikmodelle sind Open-Weight-Modelle und laufen auf deinem eigenen Rechner. Deine Prompts und Tracks bleiben also bei dir, und sobald die Gewichte heruntergeladen sind, funktioniert alles auch ohne Netzwerk.",
    terms:
      "Jeder Track nennt das Modell, das ihn erzeugt hat, denn die Bedingungen für die kommerzielle Nutzung kommen vom Modell. Die gesungenen Tracks nutzen ACE-Step, das unter MIT steht. Die Instrumentals nutzen Stable Audio 3.0 Small Music, das bei einem Jahresumsatz unter 1 Mio. USD kommerziell frei nutzbar ist. <terms>Lies die Bedingungen jedes Modells</terms>.",
  },
  faq: {
    title: "Fragen",
    items: {
      commercial: {
        question: "Darf ich diese Musik in einem kommerziellen Spiel oder Video verwenden?",
        answer:
          "Das hängt davon ab, welches Modell den Track gerendert hat; jede Zeile nennt es. Die Instrumentals stammen von Stable Audio 3.0 Small Music unter der Stability AI Community License: kommerziell frei bis 1 Mio. USD Jahresumsatz, darüber ist eine Enterprise-Lizenz nötig. Die gesungenen Tracks stammen von ACE-Step 1.5, dessen LICENSE-Datei MIT ist: kommerzielle Nutzung ohne Umsatzgrenze erlaubt. Die Game-Musik stammt von ACE-Step 1.5 XL Turbo (der Trailer-Chor von ACE-Step 1.5 Turbo), unter derselben MIT-Lizenz. Mirli selbst steht unter MIT und stellt keine Bedingungen an das, was du generierst.",
      },
      length: {
        question: "Wie lang kann ein generierter Track sein?",
        answer:
          "Stable Audio 3.0 Small Music rendert bis zu 120 Sekunden in einem Durchgang, ACE-Step bis zu 60. Die Katalog-Tracks sind etwa 20 Sekunden lang, die Game-Musik 8 bis 30, also Loop- oder Cue-Länge. Für alles, was länger als das Limit ist, generierst du Abschnitte und arrangierst sie.",
      },
      vocals: {
        question: "Welches Modell nehme ich für Musik mit Gesang?",
        answer:
          "ACE-Step. Stable Audio hat keinen Gesangspfad und kann keine Worte singen; bitte es um einen Refrain, und du bekommst ein Instrumental mit einer Leadstimme dort, wo der Gesang wäre. ACE-Step nimmt ein eigenes Songtext-Feld und singt es wortwörtlich, und der Prompt legt Genre und Instrumentierung fest.",
      },
      cloud: {
        question: "Läuft das in der Cloud?",
        answer:
          "Nein. Beide Modelle laufen auf deinem eigenen Rechner über audio.cpp, ein natives Binary, mit quantisierten GGUF-Gewichten. Es gibt keinen Python-Stack, kein Konto, keinen API-Key und keine Abrechnung pro Track. Sobald die Gewichte heruntergeladen sind, funktioniert es ohne Netzwerk. Die Tracks auf dieser Seite wurden genau so auf einer einzigen Desktop-GPU gerendert.",
      },
      durations: {
        question: "Warum stimmen die Längen nicht mit der angefragten Dauer überein?",
        answer:
          "Jeder Track hier wurde mit 20 Sekunden angefragt und kam mit 10,7 bis 20,0 Sekunden zurück. Diffusionsmodelle für Audio rendern auf eine latente Länge, die nur ungefähr Sekunden entspricht, die angefragte Dauer ist also ein Zielwert. Wenn du eine exakte Länge brauchst, generier länger als nötig und schneide zu.",
      },
      agents: {
        question: "Kann ein Agent das statt mir generieren?",
        answer:
          "Ja. Mirli stellt einen MCP-Server bereit, also kann ein Coding-Agent soundbox.generate mit einem Prompt und einem Songtext aufrufen und bekommt einen absoluten Pfad zu einer WAV-Datei zurück, die er in ein Projekt legen kann. Jeder Track auf dieser Seite wurde über die HTTP-API erzeugt, auf der dieser Server aufbaut.",
      },
    },
  },
  related: {
    title: "Verwandte Sammlungen",
    lede: "Weitere Game-Soundtracks und der Rest des Katalogs.",
    links: {
      "8bit": "8-Bit-Hintergrundmusik",
      chiptune: "Chiptune-Musik",
      sfx: "Alle Soundeffekt-Sammlungen",
      models: "Die Modelle, die Mirli ausführt",
    },
  },
  footer:
    "Auf dieser Seite sind keine echten Künstler, Veröffentlichungen oder Platten abgebildet. Das Audio wurde von den bei jedem Track genannten Modellen erzeugt und fürs Web als MP3 kodiert; jede Datei lässt sich vollständig herunterladen. <github>Mirli auf GitHub</github>.",
};

export default music;
