import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Servidor MCP para generar sonido en local | Mirli",
    description:
      "Conecta Claude Code, Claude Desktop, Cursor o cualquier cliente MCP a Mirli con una línea. Los efectos de sonido, la música y la voz se generan en tu propia GPU y se devuelven como rutas de archivo absolutas. Sin clave de API, sin cuenta, sin pagar por generación.",
    imageAlt: "El único comando que conecta Claude Code con el servidor MCP de Mirli",
  },
  hero: {
    eyebrow: "Servidor MCP",
    title: "Dale a tu agente un estudio de sonido",
    lede: "Efectos de sonido, música y voz, generados en tu propio equipo y devueltos como rutas de archivo que tu agente puede usar. Una línea conecta Claude, Cursor, VS Code, Codex o cualquier cliente MCP.",
    facts: {
      noKey: "Sin clave de API ni cuenta",
      free: "Gratis en cada generación",
      gpu: "Funciona en tu GPU",
      paths: "Devuelve rutas de archivo",
    },
    download: "Descargar Mirli",
    reference: "Referencia de herramientas",
    running:
      "Mirli tiene que estar abierto: el servidor vive dentro de la app, en <code>127.0.0.1:17494</code>. Nada sale de tu equipo.",
  },
  setup: {
    title: "Configura tu cliente",
    intro:
      "Primero instala y abre Mirli (<install>la guía de instalación</install> explica cómo descargar los pesos de los modelos). No hay un proceso aparte: si la app está abierta, el servidor está activo. Después elige tu cliente. Cada entrada se ha contrastado con la documentación MCP del propio fabricante, enlazada al final de cada una.",
    then: "Después pide un sonido con lenguaje normal, por ejemplo: “{prompt}”",
  },
  path: {
    title: "Lo que recibes es una ruta",
    body: "Cada resultado de <code>soundbox.generate</code> incluye una ruta absoluta a un WAV en tu disco. El agente no tiene que decodificar base64, ni lidiar con una URL firmada que caduca, ni cambiar un id por bytes en una segunda llamada. Su siguiente paso es trabajo normal de terminal:",
    copy: "Copiar el ejemplo de ffmpeg",
    why: "Esto funciona porque el agente y Mirli se ejecutan en el mismo equipo y comparten el sistema de archivos.",
  },
  example: {
    title: "Un ejemplo completo",
    intro: "Un turno con una llamada a una herramienta, que produce un archivo, tal como aparece en el chat de tu agente.",
    hear: "Escucha una puerta parecida",
    caption:
      "El segundo paso es una simple copia en la terminal, porque el primero devolvió una ruta en el mismo disco. El texto del chat está escrito para esta ilustración; la llamada y la forma de su resultado son reales.",
    longer: "Para una sesión más larga, mira a <post>Claude Code haciendo seis sonidos para un juego de Godot</post>, con las llamadas reales, un jingle que falló y la repetición.",
  },
  skills: {
    title: "Skills",
    body: "Mirli también incluye tres skills de agente. Uno crea efectos de sonido sueltos, otro escribe y pone voz a escenas e historias, y otro hace un pase de sonido completo: lee el código de un juego, deduce cada sonido que necesita, los genera y los conecta. Instálalos desde la página Agents de la app o con <code>soundbox skills install</code>, y Claude Code los detecta. Cursor y Codex usan los mismos skills. <docs>Cómo funcionan los skills</docs>.",
  },
  tools: {
    title: "Las herramientas que recibe tu agente",
    intro:
      "Herramientas: {tools}. Grupos: {groups}. Los argumentos, los valores por defecto y la forma de lo que devuelven están en <reference>la referencia de herramientas</reference>.",
    slow: "lenta",
    destructive: "destructiva",
    groups: {
      sounds: {
        title: "Sonidos",
        intro:
          "Crea un efecto de sonido y vuelve a encontrarlo. Cada resultado que es un sonido incluye una ruta absoluta a un WAV en este equipo, así que a partir de ahí el agente puede usar sus herramientas de archivos de siempre.",
      },
      voices: {
        title: "Voces",
        intro:
          "Las palabras habladas van por otro camino: soundbox.generate no las dice. speak es la lectura puntual. Lo que quieras conservar y retocar, ponlo en una historia.",
      },
      stories: {
        title: "Historias",
        intro:
          "Una historia es un guion que se conserva. Cada línea tiene una posición en el tiempo, se puede volver a leer por separado y sigue ahí después de la conversación que la creó.",
      },
      arrangement: {
        title: "Arreglo",
        intro:
          "La línea de tiempo que hay debajo de una historia: en qué pista está cada clip, a qué volumen suena y qué muestra el estudio cuando lo abres.",
      },
      studio: {
        title: "El estudio abierto",
        intro:
          "El estudio tal como la persona lo ve ahora mismo: el cursor de reproducción, la selección, los paneles. Las ediciones pasan por los controles del propio estudio, así que cada una queda en su historial de deshacer. Necesita un estudio abierto en la app.",
      },
      audiobooks: {
        title: "Audiolibros",
        intro:
          "Un libro son capítulos, y cada capítulo es una historia. Importa un manuscrito, ordena su texto y sus capítulos, asigna el reparto, corrige pronunciaciones, ponle voz, añade música debajo y luego masterízalo y expórtalo, todo desde un agente. Un libro eliminado va a la papelera.",
      },
    },
  },
  models: {
    title: "Los modelos a los que llega",
    intro:
      "Mirli ejecuta modelos de pesos abiertos en local y no entrena los suyos. La licencia de cada modelo se muestra antes de descargarlo. El resultado es tuyo, y las condiciones del modelo determinan lo que puedes hacer con él. <code>list_models</code> informa de lo mismo como <code>commercial_use</code>, para que un agente pueda comprobarlo antes de generar.",
    licence: {
      yes: "Uso comercial",
      conditional: "Uso comercial (con condiciones)",
      no: "No comercial",
      unknown: "Licencia sin confirmar",
    },
  },
  faq: {
    title: "Preguntas",
    setup: "Configura tu cliente",
    reference: "Leer la referencia de herramientas",
    items: {
      what: {
        question: "¿Qué es MCP?",
        answer:
          "El Model Context Protocol es un estándar abierto para dar a un agente de IA herramientas que puede llamar. Mirli ejecuta un servidor MCP dentro de su propio proceso, así que un agente conectado a él puede generar efectos de sonido, música y voz, y organizarlos, sin que salgas de la conversación en la que ya estás.",
      },
      clients: {
        question: "¿Qué clientes funcionan con él?",
        answer:
          "Cualquiera que hable MCP. Claude Code, Codex, Devin y opencode reciben la URL con un solo comando; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue y Antigravity la reciben en un archivo de configuración, y Cursor, VS Code, Goose y LM Studio también tienen enlaces de instalación con un clic. Claude Desktop solo ejecuta servidores stdio desde su configuración, así que se conecta mediante el puente mcp-remote. La sección de configuración de esta página tiene los pasos exactos para cada uno.",
      },
      key: {
        question: "¿Necesito una clave de API?",
        answer:
          "No. No hay clave ni cuenta, porque no hay autenticación ni nube: el servidor escucha en 127.0.0.1 y el agente se ejecuta en el mismo equipo. Por HTTP no hay nada que instalar en el lado del agente.",
      },
      cost: {
        question: "¿Cuánto cuesta cada generación?",
        answer:
          "Nada. La generación se hace en tu propia GPU con modelos de pesos abiertos que has descargado, así que no hay cobro por segundo ni suscripción para acceder a los modelos. Mirli en sí tiene licencia MIT.",
      },
      time: {
        question: "¿Cuánto tarda una generación?",
        answer:
          "De segundos a un minuto, según el modelo y la duración del clip. La llamada a la herramienta se bloquea hasta que el audio está escrito en disco, así que el agente recibe un archivo terminado y no tiene que consultar el estado de ningún trabajo.",
      },
      commercial: {
        question: "¿Puedo usar el resultado con fines comerciales?",
        answer:
          "Depende del modelo. La licencia de cada modelo figura en su página, y la herramienta list_models informa de commercial_use como yes, no o conditional, así que un agente que trabaja en algo comercial puede comprobarlo antes de generar.",
      },
      leaves: {
        question: "¿Sale algo de mi equipo?",
        answer:
          "No. Los pesos están en tu disco, la inferencia se ejecuta en tu equipo y el WAV se escribe en tu sistema de archivos.",
      },
      ownAgent: {
        question: "¿Puedo usarlo con mi propio agente?",
        answer:
          "Sí. Cualquier cliente MCP puede conectarse por HTTP con la misma URL; nada en el servidor es específico de Claude. Si prefieres no usar MCP, llama a la API HTTP que expone el mismo servidor local.",
      },
      open: {
        question: "¿Tengo que dejar la app abierta?",
        answer:
          "Sí. El servidor MCP se ejecuta dentro del proceso principal de Mirli, así que no hay un proceso aparte que arrancar. Si la app está abierta, las herramientas están disponibles. Si no, las herramientas devuelven un error con instrucciones claras; no arrancan una segunda copia que competiría por la GPU.",
      },
    },
  },
  clients: {
    picker: "Cliente MCP",
    formerlyTitle: "{name} (antes {formerly})",
    serverUrl: "URL del servidor",
    copyUrl: "Copiar la URL del servidor MCP",
    fullSetup: "Configuración completa de {name}",
    needsNode: "Necesita Node.js para el puente stdio",
    formerly: "antes {formerly}",
    http: "se conecta directamente por HTTP",
    bridge: "se conecta mediante un puente stdio",
    configLives: "Dónde está la configuración",
    checkWorked: "Comprueba que funciona",
    clientList: "La lista de clientes MCP",
    vendorDocs: "Documentación MCP de {name}",
  },
};

export default mcp;
