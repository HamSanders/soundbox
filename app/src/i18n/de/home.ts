import type { Messages } from "../en";

const home: Messages["home"] = {
  seo: {
    title:
      "Mirli: kostenlose lokale Alternative zu ElevenLabs und Suno für KI-Soundeffekte, Musik und Stimmen",
    description:
      "Kostenlose Open-Source-Alternative zu ElevenLabs und Suno, die auf deiner eigenen GPU läuft: KI-Soundeffekte, Musik mit Songtext, Text-to-Speech und Stimmklonen. Kein Konto, keine Credits, funktioniert offline, mit MCP-Server für Claude Code und Cursor.",
  },
  hero: {
    eyebrow: "Drück bei einer beliebigen Karte auf Play",
    title: "Eine kostenlose Open-Source-Alternative zu ElevenLabs und Suno",
    lede: "Soundeffekte, Musik und Stimmen.",
    star: "Auf GitHub einen Stern geben",
    noGpu: "Keine Grafikkarte? <cloud>Trag dich in die Warteliste für Mirli Cloud ein</cloud>",
    shotAlt:
      "Die Mirli-App auf ihrer Music-Seite: ein Create-Panel mit ACE-Step-Modellauswahl, Instrumental-Schalter und Style-Prompt, daneben eine Liste mit sieben generierten Tracks samt Lizenzbadges und unten ein Player.",
    measured:
      "Jeder Clip oben entstand auf einer einzigen Desktop-GPU. Ein fünf Sekunden langer Soundeffekt braucht auf einer RTX 5080 1,3 s, sobald das Modell geladen ist. <more>Hör dir Hunderte weitere an</more>",
  },
  makes: {
    eyebrow: "Was Mirli macht",
    title: "KI-Soundeffekte, Musik und Stimmen",
    sfx: {
      title: "Soundeffekte",
      body: "Beschreib Material, Aktion und Raum und du bekommst eine WAV-Datei, Prompt und Seed gleich daneben.",
      cta: "Soundeffekte ansehen",
    },
    music: {
      title: "Musik, mit oder ohne Songtext",
      body: "Ein Style-Prompt ergibt ein Instrumental. Gib einen Songtext dazu, und ein Modell, das singen kann, erledigt den Rest.",
      cta: "Tracks anhören",
    },
    voice: {
      title: "Text-to-Speech und Stimmklonen",
      body: "Lass ein Skript vorlesen oder klone eine Stimme aus einem kurzen Clip und besetze damit die Zeilen eines Skripts.",
      cta: "So funktionieren Stimmen",
    },
  },
  studio: {
    eyebrow: "Studio",
    title: "Alles auf einer Timeline arrangieren",
    body: "Leg Soundeffekte, Musik und gesprochene Zeilen auf eine Mehrspur-Timeline, füge Effekte hinzu und mische alles in eine Datei herunter.",
    cta: "Zum Studio",
  },
  agents: {
    eyebrow: "Für Agenten",
    title: "Lass deinen Coding-Agenten die Sounds machen",
    body: "Mirli bringt einen MCP-Server mit, also können Claude Code, Cursor oder jeder andere MCP-Client Audio generieren und die Dateien direkt in dein Projekt legen. Starte die App und führe dann aus:",
    connect: "Agenten verbinden",
    reference: "API- und MCP-Referenz",
  },
  compare: {
    eyebrow: "Vergleich",
    title: "Mirli oder ein gehosteter Dienst",
    body: "Offene Modelle tauschen Konsistenz gegen Eigenständigkeit.",
    hosted: "Gehostet (ElevenLabs, Suno und ähnliche)",
    rows: {
      runsOn: ["Läuft auf", "Deren GPUs", "Deinem Rechner"],
      cost: ["Kosten", "Abo oder Credits", "Dein Strom"],
      models: ["Modelle", "Geschlossen, abgestimmt, konsistent", "Offene Gewichte; Qualität je nach Modell"],
      rights: [
        "Rechte am Ergebnis",
        "Deren Nutzungsbedingungen",
        "Die Lizenz des Modells, das es erzeugt hat, vorab angezeigt",
      ],
      offline: ["Offline", "Nein", "Ja, sobald die Gewichte heruntergeladen sind"],
      source: ["Quellcode", "Geschlossen", "MIT"],
    },
    note: "Gehostete Dienste unterscheiden sich und ändern ihre Bedingungen, deshalb ist das hier ein allgemeiner Vergleich. Wenn du eine fein abgestimmte Stimme ohne jede Einrichtung willst, passt ein gehosteter Dienst besser.",
  },
  faq: {
    eyebrow: "FAQ",
    title: "Fragen",
    more: "Mehr in der <docs>Doku</docs> und auf der <models>Modellseite</models>.",
    items: {
      free: {
        question: "Ist das wirklich kostenlos?",
        answer:
          "Die App steht unter der MIT-Lizenz. Es gibt kein Konto und keinen Credit-Zähler. Die Modellgewichte sind eine andere Sache: Jedes hat seine eigene Lizenz, mehrere verbieten die kommerzielle Nutzung, und die Lizenz wird angezeigt, bevor du ein Modell herunterlädst.",
      },
      gpu: {
        question: "Brauche ich eine GPU?",
        answer:
          "Für die verifizierten Modelle reichen ein paar GB VRAM, MiniMax Music 3 will etwa 10 GB. Ohne eigene GPU funktioniert es trotzdem, nur langsam: Ein Clip, der auf einer GPU Sekunden dauert, braucht auf der CPU Minuten.",
      },
      offline: {
        question: "Funktioniert es offline?",
        answer:
          "Ja, sobald die Gewichte heruntergeladen sind. Die Generierung läuft auf deinem Rechner und nichts wird hochgeladen. Die einzige Anfrage, die Mirli von sich aus stellt, ist eine tägliche Prüfung auf eine neuere Version. Dabei werden nur Version und Plattform übertragen. Du kannst das in den Einstellungen abschalten.",
      },
      commercial: {
        question: "Darf ich die Ergebnisse in einem kommerziellen Projekt verwenden?",
        answer:
          "Das entscheidet die Lizenz des Modells, das den Sound erzeugt hat, nicht die App. Die Modellseite zeigt jede Lizenz vor dem Download, und jedes Modell, dessen Lizenz sich nicht klären ließ, gilt als nicht kommerziell. Das ist keine Rechtsberatung: Lies die Lizenz, bevor du etwas veröffentlichst.",
      },
      mac: {
        question: "Läuft es auf einem Mac?",
        answer:
          "Es gibt Installer für Macs mit Apple Silicon und Intel sowie für Windows 10 und 11. Bisher ist keines der verifizierten Modelle auf einem Mac bestätigt, betrachte es dort also als ungetestet. Unter Linux läuft es aus dem Quellcode.",
      },
      models: {
        question: "Welche Modelle laufen damit?",
        answer:
          "Vier sind vollständig verifiziert und standardmäßig aktiv: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo und MiniMax Music 3. Dutzende weitere lassen sich auf der Modellseite einschalten, und bei jedem wird die Lizenz vor dem Download angezeigt.",
      },
      renamed: {
        question: "Hieß das nicht mal Soundbox?",
        answer:
          "Ja. Mirli hieß früher Soundbox: dieselbe App unter neuem Namen. Bestehende Installationen, Einstellungen und Libraries laufen weiter wie bisher, und der soundbox-Befehl, die soundbox.*-MCP-Tools und das GitHub-Repository behalten vorerst den alten Namen.",
      },
    },
  },
  download: {
    eyebrow: "Download",
    title: "Mirli herunterladen",
    body: "Ein Installer für Windows oder macOS. Modelle werden in der App heruntergeladen, wenn du sie zum ersten Mal auswählst. Die Builds sind noch nicht signiert, deshalb musst du den ersten Start bestätigen.",
    agentLabel: "Oder lass deinen Agenten die Installation erledigen",
    agentPrompt: "Installiere Mirli auf diesem Rechner und prüfe, ob es läuft. Folge dabei der Anleitung unter",
    readme: "README lesen",
    guide: "Installationsanleitung",
  },
  cloud: {
    eyebrow: "Mirli Cloud · Demnächst",
    title: "Keine Grafikkarte? Nimm Mirli Cloud",
    body: "Die Modelle laufen für dich. Mach Soundeffekte, Musik und Stimmen im Browser oder in der Mirli-App und zahl nur für das, was du erstellst. Trag dich in die Warteliste ein, wir schreiben dir einmal, wenn es losgeht.",
    cta: "Auf die Warteliste",
  },
  footer: {
    licenceLead: "Mirli steht unter der MIT-Lizenz. Die Modellgewichte nicht.",
    licence:
      "Jedes Modell hat seine eigene Lizenz, und mehrere verbieten die kommerzielle Nutzung. Mirli lädt die Gewichte auf deine Anweisung von Hugging Face herunter und verbreitet sie nicht weiter. Was du mit einem generierten Sound machen darfst, regelt die Lizenz des Modells, das ihn erzeugt hat.",
    label: "Fußzeile",
    elsewhere: "Anderswo",
    waitlist: "Warteliste für Mirli Cloud",
    models: "Modelle & Lizenzen",
    api: "API & MCP",
    press: "Pressekit",
    install: "Installation",
    guides: "Anleitungen",
    elevenlabs: "ElevenLabs-Alternative",
    suno: "Suno-Alternative",
    sfx: "Soundeffekt-Generator",
    gameAudio: "Game-Audio",
    voiceovers: "Text-to-Speech und Stimmklonen",
    languages: "Sprachen",
  },
};

export default home;
