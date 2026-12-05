import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Kit de prensa | Mirli",
    description:
      "Descripciones para citar, una ficha técnica y videos, capturas de pantalla y logotipos descargables para quien cubra Mirli, la app gratuita que genera efectos de sonido, música y voz en tu propio equipo.",
    imageAlt: "Kit de prensa de Mirli",
  },
  hero: {
    eyebrow: "Kit de prensa",
    title: "Mirli, para quien escriba o grabe sobre él",
    lede: "Todo lo que hay en esta página se puede usar libremente para hablar de Mirli, y se agradece que se cite la fuente. Las cifras vienen del README, del catálogo de modelos y de pruebas medidas en un solo equipo, y cada archivo de abajo se descarga directamente.",
    videos: "Videos",
    contact: "Contacto",
  },
  describe: {
    title: "En una frase",
    body: "Cita cualquiera de estas dos tal como están. Mirli es una sola palabra, con M mayúscula. Antes se llamaba Soundbox, y el repositorio de GitHub todavía lleva ese nombre.",
    copy: "Copiar",
    line: {
      label: "Una frase",
      copyLabel: "Copiar la frase",
      text: "Mirli es una app gratuita y de código abierto que genera efectos de sonido, música y voz en tu propio equipo a partir de modelos de IA de pesos abiertos, sin cuenta y sin subir nada.",
    },
    paragraph: {
      label: "Un párrafo",
      copyLabel: "Copiar el párrafo",
      text: "Mirli es una app gratuita con licencia MIT para Windows y macOS que genera efectos de sonido, música, canciones con letra y voz en tu propio equipo. Ejecuta modelos de pesos abiertos con audio.cpp, un runtime en C++, así que no hay que instalar Python. No se sube nada y no hay cuenta. Cuatro modelos están verificados de principio a fin y activados por defecto; se pueden activar {optIn} más, la mayoría de texto a voz, y cada uno muestra su licencia antes de descargarse. En una RTX 5080, un efecto de sonido de cinco segundos tarda 1.3 segundos con el modelo ya cargado. Los clips se pueden organizar en una línea de tiempo multipista, y un servidor MCP integrado permite que agentes de programación como Claude Code y Cursor creen sonidos y los guarden en un proyecto.",
    },
  },
  facts: {
    title: "Ficha técnica",
    items: {
      price: { term: "Precio", detail: "Gratis, sin suscripción, créditos ni cuenta." },
      licence: {
        term: "Licencia",
        detail:
          "Mirli en sí es MIT. Los pesos de cada modelo tienen su propia licencia, que se muestra antes de descargar y que decide lo que puedes hacer con el resultado.",
      },
      runsOn: {
        term: "Funciona en",
        detail:
          "Tu propio equipo. Las GPU NVIDIA usan CUDA y Apple silicon usa Metal. Sin una GPU compatible se ejecuta en la CPU, donde un clip tarda minutos en lugar de segundos. Funciona sin conexión una vez descargados los pesos.",
      },
      runtime: {
        term: "Runtime",
        detail:
          "Todos los modelos se ejecutan con <link>audio.cpp</link>, un runtime nativo en C++, así que no hace falta ni Python ni el CUDA toolkit.",
      },
      models: {
        term: "Modelos",
        detail:
          "Verificados de principio a fin y activados por defecto: {verified} (Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo y MiniMax Music 3). Se pueden activar {optIn} más, 45 de ellos de texto a voz.",
      },
      makes: {
        term: "Qué crea",
        detail:
          "Efectos de sonido y ambientes, instrumentales, canciones a partir de una letra, voz, voces clonadas, conversión de voz y separación de stems.",
      },
      install: {
        term: "Instalación",
        detail:
          "Instaladores para Windows 10 y 11 (x64) y macOS (Apple silicon e Intel). Linux x64 como AppImage o .deb, y Docker para un servidor sin pantalla.",
      },
      agents: {
        term: "Para agentes",
        detail:
          "Un servidor MCP para Claude Code, Cursor y cualquier otro cliente MCP (herramientas: {tools}), tres skills de agente (entre ellas un pase de sonido completo para juegos) y una API HTTP local.",
      },
      data: {
        term: "Datos",
        detail:
          "El audio se guarda como archivos WAV en ~/.soundbox, y la biblioteca es un único archivo SQLite junto a ellos. No se envía nada a ninguna parte.",
      },
    },
  },
  timings: {
    title: "Cuánto tarda una generación",
    body: "Medido en una RTX 5080 (16 GB) con audio.cpp 0.9.2. En caliente significa que el modelo ya estaba cargado. Una GPU más pequeña es más lenta, y solo con la CPU el mismo clip tarda minutos.",
    request: "Petición",
    model: "Modelo",
    time: "Tiempo",
    rows: {
      sfx: { what: "Efecto de sonido de 5 s", time: "1.3 s en caliente, 11.8 s en frío" },
      instrumental: { what: "Instrumental de 10 s", time: "8.0 s" },
      song: { what: "Canción con letra de 15 s", time: "15 s en caliente, 151 s en la primera carga" },
      orchestral: { what: "Pieza orquestal de 15 s", time: "42 s" },
    },
  },
  videos: {
    title: "Videos",
    body: 'Úsalos completos o recortados para hablar de Mirli, y se agradece que se cite la fuente. Cada uno es un MP4 H.264 de menos de 10 MB, que X acepta tal cual. En los videos "Dale vida a tu ___", cada sonido se generó en Mirli a partir del prompt que aparece en pantalla.',
    vertical: "Vertical",
    poster: "Póster",
    note: "Los videos del recorrido, de cómo funciona por dentro y de agentes terminan con la dirección anterior del proyecto, <old>{old}</old>, que redirige a <new>{new}</new>. El video de cómo funciona por dentro se montó con la {version}, así que su etiqueta de versión es más antigua que la versión actual.",
    items: {
      vibe: {
        title: "El recorrido de 30 segundos",
        goodFor: "Qué crea Mirli y para quién es, montado sobre una canción generada con él.",
      },
      tech: {
        title: "Por dentro",
        goodFor:
          "audio.cpp en lugar de un entorno de Python, el cambio de modelos y tiempos de generación medidos. Pensado para un público técnico.",
      },
      agents: {
        title: "Agentes y MCP",
        goodFor:
          "Un agente pide un portazo por MCP y recibe la ruta a un WAV. Pensado para hablar de herramientas de programación con IA.",
      },
      games: {
        title: "Dale vida a tus juegos",
        goodFor: "Claude Code crea seis sonidos y los integra en un pequeño juego de Godot.",
      },
      models3d: {
        title: "Dale vida a tus modelos 3D",
        goodFor: "Una criatura muda de Blender despierta, parlotea y ruge.",
      },
      playlist: {
        title: "Dale vida a tu playlist",
        goodFor:
          "Seis pistas de tres modelos llenan una playlist vacía. Dos de ellas son canciones con letra.",
      },
      hauntedHouse: {
        title: "Dale vida a tu casa encantada",
        goodFor: "Una casa encantada silenciosa recibe siete efectos de sonido y una base musical, para Halloween.",
      },
      gamesVertical: {
        title: "Dale vida a tus juegos (vertical)",
        goodFor: "El mismo video, montado para Shorts, Reels y TikTok.",
      },
      playlistVertical: {
        title: "Dale vida a tu playlist (vertical)",
        goodFor: "El mismo video, montado para Shorts, Reels y TikTok.",
      },
    },
  },
  stills: {
    title: "Capturas de pantalla y GIF",
    body: "Tomadas de la app en funcionamiento con su tema oscuro. Haz clic en una para ver el archivo a tamaño completo.",
    gifs: "GIF",
    items: {
      studio: {
        alt: "El estudio de Mirli: un guion repartido entre tres voces sobre una línea de tiempo con narración, diálogo, una base musical, ambiente y efectos de sonido en cinco pistas",
        caption: "El estudio, con un guion repartido entre tres voces sobre la línea de tiempo.",
      },
      sfx: {
        alt: "La página SFX: el editor de prompts junto a diez efectos de sonido con sus distintivos de licencia, sus modelos y sus duraciones",
        caption: "La página de efectos de sonido. Cada toma conserva su prompt, su modelo y su semilla.",
      },
      music: {
        alt: "La página Music: un formulario con modelo, licencia, interruptor de letra, estilos y tempo junto a siete pistas generadas, con una en el reproductor",
        caption: "La página de música acepta un prompt de estilo o una letra.",
      },
      models: {
        alt: "La página Models: los paquetes Fast, Balanced, Quality y Max, cada uno con un modelo para efectos de sonido, música y voz y su tamaño",
        caption: "Los paquetes de modelos instalan un modelo de cada tipo: efectos de sonido, música y voz.",
      },
      agents: {
        alt: "La página Agents: recuento de llamadas del día, comandos de conexión para copiar y pegar y los clientes MCP que se han conectado",
        caption: "La página de agentes muestra cada cliente MCP que se ha conectado y lo que ha llamado.",
      },
      library: {
        alt: "La biblioteca de Mirli: música, efectos de sonido y voz en una sola lista con distintivos de licencia, modelos y duraciones, sobre el reproductor",
        caption: "Efectos de sonido, música y voz en una sola biblioteca.",
      },
      voiceLab: {
        alt: "Voice Lab: voces guardadas en tarjetas y en una tabla, clonadas de un clip o integradas en un modelo, con el número de lecturas que ha hecho cada una",
        caption: "Voces guardadas y clonadas en Voice Lab.",
      },
      threeModels: {
        alt: "El mismo prompt y la misma semilla generados con Stable Audio 3.0 Small Music, MiniMax Music 3 y ACE-Step 1.5 Turbo, con los tiempos de generación medidos en una RTX 5080",
        caption: "El mismo prompt en tres modelos de música, con sus tiempos de generación.",
      },
      timings: {
        alt: "Tiempos de generación de los modelos verificados de Mirli, medidos en una RTX 5080",
        caption: "Tiempos de generación medidos en una RTX 5080.",
      },
      swapModels: {
        alt: "Cambiar el modelo detrás de un prompt en Mirli",
        caption: "Cambiar el modelo detrás de un prompt.",
      },
      noPython: {
        alt: "La configuración habitual de Python para un modelo, tachada y sustituida por un único binario nativo de audio.cpp",
        caption: "Un único binario nativo en lugar de un entorno de Python.",
      },
    },
  },
  brand: {
    title: "Marca, colores y tipografía",
    body: "La marca es una M dibujada con un solo trazo que empieza como una onda de sonido, sobre un recuadro redondeado. Usa el recuadro que mejor vaya con tu fondo, y por favor no le cambies el color ni la redibujes.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Recuadro Dusk", alt: "La marca de Mirli, recuadro Dusk" },
      paper: { label: "Recuadro Paper", alt: "La marca de Mirli, recuadro Paper" },
    },
    colours: "Colores",
    colourUses: {
      dusk: "El fondo del tema oscuro: un gris oscuro cálido, nunca negro puro.",
      paper: "El fondo del tema claro, y el texto sobre Dusk.",
      ink: "El texto sobre Paper, la marca y los botones.",
      chalk: "Etiquetas y texto secundario sobre Dusk.",
      beak: "Donde está sonando algo: el cursor de reproducción, un modelo en marcha. Un punto o una línea fina, nunca texto.",
    },
    type: "Tipografía",
    typeBody:
      "<display>Big Shoulders Display</display>, una fuente condensada de cartel, solo para la marca, el logotipo y los títulos de página; <inter>Inter</inter> para la interfaz y todo lo que se lee con calma; y <courier>Courier Prime</courier> para las etiquetas y la línea de registro bajo cada sonido. Las tres son gratuitas con la SIL Open Font License.",
  },
  links: {
    title: "Enlaces",
    items: {
      source: "Código fuente en GitHub",
      release: "Descargar la última versión",
      docs: "Documentación",
      sfx: "Muestras de efectos de sonido",
      music: "Muestras de música",
      models: "Modelos y licencias",
      mcp: "El servidor MCP",
    },
  },
  contact: {
    title: "Contacto",
    email:
      "Anthony Saviano es el fundador de Mirli. Para entrevistas, preguntas sobre reseñas o un archivo en otro formato, escribe a <mail>{email}</mail>. Inversores y socios pueden escribir a <invest>{investorEmail}</invest>.",
    issue:
      "Para entrevistas, preguntas sobre reseñas o un archivo en otro formato, <issue>abre una incidencia en GitHub</issue>.",
  },
};

export default press;
