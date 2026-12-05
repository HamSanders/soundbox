import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Serveur MCP pour générer des sons en local | Mirli",
    description:
      "Connectez Claude Code, Claude Desktop, Cursor ou n'importe quel client MCP à Mirli en une ligne. Effets sonores, musique et voix sont générés sur votre propre GPU et renvoyés sous forme de chemins de fichiers absolus. Pas de clé d'API, pas de compte, pas de facturation à la génération.",
    imageAlt: "La commande unique qui connecte Claude Code au serveur MCP de Mirli",
  },
  hero: {
    eyebrow: "Serveur MCP",
    title: "Offrez un studio son à votre agent",
    lede: "Effets sonores, musique et voix, générés sur votre propre machine et renvoyés sous forme de chemins de fichiers que votre agent peut utiliser. Une ligne suffit pour connecter Claude, Cursor, VS Code, Codex ou n'importe quel client MCP.",
    facts: {
      noKey: "Ni clé d'API ni compte",
      free: "Aucun coût par génération",
      gpu: "Tourne sur votre GPU",
      paths: "Renvoie des chemins de fichiers",
    },
    download: "Télécharger Mirli",
    reference: "Référence des outils",
    running:
      "Mirli doit être lancé : le serveur vit dans l'application, sur <code>127.0.0.1:17494</code>. Rien ne quitte votre machine.",
  },
  setup: {
    title: "Configurez votre client",
    intro:
      "Installez et lancez d'abord Mirli (<install>le guide d'installation</install> explique comment télécharger les poids des modèles). Il n'y a pas de démon séparé : si l'application tourne, le serveur est actif. Choisissez ensuite votre client. Chaque fiche a été vérifiée par rapport à la documentation MCP de l'éditeur, liée en bas de chacune.",
    then: "Demandez ensuite un son en langage courant, par exemple : « {prompt} »",
  },
  path: {
    title: "Ce qui revient, c'est un chemin",
    body: "Chaque résultat de <code>soundbox.generate</code> contient le chemin absolu d'un WAV sur votre disque. L'agent n'a pas de base64 à décoder, pas d'URL signée qui expire, pas d'identifiant à échanger contre des octets lors d'un second appel. L'étape suivante, c'est du travail shell ordinaire :",
    copy: "Copier l'exemple ffmpeg",
    why: "Cela fonctionne parce que l'agent et Mirli tournent sur la même machine et partagent un système de fichiers.",
  },
  example: {
    title: "Un exemple concret",
    intro: "Un tour, un appel d'outil, un fichier produit, tel qu'il apparaît dans le chat de votre agent.",
    hear: "Écouter une porte similaire",
    caption:
      "La seconde étape est une simple copie shell, parce que la première a renvoyé un chemin sur le même disque. La formulation du chat a été écrite pour cette illustration ; l'appel et la forme de son résultat sont réels.",
    longer: "Pour une session plus longue, regardez <post>Claude Code créer six sons pour un jeu Godot</post>, avec les vrais appels, un jingle raté et la reprise.",
  },
  skills: {
    title: "Skills",
    body: "Mirli fournit aussi trois skills d'agent. L'un crée des effets sonores isolés, un autre écrit et met en voix des scènes et des histoires, et le dernier fait une passe son complète : il lit le code d'un jeu, déduit chaque son nécessaire, les génère et les branche. Installez-les depuis la page Agents de l'application, ou avec <code>soundbox skills install</code>, et Claude Code les prend en compte. Cursor et Codex acceptent les mêmes skills. <docs>Comment fonctionnent les skills</docs>.",
  },
  tools: {
    title: "Les outils que reçoit votre agent",
    intro:
      "{tools} outils, répartis en {groups} groupes. Les arguments, valeurs par défaut et formes de retour sont dans <reference>la référence des outils</reference>.",
    slow: "lent",
    destructive: "destructif",
    groups: {
      sounds: {
        title: "Sons",
        intro:
          "Créer un effet sonore et le retrouver. Chaque résultat de type son contient le chemin absolu d'un WAV sur cette machine : l'agent peut ensuite utiliser ses outils de fichiers habituels.",
      },
      voices: {
        title: "Voix",
        intro:
          "La parole passe par un autre chemin : soundbox.generate ne prononcera pas de mots. speak sert aux lectures ponctuelles. Mettez dans une histoire tout ce que vous voulez garder et retravailler.",
      },
      stories: {
        title: "Histoires",
        intro:
          "Une histoire est un script persistant. Chaque réplique a une position dans le temps, peut être relue seule, et persiste après la conversation qui l'a créée.",
      },
      arrangement: {
        title: "Arrangement",
        intro:
          "La timeline sous une histoire : sur quelle piste se trouve un extrait, son volume, et ce que le studio affiche quand vous l'ouvrez.",
      },
      studio: {
        title: "Le studio ouvert",
        intro:
          "Le studio tel que la personne le voit en ce moment : la tête de lecture, la sélection, les panneaux. Les modifications passent par les contrôles du studio lui-même : chacune rejoint donc sa pile d'annulation. Nécessite un studio ouvert dans l'application.",
      },
      audiobooks: {
        title: "Livres audio",
        intro:
          "Un livre est fait de chapitres, et chaque chapitre est une histoire. Importez un manuscrit, nettoyez son texte et ses chapitres, distribuez les rôles, corrigez les prononciations, faites-le lire, posez de la musique dessous, puis masterisez-le et exportez-le, le tout depuis un agent. Un livre supprimé va à la corbeille.",
      },
    },
  },
  models: {
    title: "Les modèles accessibles",
    intro:
      "Mirli fait tourner des modèles à poids ouverts en local et n'entraîne pas les siens. La licence de chaque modèle s'affiche avant que vous le téléchargiez. Le résultat vous appartient, et les conditions du modèle déterminent ce que vous pouvez en faire. <code>list_models</code> indique la même chose via <code>commercial_use</code> : un agent peut vérifier avant de générer.",
    licence: {
      yes: "Commercial OK",
      conditional: "Commercial (sous conditions)",
      no: "Non commercial",
      unknown: "Licence non confirmée",
    },
  },
  faq: {
    title: "Questions",
    setup: "Configurez votre client",
    reference: "Lire la référence des outils",
    items: {
      what: {
        question: "Qu'est-ce que MCP ?",
        answer:
          "Le Model Context Protocol est un standard ouvert qui permet de donner à un agent IA des outils qu'il peut appeler. Mirli fait tourner un serveur MCP dans son propre processus : un agent qui y est connecté peut générer des effets sonores, de la musique et de la voix, et les arranger, sans que vous quittiez la conversation en cours.",
      },
      clients: {
        question: "Quels clients sont compatibles ?",
        answer:
          "Tout ce qui parle MCP. Claude Code, Codex, Devin et opencode prennent l'URL en une seule commande ; Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue et Antigravity la prennent dans un fichier de configuration, et Cursor, VS Code, Goose et LM Studio ont aussi des liens d'installation en un clic. Claude Desktop ne lance que des serveurs stdio depuis sa configuration : il se connecte donc via le pont mcp-remote. La section de configuration de cette page donne les étapes exactes pour chacun.",
      },
      key: {
        question: "Ai-je besoin d'une clé d'API ?",
        answer:
          "Non. Pas de clé ni de compte, car il n'y a ni authentification ni cloud : le serveur écoute sur 127.0.0.1 et l'agent tourne sur la même machine. En HTTP, il n'y a rien à installer côté agent.",
      },
      cost: {
        question: "Combien coûte une génération ?",
        answer:
          "Rien. La génération tourne sur votre propre GPU, à partir de modèles à poids ouverts que vous avez téléchargés : pas de facturation à la seconde, pas d'abonnement pour accéder aux modèles. Mirli lui-même est sous licence MIT.",
      },
      time: {
        question: "Combien de temps prend une génération ?",
        answer:
          "De quelques secondes à une minute, selon le modèle et la longueur de l'extrait. L'appel d'outil bloque jusqu'à ce que l'audio soit écrit sur le disque : l'agent reçoit un fichier terminé et n'a aucun identifiant de tâche à interroger.",
      },
      commercial: {
        question: "Puis-je utiliser le résultat à des fins commerciales ?",
        answer:
          "Cela dépend du modèle. La licence de chaque modèle est indiquée sur sa page, et l'outil list_models renvoie commercial_use avec la valeur yes, no ou conditional : un agent qui travaille sur un projet commercial peut vérifier avant de générer.",
      },
      leaves: {
        question: "Est-ce que quelque chose quitte ma machine ?",
        answer:
          "Non. Les poids sont sur votre disque, l'inférence tourne sur votre machine et le WAV est écrit sur votre système de fichiers.",
      },
      ownAgent: {
        question: "Puis-je l'utiliser avec mon propre agent ?",
        answer:
          "Oui. N'importe quel client MCP peut se connecter en HTTP avec la même URL ; rien dans le serveur n'est propre à Claude. Pour vous passer de MCP, appelez l'API HTTP exposée par ce même serveur local.",
      },
      open: {
        question: "Dois-je garder l'application ouverte ?",
        answer:
          "Oui. Le serveur MCP tourne dans le processus principal de Mirli : il n'y a pas de démon séparé à lancer. Si l'application tourne, les outils sont disponibles. Sinon, les outils renvoient une erreur explicite ; ils ne lancent pas une seconde instance qui se disputerait le GPU.",
      },
    },
  },
  clients: {
    picker: "Client MCP",
    formerlyTitle: "{name} (anciennement {formerly})",
    serverUrl: "URL du serveur",
    copyUrl: "Copier l'URL du serveur MCP",
    fullSetup: "Configuration complète de {name}",
    needsNode: "Nécessite Node.js pour le pont stdio",
    formerly: "anciennement {formerly}",
    http: "se connecte directement en HTTP",
    bridge: "se connecte via un pont stdio",
    configLives: "Emplacement de la configuration",
    checkWorked: "Vérifier que ça marche",
    clientList: "La liste des clients MCP",
    vendorDocs: "Documentation MCP de {name}",
  },
};

export default mcp;
