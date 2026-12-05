import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "MCP-Server für lokale Sound-Generierung | Mirli",
    description:
      "Verbinde Claude Code, Claude Desktop, Cursor oder jeden anderen MCP-Client mit einer Zeile mit Mirli. Soundeffekte, Musik und Sprache werden auf deiner eigenen GPU generiert und als absolute Dateipfade zurückgegeben. Kein API-Key, kein Konto, keine Abrechnung pro Generierung.",
    imageAlt: "Der eine Befehl, der Claude Code mit dem MCP-Server von Mirli verbindet",
  },
  hero: {
    eyebrow: "MCP-Server",
    title: "Gib deinem Agenten ein Tonstudio",
    lede: "Soundeffekte, Musik und Sprache, generiert auf deinem eigenen Rechner und als Dateipfade zurückgegeben, mit denen dein Agent weiterarbeiten kann. Eine Zeile verbindet Claude, Cursor, VS Code, Codex oder jeden anderen MCP-Client.",
    facts: {
      noKey: "Kein API-Key, kein Konto",
      free: "Jede Generierung kostenlos",
      gpu: "Läuft auf deiner GPU",
      paths: "Gibt Dateipfade zurück",
    },
    download: "Mirli herunterladen",
    reference: "Tool-Referenz",
    running:
      "Mirli muss laufen: Der Server steckt in der App, unter <code>127.0.0.1:17494</code>. Nichts verlässt deinen Rechner.",
  },
  setup: {
    title: "Richte deinen Client ein",
    intro:
      "Installiere und starte zuerst Mirli (<install>die Installationsanleitung</install> erklärt auch den Download der Modellgewichte). Es gibt keinen separaten Daemon: Läuft die App, läuft auch der Server. Wähl dann deinen Client. Jeder Eintrag wurde gegen die MCP-Doku des jeweiligen Anbieters geprüft, die unten in jedem Eintrag verlinkt ist.",
    then: "Dann bitte in normaler Sprache um einen Sound, zum Beispiel: „{prompt}“",
  },
  path: {
    title: "Zurück kommt ein Pfad",
    body: "Jedes Ergebnis von <code>soundbox.generate</code> enthält einen absoluten Dateisystempfad zu einer WAV-Datei auf deiner Festplatte. Der Agent muss kein Base64 dekodieren, keine ablaufende signierte URL verwenden und keine ID in einem zweiten Aufruf gegen Bytes eintauschen. Sein nächster Schritt ist ganz normale Shell-Arbeit:",
    copy: "Das ffmpeg-Beispiel kopieren",
    why: "Das funktioniert, weil Agent und Mirli auf demselben Rechner laufen und sich ein Dateisystem teilen.",
  },
  example: {
    title: "Ein durchgespieltes Beispiel",
    intro: "Ein Durchgang mit einem Tool-Aufruf, der eine Datei erzeugt, so wie er im Chat deines Agenten erscheint.",
    hear: "Hör dir eine ähnliche Tür an",
    caption:
      "Der zweite Schritt ist eine ganz normale Kopie in der Shell, weil der erste Schritt einen Pfad auf derselben Festplatte zurückgegeben hat. Der Wortlaut des Chats ist für diese Illustration geschrieben; der Aufruf und die Form seines Ergebnisses sind echt.",
    longer: "Für einen längeren Durchlauf sieh dir an, wie <post>Claude Code sechs Sounds für ein Godot-Spiel macht</post>, mit den echten Aufrufen, einem misslungenen Jingle und dem zweiten Versuch.",
  },
  skills: {
    title: "Skills",
    body: "Mirli bringt außerdem drei Agent-Skills mit. Einer macht einzelne Soundeffekte, einer schreibt und vertont Szenen und Geschichten, und einer erledigt einen kompletten Sound-Durchgang: Er liest den Code eines Spiels, ermittelt jeden benötigten Sound, erzeugt sie und bindet sie ein. Installiere sie über die Agents-Seite der App oder mit <code>soundbox skills install</code>, dann findet Claude Code sie. Cursor und Codex nehmen dieselben Skills. <docs>So funktionieren Skills</docs>.",
  },
  tools: {
    title: "Die Tools, die dein Agent bekommt",
    intro:
      "Tools: {tools}, in {groups} Gruppen. Argumente, Standardwerte und Rückgabeformen stehen in <reference>der Tool-Referenz</reference>.",
    slow: "langsam",
    destructive: "destruktiv",
    groups: {
      sounds: {
        title: "Sounds",
        intro:
          "Erstell einen Soundeffekt und finde ihn wieder. Jedes Sound-Ergebnis enthält einen absoluten Pfad zu einer WAV-Datei auf diesem Rechner, sodass der Agent von dort aus mit seinen normalen Dateiwerkzeugen weiterarbeiten kann.",
      },
      voices: {
        title: "Stimmen",
        intro:
          "Gesprochene Worte gehen einen eigenen Weg: soundbox.generate spricht sie nicht. speak ist die einmalige Lesung. Alles, was du behalten und überarbeiten willst, gehört in eine Story.",
      },
      stories: {
        title: "Stories",
        intro:
          "Eine Story ist ein Skript, das erhalten bleibt. Jede Zeile hat eine Position in der Zeit, lässt sich einzeln neu lesen und bleibt auch nach der Unterhaltung bestehen, in der sie entstand.",
      },
      arrangement: {
        title: "Arrangement",
        intro:
          "Die Timeline unter einer Story: auf welcher Spur ein Clip liegt, wie laut er ist und was das Studio beim Öffnen zeigt.",
      },
      studio: {
        title: "Das offene Studio",
        intro:
          "Das Studio, wie die Person es gerade sieht: Playhead, Auswahl, Panels. Änderungen laufen über die Bedienelemente des Studios selbst, also landet jede in ihrem Undo-Verlauf. Dafür muss in der App ein Studio geöffnet sein.",
      },
      audiobooks: {
        title: "Hörbücher",
        intro:
          "Ein Buch besteht aus Kapiteln, und jedes Kapitel ist eine Story. Manuskript importieren, Text und Kapitel aufräumen, besetzen, Aussprachen korrigieren, vertonen, Musik darunterlegen, dann mastern und exportieren, alles von einem Agenten aus. Ein gelöschtes Buch landet im Papierkorb.",
      },
    },
  },
  models: {
    title: "Die Modelle, auf die es zugreift",
    intro:
      "Mirli führt Open-Weight-Modelle lokal aus und trainiert keine eigenen. Die Lizenz jedes Modells wird vor dem Download angezeigt. Das Ergebnis gehört dir, und die Bedingungen des Modells regeln, was du damit machen darfst. <code>list_models</code> meldet dasselbe als <code>commercial_use</code>, damit ein Agent vor dem Generieren nachsehen kann.",
    licence: {
      yes: "Kommerziell OK",
      conditional: "Kommerziell (bedingt)",
      no: "Nicht kommerziell",
      unknown: "Lizenz unbestätigt",
    },
  },
  faq: {
    title: "Fragen",
    setup: "Richte deinen Client ein",
    reference: "Tool-Referenz lesen",
    items: {
      what: {
        question: "Was ist MCP?",
        answer:
          "Das Model Context Protocol ist ein offener Standard, mit dem ein KI-Agent Tools bekommt, die er aufrufen kann. Mirli betreibt einen MCP-Server in seinem eigenen Prozess, also kann ein verbundener Agent Soundeffekte, Musik und Sprache generieren und arrangieren, ohne dass du die Unterhaltung verlassen musst, in der du gerade bist.",
      },
      clients: {
        question: "Welche Clients funktionieren damit?",
        answer:
          "Alles, was MCP spricht. Claude Code, Codex, Devin und opencode nehmen die URL in einem einzigen Befehl; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue und Antigravity in einer Konfigurationsdatei, und für Cursor, VS Code, Goose und LM Studio gibt es außerdem Ein-Klick-Installationslinks. Claude Desktop führt aus seiner Konfiguration nur stdio-Server aus und verbindet sich deshalb über die mcp-remote-Bridge. Der Einrichtungsabschnitt auf dieser Seite enthält die genauen Schritte für jeden.",
      },
      key: {
        question: "Brauche ich einen API-Key?",
        answer:
          "Nein. Es gibt keinen Key und kein Konto, weil es keine Authentifizierung und keine Cloud gibt: Der Server lauscht auf 127.0.0.1 und der Agent läuft auf demselben Rechner. Über HTTP muss auf der Seite des Agenten nichts installiert werden.",
      },
      cost: {
        question: "Was kostet eine Generierung?",
        answer:
          "Nichts. Die Generierung läuft auf deiner eigenen GPU mit Open-Weight-Modellen, die du heruntergeladen hast, es gibt also keine Abrechnung pro Sekunde und kein Abo für den Modellzugang. Mirli selbst steht unter der MIT-Lizenz.",
      },
      time: {
        question: "Wie lange dauert eine Generierung?",
        answer:
          "Sekunden bis eine Minute, je nach Modell und Länge des Clips. Der Tool-Aufruf blockiert, bis das Audio auf der Festplatte liegt, der Agent bekommt also eine fertige Datei und muss keine Job-ID abfragen.",
      },
      commercial: {
        question: "Darf ich die Ergebnisse kommerziell nutzen?",
        answer:
          "Das hängt vom Modell ab. Die Lizenz jedes Modells steht auf seiner Seite, und das Tool list_models meldet commercial_use als yes, no oder conditional, damit ein Agent, der an etwas Kommerziellem arbeitet, vor dem Generieren nachsehen kann.",
      },
      leaves: {
        question: "Verlässt irgendetwas meinen Rechner?",
        answer:
          "Nein. Die Gewichte liegen auf deiner Festplatte, die Inferenz läuft auf deinem Rechner und die WAV-Datei wird in dein Dateisystem geschrieben.",
      },
      ownAgent: {
        question: "Kann ich es mit meinem eigenen Agenten nutzen?",
        answer:
          "Ja. Jeder MCP-Client kann sich über HTTP mit derselben URL verbinden; nichts am Server ist speziell auf Claude zugeschnitten. Wenn du MCP überspringen willst, ruf die HTTP-API auf, die derselbe lokale Server bereitstellt.",
      },
      open: {
        question: "Muss die App geöffnet bleiben?",
        answer:
          "Ja. Der MCP-Server läuft im Hauptprozess von Mirli, es gibt also keinen separaten Daemon zu starten. Läuft die App, sind die Tools verfügbar. Läuft sie nicht, geben die Tools einen Fehler mit Handlungshinweis zurück; sie starten keine zweite Instanz, die um die GPU konkurrieren würde.",
      },
    },
  },
  clients: {
    picker: "MCP-Client",
    formerlyTitle: "{name} (früher {formerly})",
    serverUrl: "Server-URL",
    copyUrl: "MCP-Server-URL kopieren",
    fullSetup: "Vollständige Einrichtung für {name}",
    needsNode: "Braucht Node.js für die stdio-Bridge",
    formerly: "früher {formerly}",
    http: "verbindet sich direkt über HTTP",
    bridge: "verbindet sich über eine stdio-Bridge",
    configLives: "Wo die Konfiguration liegt",
    checkWorked: "Prüfen, ob es geklappt hat",
    clientList: "Die Liste der MCP-Clients",
    vendorDocs: "MCP-Doku von {name}",
  },
};

export default mcp;
