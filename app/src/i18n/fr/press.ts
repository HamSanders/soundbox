import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Kit presse | Mirli",
    description:
      "Des descriptions à citer, une fiche technique, et des vidéos, captures d'écran et logos à télécharger pour toute personne qui parle de Mirli, l'application gratuite qui génère effets sonores, musique et voix sur votre propre ordinateur.",
    imageAlt: "Kit presse Mirli",
  },
  hero: {
    eyebrow: "Kit presse",
    title: "Mirli, pour qui écrit ou filme à son sujet",
    lede: "Tout le contenu de cette page peut être utilisé librement pour parler de Mirli ; une mention est appréciée. Les chiffres viennent du README, du catalogue de modèles et de mesures effectuées sur une seule machine, et chaque fichier ci-dessous se télécharge directement.",
    videos: "Vidéos",
    contact: "Contact",
  },
  describe: {
    title: "En une phrase",
    body: "Citez l'une ou l'autre telle quelle. Mirli s'écrit en un mot, avec un M majuscule. L'application s'appelait auparavant Soundbox, et le dépôt GitHub porte encore ce nom.",
    copy: "Copier",
    line: {
      label: "Une phrase",
      copyLabel: "Copier la phrase",
      text: "Mirli est une application gratuite et open source qui génère des effets sonores, de la musique et de la voix sur votre propre ordinateur à partir de modèles d'IA à poids ouverts, sans compte et sans rien envoyer en ligne.",
    },
    paragraph: {
      label: "Un paragraphe",
      copyLabel: "Copier le paragraphe",
      text: "Mirli est une application gratuite sous licence MIT, pour Windows et macOS, qui génère des effets sonores, de la musique, des chansons avec paroles et de la voix sur votre propre ordinateur. Elle fait tourner des modèles à poids ouverts via audio.cpp, un runtime C++ : il n'y a pas de Python à installer. Rien n'est envoyé en ligne et il n'y a pas de compte. Quatre modèles sont vérifiés de bout en bout et activés par défaut ; {optIn} autres, pour la plupart de synthèse vocale, peuvent être activés, et chacun affiche sa licence avant le téléchargement. Sur une RTX 5080, un effet sonore de cinq secondes prend 1,3 seconde une fois le modèle chargé. Les extraits peuvent être arrangés sur une timeline multipiste, et un serveur MCP intégré permet à des agents de code comme Claude Code et Cursor de créer des sons et de les enregistrer dans un projet.",
    },
  },
  facts: {
    title: "Fiche technique",
    items: {
      price: { term: "Prix", detail: "Gratuit, sans abonnement, crédits ni compte." },
      licence: {
        term: "Licence",
        detail:
          "Mirli lui-même est sous licence MIT. Les poids de chaque modèle ont leur propre licence, affichée avant le téléchargement, et c'est elle qui décide de ce que vous pouvez faire du résultat.",
      },
      runsOn: {
        term: "Fonctionne sur",
        detail:
          "Votre propre ordinateur. Les GPU NVIDIA utilisent CUDA et Apple silicon utilise Metal. Sans GPU compatible, il tourne sur le CPU, où un extrait prend des minutes plutôt que des secondes. Il fonctionne hors ligne une fois les poids téléchargés.",
      },
      runtime: {
        term: "Moteur d'exécution",
        detail:
          "Chaque modèle tourne via <link>audio.cpp</link>, un runtime C++ natif : ni Python ni le CUDA toolkit ne sont nécessaires.",
      },
      models: {
        term: "Modèles",
        detail:
          "{verified} vérifiés de bout en bout et activés par défaut : Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo et MiniMax Music 3. {optIn} autres peuvent être activés, dont 45 de synthèse vocale.",
      },
      makes: {
        term: "Crée",
        detail:
          "Effets sonores et ambiances, instrumentaux, chansons à partir de paroles, voix, voix clonées, conversion de voix et séparation de stems.",
      },
      install: {
        term: "Installation",
        detail:
          "Installateurs pour Windows 10 et 11 (x64) et macOS (Apple silicon et Intel). Linux x64 en AppImage ou .deb, et Docker pour un serveur sans écran.",
      },
      agents: {
        term: "Pour les agents",
        detail:
          "Un serveur MCP avec {tools} outils pour Claude Code, Cursor et tout autre client MCP, trois skills d'agent (dont une passe son complète pour un jeu), et une API HTTP locale.",
      },
      data: {
        term: "Données",
        detail:
          "L'audio est enregistré en fichiers WAV sous ~/.soundbox, et la bibliothèque tient dans un seul fichier SQLite à côté. Rien n'est envoyé nulle part.",
      },
    },
  },
  timings: {
    title: "Durée d'une génération",
    body: "Mesuré sur une RTX 5080 (16 Go) avec audio.cpp 0.9.2. « À chaud » signifie que le modèle était déjà chargé. Un GPU plus modeste est plus lent, et sur le CPU seul le même extrait prend plusieurs minutes.",
    request: "Demande",
    model: "Modèle",
    time: "Durée",
    rows: {
      sfx: { what: "Effet sonore de 5 s", time: "1,3 s à chaud, 11,8 s à froid" },
      instrumental: { what: "Instrumental de 10 s", time: "8,0 s" },
      song: { what: "Chanson de 15 s avec paroles", time: "15 s à chaud, 151 s au premier chargement" },
      orchestral: { what: "Pièce orchestrale de 15 s", time: "42 s" },
    },
  },
  videos: {
    title: "Vidéos",
    body: "Utilisez-les en entier ou raccourcies pour parler de Mirli ; une mention est appréciée. Chacune est un MP4 H.264 de moins de 10 Mo, que X accepte tel quel. Dans les films « Donnez vie à… », chaque son a été généré dans Mirli à partir du prompt affiché à l'écran.",
    vertical: "Vertical",
    poster: "Affiche",
    note: "Les films « La visite en 30 secondes », « Sous le capot » et « Agents et MCP » se terminent sur l'ancienne adresse du projet, <old>{old}</old>, qui redirige vers <new>{new}</new>. « Sous le capot » a été monté à la version {version} : le numéro de version qu'il affiche est donc antérieur à la version actuelle.",
    items: {
      vibe: {
        title: "La visite en 30 secondes",
        goodFor: "Ce que crée Mirli et à qui il s'adresse, monté sur une chanson générée avec lui.",
      },
      tech: {
        title: "Sous le capot",
        goodFor:
          "audio.cpp à la place d'une installation Python, le changement de modèle et des temps de rendu mesurés. Convient à un public technique.",
      },
      agents: {
        title: "Agents et MCP",
        goodFor:
          "Un agent demande un claquement de porte via MCP et récupère le chemin d'un WAV. Convient pour parler des outils de code par IA.",
      },
      games: {
        title: "Donnez vie à vos jeux",
        goodFor: "Claude Code crée six sons et les intègre dans un petit jeu Godot.",
      },
      models3d: {
        title: "Donnez vie à vos modèles 3D",
        goodFor: "Une créature Blender muette se réveille, babille et rugit.",
      },
      playlist: {
        title: "Donnez vie à votre playlist",
        goodFor:
          "Six morceaux de trois modèles remplissent une playlist vide. Deux d'entre eux sont des chansons avec paroles.",
      },
      hauntedHouse: {
        title: "Donnez vie à votre maison hantée",
        goodFor: "Une maison hantée silencieuse reçoit sept effets sonores et un fond musical, pour Halloween.",
      },
      gamesVertical: {
        title: "Donnez vie à vos jeux (vertical)",
        goodFor: "Le même film, monté pour Shorts, Reels et TikTok.",
      },
      playlistVertical: {
        title: "Donnez vie à votre playlist (vertical)",
        goodFor: "Le même film, monté pour Shorts, Reels et TikTok.",
      },
    },
  },
  stills: {
    title: "Captures d'écran et GIF",
    body: "Prises dans l'application en fonctionnement, avec son thème sombre. Cliquez sur une image pour obtenir le fichier en taille réelle.",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Le studio Mirli : un script réparti entre trois voix au-dessus d'une timeline avec narration, dialogues, fond musical, ambiance et effets sonores sur cinq pistes",
        caption: "Le studio, avec un script réparti entre trois voix au-dessus de la timeline.",
      },
      sfx: {
        alt: "La page SFX : le compositeur de prompt à côté de dix effets sonores avec leurs badges de licence, leurs modèles et leurs durées",
        caption: "La page des effets sonores. Chaque prise conserve son prompt, son modèle et sa seed.",
      },
      music: {
        alt: "La page Music : un formulaire de demande avec modèle, licence, interrupteur de paroles, styles et tempo, à côté de sept morceaux générés, dont un dans le lecteur",
        caption: "La page musique accepte un prompt de style ou des paroles.",
      },
      models: {
        alt: "La page Models : les packs Fast, Balanced, Quality et Max, chacun indiquant un modèle pour les effets sonores, la musique et la voix, avec sa taille",
        caption: "Les packs de modèles installent chacun un modèle pour les effets sonores, la musique et la voix.",
      },
      agents: {
        alt: "La page Agents : le nombre d'appels du jour, des commandes de connexion à copier-coller et les clients MCP qui se sont connectés",
        caption: "La page Agents liste chaque client MCP qui s'est connecté et ce qu'il a appelé.",
      },
      library: {
        alt: "La bibliothèque Mirli : musique, effets sonores et voix dans une seule liste avec badges de licence, modèles et durées, au-dessus du lecteur",
        caption: "Effets sonores, musique et voix dans une seule bibliothèque.",
      },
      voiceLab: {
        alt: "Voice Lab : des voix enregistrées, sous forme de cartes et dans un tableau, clonées à partir d'un extrait ou intégrées à un modèle, avec le nombre de lectures de chacune",
        caption: "Voix enregistrées et clonées dans Voice Lab.",
      },
      threeModels: {
        alt: "Le même prompt et la même seed rendus par Stable Audio 3.0 Small Music, MiniMax Music 3 et ACE-Step 1.5 Turbo, avec les temps de rendu mesurés sur une RTX 5080",
        caption: "Le même prompt sur trois modèles musicaux, avec les temps de rendu.",
      },
      timings: {
        alt: "Temps de rendu des modèles vérifiés de Mirli, mesurés sur une RTX 5080",
        caption: "Temps de rendu mesurés sur une RTX 5080.",
      },
      swapModels: {
        alt: "Changement du modèle derrière un prompt dans Mirli",
        caption: "Changer le modèle derrière un prompt.",
      },
      noPython: {
        alt: "L'installation Python habituelle pour un modèle, barrée et remplacée par un seul binaire natif audio.cpp",
        caption: "Un seul binaire natif à la place d'une installation Python.",
      },
    },
  },
  brand: {
    title: "Logo, couleurs et typographie",
    body: "Le logo est un M tracé d'un seul trait de plume qui commence comme une onde sonore, sur une tuile arrondie. Utilisez la tuile qui convient à votre fond, et merci de ne pas le recolorer ni le redessiner.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Tuile Dusk", alt: "Le logo Mirli, tuile Dusk" },
      paper: { label: "Tuile Paper", alt: "Le logo Mirli, tuile Paper" },
    },
    colours: "Couleurs",
    colourUses: {
      dusk: "Le fond du thème sombre : un gris foncé chaud, jamais du noir pur.",
      paper: "Le fond du thème clair, et le texte sur fond Dusk.",
      ink: "Le texte sur fond Paper, le logo et les boutons.",
      chalk: "Les libellés et le texte secondaire sur fond Dusk.",
      beak: "Là où le son se produit : la tête de lecture, un modèle en cours d'exécution. Un point ou un trait fin, jamais du texte.",
    },
    type: "Typographie",
    typeBody:
      "<display>Big Shoulders Display</display>, une police d'affiche condensée, réservée au logo, au logotype et aux titres de page ; <inter>Inter</inter> pour l'interface et tout ce qui se lit longuement ; et <courier>Courier Prime</courier> pour les libellés et la ligne de journal sous chaque son. Les trois sont gratuites sous SIL Open Font License.",
  },
  links: {
    title: "Liens",
    items: {
      source: "Code source sur GitHub",
      release: "Télécharger la dernière version",
      docs: "Documentation",
      sfx: "Extraits d'effets sonores",
      music: "Extraits musicaux",
      models: "Modèles et licences",
      mcp: "Le serveur MCP",
    },
  },
  contact: {
    title: "Contact",
    email:
      "Anthony Saviano est le fondateur de Mirli. Pour une interview, une question en vue d'un test ou un fichier dans un autre format, écrivez à <mail>{email}</mail>. Investisseurs et partenaires peuvent écrire à <invest>{investorEmail}</invest>.",
    issue:
      "Pour une interview, une question en vue d'un test ou un fichier dans un autre format, <issue>ouvrez une issue sur GitHub</issue>.",
  },
};

export default press;
