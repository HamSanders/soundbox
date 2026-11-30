import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Texto a voz, clonación de voz y guiones | Mirli",
    description:
      "Texto a voz, clonación de voz y guiones con varios hablantes en tu propio equipo. Modelos de voz de pesos abiertos ({count}), cada uno con su licencia. Varios son no comerciales.",
  },
  hero: {
    badge: "Texto a voz · clonación de voz · local",
    title: "Texto a voz, clonación de voz y guiones",
    lede: "Escribe una línea y obtén su lectura como un clip en tu biblioteca. Clona una voz a partir de un WAV que subas o de un sonido que ya hayas creado, y úsala en cualquier lugar donde iría un hablante integrado. Escribe un guion con hablantes, pausas y formas de decir cada línea, y el estudio lo lee línea a línea sobre una línea de tiempo que puedes reorganizar. Todo funciona en tu propio equipo, con modelos de pesos abiertos que tú eliges y descargas.",
    install: "Guía de instalación",
    models: "Ver los modelos de voz",
  },
  storyCaption:
    "Cada línea del guion es un clip en la pista de su hablante. Arrastra uno hacia antes y el guion se reordena para coincidir: la línea de tiempo marca el orden de lectura.",
  oneLine: {
    title: "Una línea, un clip",
    lede: "El caso más sencillo es una sola lectura.",
    library:
      "Escribe una línea, elige una voz y pulsa Speak. El resultado es un sonido normal en tu biblioteca: puedes etiquetarlo, buscarlo y exportarlo como WAV, y sigue ahí cuando sales de la página.",
    delivery:
      "La interpretación se ajusta aparte del texto. Si escribes <code>{cue}</code> en el texto, el modelo dice la palabra “{word}” en voz alta, así que la interpretación tiene sus propios controles. Mirli lee la tabla de parámetros de cada familia de modelos, y los controles que ves son los que acepta ese modelo. Un modelo sin controles de interpretación no muestra ninguno.",
  },
  hear: {
    title: "Escucha una voz",
    lede: "El comienzo de una entrada del blog de este sitio, leído por una voz en Chatterbox.",
  },
  stories: {
    title: "Un guion que se queda",
    lede: "Una historia es una lista ordenada de líneas. Cada línea tiene un lugar en el guion y una posición en la línea de tiempo.",
    perLine:
      "Escribe líneas, asigna un hablante a cada una y dales voz de una en una. La generación es por línea, así que cuando una lectura sale mal (una palabra mal pronunciada, una toma plana) regeneras esa línea y dejas el resto del guion como está.",
    timeline:
      "Las líneas se colocan en una línea de tiempo multipista. Puedes mover clips, dividirlos, reordenarlos y silenciar una pista. Cuando termines, la historia se exporta como un único WAV mezclado. Al borrar una historia, su audio se queda en la biblioteca, salvo que decidas eliminarlo también.",
    fromAudio:
      "Una historia también puede empezar desde un audio existente: dale un sonido de la biblioteca y se abre como historia, si quieres dividida en stems, cada uno en su propia pista.",
  },
  cast: {
    title: "Formar un reparto",
    lede: "Las voces tienen su propia biblioteca. Elige un hablante integrado o clona uno a partir de un clip.",
    builtIn: {
      title: "Voces integradas",
      body: "Muchas familias de modelos incluyen hablantes con nombre. Si guardas uno como voz, le das un nombre y unas notas propias, y así puedes asignar “el operador cansado” en cada guion y obtener siempre el mismo hablante.",
    },
    cloned: {
      title: "Voces clonadas",
      body: "Los modelos que admiten clonación toman un clip de referencia (un sonido que ya está en tu biblioteca o un WAV que subes) y leen texto nuevo con esa voz. En Voice Lab pruebas cada voz con una lectura de prueba antes de usarla en un guion.",
    },
    consent:
      "Casi ninguna de las licencias de estos modelos exige el permiso del hablante antes de clonar su voz. Conseguir ese consentimiento es responsabilidad tuya.",
  },
  tuning: {
    title: "Controles para cada modelo",
    lede: "El panel de parámetros se construye a partir de lo que acepta cada modelo. Al cambiar de modelo, los controles se reconstruyen.",
    definitions:
      "Mirli incluye definiciones de parámetros para <num>29 familias de modelos</num>, <num>165 controles</num> en total, entre deslizadores, números, interruptores, opciones y texto. Vienen del propio archivo de parámetros de audio.cpp y se contrastan con el código fuente de cada familia. Los ajustes de interpretación (“cómo debe decirse esta línea”) y los del muestreador (“cuánto debe esforzarse el muestreador”) se agrupan por separado.",
    unknownKeys:
      "Son opciones de la petición, y audio.cpp acepta claves desconocidas sin avisar, así que un parámetro mal escrito no da ningún error. Como el panel se construye a partir de las definiciones reales, nunca muestra un control que el modelo vaya a ignorar.",
    demo: "La demo muestra dos comportamientos de la app. Algunos parámetros no hacen nada hasta que otro está activado, así que los controles dependientes aparecen en gris hasta que se activa el que los habilita. Solo se envían los valores que cambias: si no cambias nada, la petición no lleva opciones y se aplican los valores por defecto del modelo.",
    shared:
      "El mismo panel controla los efectos de sonido y la música. Se muestra aquí porque los modelos de voz son los que más se pueden ajustar.",
  },
  agents: {
    title: "Los agentes también pueden escribir guiones y darles voz",
    lede: "Las herramientas de historias están en la misma superficie MCP que todo lo demás en Mirli.",
    tools:
      "Un agente conectado puede leer una línea suelta, crear una historia, añadir líneas con hablantes e interpretación por línea, revisarlas y darle voz al resultado, con los mismos endpoints que usa la app. Cada archivo generado vuelve con una ruta absoluta, así que el agente puede pasar la narración a ffmpeg o colocarla en un proyecto de video.",
    live: "La página de la historia mantiene una conexión abierta, así que las líneas que escribe un agente aparecen a medida que las escribe, sin recargar. La página Agents atribuye cada llamada al cliente que la hizo.",
  },
  models: {
    title: "Modelos de voz ({count}), cada uno con su licencia y su estado de verificación",
    lede: "La voz es la categoría más grande del catálogo, con {count} de los {total} modelos entre texto a voz, conversión de voz y clonación. Sus licencias son también las que más varían.",
    verified: {
      one: "Todos los modelos de voz del catálogo son opcionales: solo aparecen en el selector de la app después de activarlos en la página Models. Uno de los {total} se ha verificado de principio a fin; el resto viene de la lista de modelos que incluye audio.cpp y está marcado como no verificado. La página de cada modelo indica cuál es el caso.",
      other:
        "Todos los modelos de voz del catálogo son opcionales: solo aparecen en el selector de la app después de activarlos en la página Models. {count} de los {total} se han verificado de principio a fin; el resto viene de la lista de modelos que incluye audio.cpp y está marcado como no verificado. La página de cada modelo indica cuál es el caso.",
    },
    licences:
      "Las licencias varían mucho. De los {count}: no comerciales, {nonCommercial}; con uso comercial solo bajo condiciones (límites de ingresos, obligación de atribución, licencias por voz), {conditional}; sin licencia confirmada y, por tanto, tratados como no comerciales, {unknown}. Para un trabajo comercial, lee la ficha del modelo concreto antes de generar nada que pienses publicar.",
    cta: "Lee los análisis de licencias en /models",
  },
  close: {
    eyebrow: "Cómo usarlo",
    title: "Las voces vienen con la app",
    body: "Voice Studio, las historias y Voice Lab forman parte de Mirli. Usan el mismo servidor local en <code>{address}</code> y la misma biblioteca, sin cuenta. Antes de tu primera lectura necesitas un modelo de texto a voz. Revisa antes su licencia: las licencias de voz varían más que las de cualquier otra categoría del catálogo.",
    install: "Guía de instalación",
    models: "Explorar los modelos",
    studio: "El estudio",
  },
};

export default voices;
