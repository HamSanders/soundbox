import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Synteza mowy, klonowanie głosu i scenariusze | Mirli",
    description:
      "Synteza mowy, klonowanie głosu i scenariusze z wieloma mówcami na twoim własnym komputerze. Modele głosowe z otwartymi wagami ({count}), każdy z podaną licencją. Kilka z nich jest niekomercyjnych.",
  },
  hero: {
    badge: "Synteza mowy · klonowanie głosu · lokalnie",
    title: "Synteza mowy, klonowanie głosu i scenariusze",
    lede: "Wpisz kwestię, a dostaniesz ją przeczytaną jako klip w swojej bibliotece. Sklonuj głos z wgranego pliku WAV albo z dźwięku, który już masz, i używaj go wszędzie tam, gdzie pasowałby wbudowany mówca. Napisz scenariusz z mówcami, pauzami i sposobem podania, a studio przeczyta go kwestia po kwestii na oś czasu, którą możesz dowolnie przestawiać. Wszystko działa na twoim komputerze, z modelami o otwartych wagach, które wybierasz i pobierasz.",
    install: "Instrukcja instalacji",
    models: "Zobacz modele głosowe",
  },
  storyCaption:
    "Każda kwestia scenariusza to klip na ścieżce jej mówcy. Przeciągnij ją wcześniej, a scenariusz zmieni kolejność: to oś czasu wyznacza kolejność czytania.",
  oneLine: {
    title: "Jedna kwestia, jeden klip",
    lede: "Najprostszy przypadek to pojedynczy odczyt.",
    library:
      "Wpisz kwestię, wybierz głos, kliknij Speak. Wynik to zwykły dźwięk w twojej bibliotece: możesz go otagować, wyszukać i wyeksportować jako WAV, a zostaje tam także po wyjściu ze strony.",
    delivery:
      "Sposób podania ustawia się osobno od tekstu. Wpisanie <code>{cue}</code> do tekstu sprawia, że model na głos powie słowo „{word}”, dlatego sposób podania ma własne kontrolki. Mirli czyta tabelę parametrów każdej rodziny modeli i pokazuje tylko te kontrolki, które dany model przyjmuje. Model bez kontrolek podania nie pokazuje żadnych.",
  },
  hear: {
    title: "Posłuchaj głosu",
    lede: "Początek wpisu z bloga tej strony, przeczytany głosem na modelu Chatterbox.",
  },
  stories: {
    title: "Scenariusz, który zostaje",
    lede: "Historia (story) to uporządkowana lista kwestii. Każda kwestia ma swoje miejsce w scenariuszu i pozycję na osi czasu.",
    perLine:
      "Pisz kwestie, przypisz każdej mówcę i nagrywaj je pojedynczo. Generowanie odbywa się kwestia po kwestii, więc gdy jeden odczyt wyjdzie źle (źle wymówione słowo, płaska interpretacja), generujesz ponownie tylko tę kwestię, a reszta scenariusza zostaje bez zmian.",
    timeline:
      "Kwestie leżą na wielościeżkowej osi czasu. Możesz przesuwać klipy, dzielić je, zmieniać ich kolejność i wyciszać ścieżki. Na koniec historia eksportuje się jako jeden zmiksowany plik WAV. Usunięcie historii zostawia jej dźwięk w bibliotece, chyba że postanowisz usunąć także jego.",
    fromAudio:
      "Historia może też zacząć się od istniejącego dźwięku: podaj dźwięk z biblioteki, a otworzy się jako historia, opcjonalnie rozdzielona na stemy, każdy na własnej ścieżce.",
  },
  cast: {
    title: "Budowanie obsady",
    lede: "Głosy mają własną bibliotekę. Wybierz wbudowanego mówcę albo sklonuj go z klipu.",
    builtIn: {
      title: "Wbudowane głosy",
      body: "Wiele rodzin modeli ma nazwanych mówców. Zapisanie jednego z nich jako głosu daje mu twoją nazwę i notatki, więc możesz obsadzić „zmęczonego dyspozytora” w każdym scenariuszu i za każdym razem dostać tego samego mówcę.",
    },
    cloned: {
      title: "Sklonowane głosy",
      body: "Modele obsługujące klonowanie biorą klip referencyjny (dźwięk z twojej biblioteki albo wgrany plik WAV) i czytają nowy tekst tym głosem. W Voice Lab przesłuchujesz każdy głos próbnym odczytem, zanim użyjesz go w scenariuszu.",
    },
    consent:
      "Prawie żadna z licencji tych modeli nie wymaga zgody mówcy przed sklonowaniem jego głosu. Uzyskanie tej zgody to twoja odpowiedzialność.",
  },
  tuning: {
    title: "Kontrolki dla każdego modelu",
    lede: "Panel parametrów buduje się z tego, co przyjmuje dany model. Zmiana modelu przebudowuje kontrolki.",
    definitions:
      "Mirli ma definicje parametrów dla <num>29 rodzin modeli</num>, łącznie <num>165 kontrolek</num>: suwaki, liczby, przełączniki, listy wyboru i pola tekstowe. Pochodzą z pliku parametrów samego audio.cpp i są sprawdzane z kodem źródłowym każdej rodziny. Ustawienia podania („jak powiedzieć tę kwestię”) i samplera („jak mocno ma pracować sampler”) są pogrupowane osobno.",
    unknownKeys:
      "To opcje zapytania, a audio.cpp po cichu przyjmuje nieznane klucze, więc literówka w nazwie parametru nie daje żadnego błędu. Ponieważ panel powstaje z prawdziwych definicji, nigdy nie pokazuje kontrolki, którą model by zignorował.",
    demo: "Demo pokazuje dwa zachowania z aplikacji. Niektóre parametry nic nie robią, dopóki nie włączysz innego, więc zależne kontrolki są wyszarzone, dopóki ich warunek nie jest spełniony. Wysyłane są tylko zmienione wartości: jeśli niczego nie zmienisz, zapytanie nie zawiera opcji i obowiązują domyślne ustawienia modelu.",
    shared:
      "Ten sam panel obsługuje efekty dźwiękowe i muzykę. Pokazujemy go tutaj, bo modele głosowe mają najwięcej do ustawienia.",
  },
  agents: {
    title: "Agenci też mogą pisać i nagrywać scenariusze",
    lede: "Narzędzia historii są w tym samym interfejsie MCP co wszystko inne w Mirli.",
    tools:
      "Podłączony agent może wypowiedzieć jednorazową kwestię, stworzyć historię, dodać kwestie z mówcami i sposobem podania dla każdej z nich, poprawić je i nagrać wynik, przez te same endpointy, których używa aplikacja. Każdy wygenerowany plik wraca z bezwzględną ścieżką, więc agent może przekazać narrację do ffmpeg albo wrzucić ją do projektu wideo.",
    live: "Strona historii utrzymuje otwarte połączenie na żywo, więc kwestie pisane przez agenta pojawiają się na bieżąco, bez odświeżania. Strona Agents przypisuje każde wywołanie do klienta, który je wykonał.",
  },
  models: {
    title: "Modele głosowe ({count}), każdy z licencją i statusem weryfikacji",
    lede: "Głos to największa kategoria w katalogu: synteza mowy, konwersja głosu i klonowanie to {count} z {total} modeli. Ich licencje też różnią się najbardziej.",
    verified: {
      one: "Każdy model głosowy w katalogu trzeba włączyć samemu: pojawia się w wyborze modeli w aplikacji dopiero po włączeniu go na stronie Models. Od początku do końca zweryfikowano jeden z {total}; reszta pochodzi z listy modeli dołączonej do audio.cpp i jest oznaczona jako niezweryfikowana. Strona każdego modelu mówi, który jest który.",
      few: "Każdy model głosowy w katalogu trzeba włączyć samemu: pojawia się w wyborze modeli w aplikacji dopiero po włączeniu go na stronie Models. Od początku do końca zweryfikowano {count} z {total}; reszta pochodzi z listy modeli dołączonej do audio.cpp i jest oznaczona jako niezweryfikowana. Strona każdego modelu mówi, który jest który.",
      many: "Każdy model głosowy w katalogu trzeba włączyć samemu: pojawia się w wyborze modeli w aplikacji dopiero po włączeniu go na stronie Models. Od początku do końca zweryfikowano {count} z {total}; reszta pochodzi z listy modeli dołączonej do audio.cpp i jest oznaczona jako niezweryfikowana. Strona każdego modelu mówi, który jest który.",
      other:
        "Każdy model głosowy w katalogu trzeba włączyć samemu: pojawia się w wyborze modeli w aplikacji dopiero po włączeniu go na stronie Models. Od początku do końca zweryfikowano {count} z {total}; reszta pochodzi z listy modeli dołączonej do audio.cpp i jest oznaczona jako niezweryfikowana. Strona każdego modelu mówi, który jest który.",
    },
    licences:
      "Licencje bardzo się różnią. Spośród wszystkich ({count}): niekomercyjne: {nonCommercial}; dopuszczające użytek komercyjny tylko pod warunkami (limity przychodów, obowiązek podania autorstwa, licencje na głos każdego mówcy): {conditional}; bez potwierdzonej licencji, traktowane jako niekomercyjne: {unknown}. Przy pracy komercyjnej przeczytaj opis konkretnego modelu, zanim wygenerujesz cokolwiek, co zamierzasz wydać.",
    cta: "Przeczytaj opisy licencji na /models",
  },
  close: {
    eyebrow: "Uruchamianie",
    title: "Głosy są w aplikacji",
    body: "Voice Studio, historie i Voice Lab to części Mirli. Korzystają z tego samego lokalnego serwera pod <code>{address}</code> i tej samej biblioteki, bez konta. Przed pierwszym odczytem potrzebujesz modelu syntezy mowy. Najpierw sprawdź jego licencję: licencje głosowe różnią się bardziej niż w jakiejkolwiek innej kategorii katalogu.",
    install: "Instrukcja instalacji",
    models: "Przeglądaj modele",
    studio: "Studio",
  },
};

export default voices;
