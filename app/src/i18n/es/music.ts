import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Generador gratuito de música con IA: canciones e instrumentales | Mirli",
    description:
      "Crea instrumentales y canciones con letra a partir de un prompt de texto. Mirli es un generador de música con IA gratuito y de código abierto. Escucha {count} pistas, del amapiano y el drill a lo orquestal y el chiptune, y copia el prompt exacto de cada una.",
    breadcrumb: "Música",
    playlist: "Música hecha con Mirli",
  },
  rail: {
    listen: "Escuchar",
    learn: "Aprender",
    links: {
      featured: "Destacadas",
      trending: "Populares ahora",
      instrumental: "Instrumental",
      vocal: "Cantadas con letra",
      "game-music": "Música para videojuegos",
      artists: "Más muestras",
      "music-flow": "Cómo se hace una pista",
      craft: "Cómo escribir el prompt",
      agents: "Para agentes",
      why: "Gratis y abierto",
      faq: "Preguntas",
    },
    cta: {
      title: "Crea la tuya",
      body: "Puedes copiar, editar y volver a generar cualquier prompt de esta página.",
      action: "Abrir el generador",
    },
  },
  player: {
    play: "Reproducir {title}",
    pause: "Pausar {title}",
    copyPrompt: "Copiar prompt",
    copyCurrent: "Copiar el prompt de esta pista",
  },
  kind: {
    sung: "cantada",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Gratis · Código abierto · Pistas para escuchar: {count}",
    title: "Generador gratuito de música con IA",
    lede: "Describe una pista y Mirli la crea: un instrumental a partir de un prompt de estilo, o una canción completa que canta la letra que tú escribiste. Es una alternativa gratuita y de código abierto a Suno, sin cuenta y sin pagar por pista.",
    body: "Cada pista de esta página incluye el prompt exacto que la creó. Dale al play, copia el prompt, cambia los instrumentos o el tempo y crea la tuya.",
    generate: "Genera la tuya",
    listen: "Escucha primero",
    featured: "Destacadas",
  },
  featured: {
    title: "Destacadas",
    lede: "Una muestra del catálogo, del synthwave al híbrido orquestal y al power pop cantado. Dale al play en una portada para escucharla, o ábrela para leer el prompt y la letra.",
  },
  trending: {
    title: "Populares ahora",
    lede: "Escenas actuales ({count}), del amapiano y el drill melódico a los corridos tumbados, el hyperpop y el UK garage, cada una con una toma de veinte segundos en un género que ya conoces.",
    note: "La lista de géneros es una foto de las escenas actuales. Ninguno de estos prompts nombra a un artista ni un disco. Nombran instrumentos, ritmos y técnicas de producción, que es a lo que responden los modelos.",
  },
  instrumental: {
    title: "Música instrumental",
    lede: "Loops y piezas ({count}) pensados para sonar bajo la jugabilidad, el diálogo o una película, creados con Stable Audio 3.0 Small Music. Cada fila muestra su prompt, para que puedas copiarlo y cambiar los instrumentos, el tempo o el ambiente.",
  },
  vocal: {
    title: "Canciones con letra",
    lede: "Canciones ({count}) de ACE-Step, el modelo que toma una letra y la canta. Escribe la letra, describe el estilo y él la interpreta. La página de cada pista muestra la letra exacta de la toma.",
  },
  gameMusic: {
    title: "Música para videojuegos",
    lede: "Temas, loops y stingers ({count}) de las páginas de efectos de sonido: bandas sonoras de 8 bits y chiptune, temas de jefe final, fanfarrias y coros. Cada uno enlaza a su página de muestras, donde están los demás sonidos de su categoría.",
  },
  artists: {
    title: "Más muestras",
    lede: "Veinte pistas más, cada una con su propio estilo. Dale al play para escuchar una, o copia su prompt y añade tus propias indicaciones para crear algo parecido.",
    sub: "Más muestras · {genre}",
    play: "{name}, pista característica",
    copy: "Copiar el prompt de la persona {name}",
  },
  craft: {
    title: "Cómo escribir el prompt de una pieza musical",
    lede: "Tres hábitos cambian el resultado más que cualquier otra cosa.",
    items: {
      instruments: {
        heading: "Nombra los instrumentos y cómo se tocan",
        body: "“Música épica de batalla” no le da al modelo nada que orquestar. “Ostinato staccato de cuerdas graves, golpes de sección de metales, taikos en el primer tiempo” nombra cada parte y cómo se toca, y el resultado vuelve como un arreglo. Nombrar las partes es lo que más diferencia una primera toma que te quedas de una que repites.",
      },
      tempo: {
        heading: "Fija el tempo en BPM",
        body: "Un número de BPM mueve el resultado más que “rápido”, “enérgico” e “intenso” juntos, porque el modelo no tiene nada que interpretar. Fíjalo siempre que importe el ritmo (165 para una persecución, 68 para un blues lento) y usa adjetivos para el timbre.",
      },
      lyrics: {
        heading: "Escribe letras lo bastante cortas para que quepan",
        body: "ACE-Step canta el bloque de letra palabra por palabra, y en una generación de 20 segundos caben unas pocas líneas. Si le das una estrofa entera, acelera las sílabas o corta el final sin avisar. Usa dos o cuatro líneas cortas repetidas, etiquetadas como [verse] o [chorus]. Pon la descripción de la voz en el prompt: el campo de letra solo se lee como palabras que cantar.",
      },
    },
  },
  agents: {
    title: "Deja que un agente componga la banda sonora",
    mcp: "Mirli ejecuta un servidor MCP, así que un agente de programación puede crear música igual que tú. Llama a <code>soundbox.generate</code> con un prompt, y un bloque de letra si la pista debe ser cantada, y recibe la ruta de un WAV que puede colocar directamente en un juego, un video o una app.",
    api: "Todas las pistas de esta página se produjeron con la API HTTP sobre la que está construido ese servidor, así que lo que oyes es lo que un agente puede crear.",
    connect: "Conectar un agente",
    reference: "Referencia de la API y MCP",
  },
  why: {
    title: "Gratis, de código abierto y tuyo",
    free: "Mirli es gratuito y tiene licencia MIT. No hay cuenta, ni clave de API, ni pago por pista, y no impone condiciones propias sobre lo que generas.",
    local:
      "Los modelos de música son de pesos abiertos y se ejecutan en tu propio equipo, así que tus prompts y tus pistas se quedan contigo, y sigue funcionando sin red una vez descargados los pesos.",
    terms:
      "Cada pista indica el modelo que la creó, porque las condiciones de uso comercial las pone el modelo. Las pistas cantadas usan ACE-Step, que es MIT. Las instrumentales usan Stable Audio 3.0 Small Music, gratuito para uso comercial por debajo de USD $1M de ingresos anuales. <terms>Lee las condiciones de cada modelo</terms>.",
  },
  faq: {
    title: "Preguntas",
    items: {
      commercial: {
        question: "¿Puedo usar esta música en un juego o video comercial?",
        answer:
          "Depende del modelo que generó la pista; cada fila lo indica. Las instrumentales vienen de Stable Audio 3.0 Small Music, bajo la Stability AI Community License: uso comercial gratuito por debajo de USD $1M de ingresos anuales, y licencia Enterprise obligatoria por encima. Las pistas cantadas vienen de ACE-Step 1.5, cuyo archivo LICENSE es MIT: se permite el uso comercial sin ningún límite. La música para videojuegos viene de ACE-Step 1.5 XL Turbo (el coro del tráiler, de ACE-Step 1.5 Turbo), con la misma licencia MIT. Mirli en sí es MIT y no impone condiciones sobre lo que generas.",
      },
      length: {
        question: "¿Cuánto puede durar una pista generada?",
        answer:
          "Stable Audio 3.0 Small Music genera hasta 120 segundos de una vez y ACE-Step hasta 60. Las pistas del catálogo duran unos 20 segundos y la música para videojuegos entre 8 y 30, lo que dura un loop o una pieza corta. Para algo más largo que el límite, genera secciones y júntalas.",
      },
      vocals: {
        question: "¿Qué modelo uso para música con voz?",
        answer:
          "ACE-Step. Stable Audio no tiene voz y no puede cantar palabras; si le pides un estribillo, obtienes un instrumental con una melodía principal donde iría la voz. ACE-Step recibe un campo de letra aparte y lo canta palabra por palabra, y el prompt define el género y la instrumentación.",
      },
      cloud: {
        question: "¿Esto funciona en la nube?",
        answer:
          "No. Los dos modelos se ejecutan en tu propio equipo con audio.cpp, un binario nativo, a partir de pesos GGUF cuantizados. No hay entorno de Python, ni cuenta, ni clave de API, ni pago por pista. Una vez descargados los pesos, funciona sin red. Las pistas de esta página se generaron así con una sola GPU de escritorio.",
      },
      durations: {
        question: "¿Por qué las duraciones no coinciden con lo pedido?",
        answer:
          "Todas las pistas de aquí pidieron 20 segundos y salieron con entre 10.7 y 20.0. Los modelos de audio por difusión generan una longitud latente que solo se corresponde aproximadamente con segundos, así que la duración pedida es un objetivo. Si necesitas una duración exacta, genera algo más largo y recórtalo.",
      },
      agents: {
        question: "¿Puede un agente generarlas en mi lugar?",
        answer:
          "Sí. Mirli ofrece un servidor MCP, así que un agente de programación puede llamar a soundbox.generate con un prompt y un bloque de letra y recibir la ruta absoluta de un WAV que puede colocar en un proyecto. Todas las pistas de esta página se produjeron con la API HTTP sobre la que está construido ese servidor.",
      },
    },
  },
  related: {
    title: "Colecciones relacionadas",
    lede: "Más bandas sonoras para videojuegos y el resto del catálogo.",
    links: {
      "8bit": "Música de fondo de 8 bits",
      chiptune: "Música chiptune",
      sfx: "Todas las colecciones de efectos de sonido",
      models: "Los modelos que ejecuta Mirli",
    },
  },
  footer:
    "Esta página no representa a ningún artista, lanzamiento ni disco real. El audio lo crearon los modelos indicados en cada pista y se codificó en MP3 para la web; cada archivo se descarga completo. <github>Mirli en GitHub</github>.",
};

export default music;
