import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Text-to-Speech, Stimmklonen und Skripte | Mirli",
    description:
      "Text-to-Speech, Stimmklonen und Skripte mit mehreren Sprechern auf deinem eigenen Rechner. Open-Weight-Stimmmodelle (insgesamt {count}), jedes mit seiner Lizenz aufgeführt. Mehrere sind nicht kommerziell.",
  },
  hero: {
    badge: "Text-to-Speech · Stimmklonen · lokal",
    title: "Text-to-Speech, Stimmklonen und Skripte",
    lede: "Tipp eine Zeile ein und bekomm sie als Clip in deiner Library vorgelesen. Klone eine Stimme aus einer hochgeladenen WAV-Datei oder einem Sound, den du schon gemacht hast, und setz sie überall ein, wo sonst ein eingebauter Sprecher stünde. Schreib ein Skript mit Sprechern, Pausen und Sprechweisen, und das Studio liest es Zeile für Zeile auf eine Timeline, die du umstellen kannst. Alles läuft auf deinem eigenen Rechner, mit Open-Weight-Modellen, die du selbst auswählst und herunterlädst.",
    install: "Installationsanleitung",
    models: "Stimmmodelle ansehen",
  },
  storyCaption:
    "Jede Zeile des Skripts ist ein Clip auf der Spur ihres Sprechers. Zieh eine nach vorn, und das Skript ordnet sich entsprechend neu: Die Timeline bestimmt die Lesereihenfolge.",
  oneLine: {
    title: "Eine Zeile, ein Clip",
    lede: "Der einfachste Fall ist eine einzelne Lesung.",
    library:
      "Tipp eine Zeile ein, wähl eine Stimme, drück auf Speak. Das Ergebnis ist ein ganz normaler Sound in deiner Library: Du kannst ihn taggen, suchen und als WAV exportieren, und er bleibt dort, auch wenn du die Seite verlässt.",
    delivery:
      "Die Sprechweise wird getrennt vom Text eingestellt. Schreibst du <code>{cue}</code> in den Text, sagt das Modell das Wort „{word}“ laut, deshalb hat die Sprechweise eigene Regler. Mirli liest die Parametertabelle jeder Modellfamilie, und du siehst genau die Regler, die das jeweilige Modell akzeptiert. Ein Modell ohne Regler für die Sprechweise zeigt keine an.",
  },
  hear: {
    title: "Hör dir eine Stimme an",
    lede: "Der Anfang eines Beitrags aus dem Blog dieser Website, gelesen von einer Stimme auf Chatterbox.",
  },
  stories: {
    title: "Ein Skript, das bleibt",
    lede: "Eine Story ist eine geordnete Liste von Zeilen. Jede Zeile hat einen Platz im Skript und eine Position auf der Timeline.",
    perLine:
      "Schreib Zeilen, gib jeder einen Sprecher und vertone sie einzeln. Generiert wird pro Zeile: Ist eine Lesung daneben (ein falsch ausgesprochenes Wort, ein flacher Take), generierst du nur diese Zeile neu und lässt den Rest des Skripts in Ruhe.",
    timeline:
      "Die Zeilen liegen auf einer Mehrspur-Timeline. Du kannst Clips verschieben, teilen, umsortieren und eine Spur stummschalten. Wenn du fertig bist, wird die Story als eine gemischte WAV-Datei exportiert. Löschst du eine Story, bleibt ihr Audio in der Library, außer du entfernst es ausdrücklich mit.",
    fromAudio:
      "Eine Story kann auch mit vorhandenem Audio beginnen: Gib ihr einen Sound aus der Library, und er öffnet sich als Story, auf Wunsch in Stems zerlegt, jeder auf seiner eigenen Spur.",
  },
  cast: {
    title: "Eine Besetzung zusammenstellen",
    lede: "Stimmen haben eine eigene Library. Wähl einen eingebauten Sprecher oder klone einen aus einem Clip.",
    builtIn: {
      title: "Eingebaute Stimmen",
      body: "Viele Modellfamilien bringen benannte Sprecher mit. Speicherst du einen als Stimme, bekommt er einen eigenen Namen und eigene Notizen. So kannst du „die müde Disponentin“ in jedem Skript besetzen und bekommst immer denselben Sprecher.",
    },
    cloned: {
      title: "Geklonte Stimmen",
      body: "Modelle, die Klonen unterstützen, nehmen einen Referenzclip (einen Sound aus deiner Library oder eine hochgeladene WAV-Datei) und lesen neuen Text mit dieser Stimme. Im Voice Lab testest du jede Stimme mit einer Probelesung, bevor du sie in einem Skript einsetzt.",
    },
    consent:
      "Fast keine dieser Modelllizenzen verlangt die Erlaubnis eines Sprechers, bevor du seine Stimme klonst. Diese Einwilligung einzuholen ist deine Verantwortung.",
  },
  tuning: {
    title: "Regler für jedes Modell",
    lede: "Das Parameter-Panel wird aus dem aufgebaut, was jedes Modell akzeptiert. Wechselst du das Modell, werden die Regler neu aufgebaut.",
    definitions:
      "Mirli liefert Parameterdefinitionen für <num>29 Modellfamilien</num> mit, insgesamt <num>165 Regler</num>: Schieberegler, Zahlenfelder, Schalter, Auswahlfelder und Text. Sie stammen aus der Parameterdatei von audio.cpp und sind gegen den Quellcode jeder Familie geprüft. Einstellungen zur Sprechweise („wie soll diese Zeile klingen“) und zum Sampler („wie stark soll der Sampler arbeiten“) sind getrennt gruppiert.",
    unknownKeys:
      "Das sind Request-Optionen, und audio.cpp akzeptiert unbekannte Schlüssel stillschweigend, ein falsch geschriebener Parameter erzeugt also keinen Fehler. Weil das Panel aus den echten Definitionen aufgebaut wird, zeigt es nie einen Regler, den das Modell ignorieren würde.",
    demo: "Die Demo zeigt zwei Verhaltensweisen aus der App. Manche Parameter wirken erst, wenn ein anderer aktiv ist, deshalb sind abhängige Regler ausgegraut, bis ihre Bedingung erfüllt ist. Gesendet werden nur Werte, die du änderst: Änderst du nichts, enthält der Request keine Optionen und es gelten die Standardwerte des Modells.",
    shared:
      "Dasselbe Panel steuert auch Soundeffekte und Musik. Es wird hier gezeigt, weil es bei Stimmmodellen am meisten einzustellen gibt.",
  },
  agents: {
    title: "Auch Agenten können Skripte schreiben und vertonen",
    lede: "Die Story-Tools liegen auf derselben MCP-Oberfläche wie alles andere in Mirli.",
    tools:
      "Ein verbundener Agent kann eine einzelne Zeile sprechen, eine Story anlegen, Zeilen mit Sprechern und Sprechweise pro Zeile hinzufügen, sie überarbeiten und das Ergebnis vertonen, über dieselben Endpunkte, die auch die App nutzt. Jede generierte Datei kommt mit einem absoluten Pfad zurück, damit der Agent die Erzählung an ffmpeg weitergeben oder in ein Videoprojekt legen kann.",
    live: "Die Story-Seite hält eine Live-Verbindung offen, Zeilen, die ein Agent schreibt, erscheinen also sofort, ohne Neuladen. Die Agents-Seite ordnet jeden Aufruf dem Client zu, der ihn gemacht hat.",
  },
  models: {
    title: "Stimmmodelle: {count}, jedes mit Lizenz und Prüfstatus",
    lede: "Stimme ist die größte Kategorie im Katalog: {count} von {total} Modellen sind Text-to-Speech, Stimmkonvertierung oder Klonen. Auch ihre Lizenzen unterscheiden sich am stärksten.",
    verified: {
      one: "Jedes Stimmmodell im Katalog ist optional: Es erscheint erst in der Auswahl der App, nachdem du es auf der Modellseite aktiviert hast. Eines der {total} wurde vollständig verifiziert; die übrigen stammen aus der mitgelieferten Modellliste von audio.cpp und sind als nicht verifiziert markiert. Jede Modellseite sagt, was zutrifft.",
      other:
        "Jedes Stimmmodell im Katalog ist optional: Es erscheint erst in der Auswahl der App, nachdem du es auf der Modellseite aktiviert hast. {count} der {total} wurden vollständig verifiziert; die übrigen stammen aus der mitgelieferten Modellliste von audio.cpp und sind als nicht verifiziert markiert. Jede Modellseite sagt, was zutrifft.",
    },
    licences:
      "Die Lizenzen gehen weit auseinander. Von den {count}: nicht kommerziell sind {nonCommercial}, nur unter Bedingungen kommerziell nutzbar (Umsatzgrenzen, Namensnennung, Lizenzen pro Sprecherstimme) sind {conditional}, und ohne bestätigte Lizenz, also als nicht kommerziell behandelt, sind {unknown}. Für kommerzielle Arbeit lies den Eintrag zum jeweiligen Modell, bevor du etwas generierst, das du veröffentlichen willst.",
    cta: "Die Lizenzauswertungen auf /models lesen",
  },
  close: {
    eyebrow: "Loslegen",
    title: "Stimmen sind in der App enthalten",
    body: "Voice Studio, Stories und Voice Lab gehören zu Mirli. Sie nutzen denselben lokalen Server unter <code>{address}</code> und dieselbe Library, ohne Konto. Vor deiner ersten Lesung brauchst du ein Text-to-Speech-Modell. Prüf zuerst seine Lizenz: Stimmlizenzen unterscheiden sich stärker als in jeder anderen Kategorie des Katalogs.",
    install: "Installationsanleitung",
    models: "Modelle ansehen",
    studio: "Das Studio",
  },
};

export default voices;
