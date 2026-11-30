import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Générateur de musique IA gratuit : chansons et instrumentaux | Mirli",
    description:
      "Créez des instrumentaux et des chansons avec paroles à partir d'un prompt texte. Mirli est un générateur de musique IA gratuit et open source. Écoutez {count} morceaux, de l'amapiano et la drill à l'orchestral et la chiptune, et copiez le prompt exact de chacun.",
    breadcrumb: "Musique",
    playlist: "Musique créée avec Mirli",
  },
  rail: {
    listen: "Écouter",
    learn: "Comprendre",
    links: {
      featured: "À la une",
      trending: "Tendances",
      instrumental: "Instrumentaux",
      vocal: "Chansons avec paroles",
      "game-music": "Musique de jeu vidéo",
      artists: "Plus d'extraits",
      "music-flow": "Comment naît un morceau",
      craft: "Rédiger le prompt",
      agents: "Pour les agents",
      why: "Gratuit et ouvert",
      faq: "Questions",
    },
    cta: {
      title: "Créez le vôtre",
      body: "Chaque prompt de cette page est à vous : copiez-le, modifiez-le et relancez le rendu.",
      action: "Ouvrir le générateur",
    },
  },
  player: {
    play: "Lire {title}",
    pause: "Mettre {title} en pause",
    copyPrompt: "Copier le prompt",
    copyCurrent: "Copier le prompt de ce morceau",
  },
  kind: {
    sung: "chanté",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Gratuit · Open source · {count} morceaux à écouter",
    title: "Générateur de musique IA gratuit",
    lede: "Décrivez un morceau et Mirli le crée : un instrumental à partir d'un prompt de style, ou une chanson complète qui chante les paroles que vous avez écrites. C'est une alternative gratuite et open source à Suno, sans compte ni facturation au morceau.",
    body: "Chaque morceau de cette page est accompagné du prompt exact qui l'a produit. Appuyez sur lecture, copiez le prompt, changez les instruments ou le tempo, et créez le vôtre.",
    generate: "Générer le vôtre",
    listen: "Écouter d'abord",
    featured: "À la une",
  },
  featured: {
    title: "À la une",
    lede: "Un échantillon du catalogue, de la synthwave à l'hybride orchestral en passant par la power pop chantée. Appuyez sur une pochette pour l'écouter, ou ouvrez-la pour lire le prompt et les paroles.",
  },
  trending: {
    title: "Tendances",
    lede: "{count} scènes actuelles, de l'amapiano et la drill mélodique aux corridos tumbados, à l'hyperpop et au UK garage, chacune en une prise de vingt secondes dans un genre que vous connaissez déjà.",
    note: "La liste des genres est un instantané des scènes actuelles. Aucun de ces prompts ne cite d'artiste ni de disque. Ils nomment des instruments, des rythmes et des techniques de production, et c'est à cela que les modèles réagissent.",
  },
  instrumental: {
    title: "Musique instrumentale",
    lede: "{count} boucles et thèmes courts conçus pour accompagner un gameplay, des dialogues ou un film, créés avec Stable Audio 3.0 Small Music. Chaque ligne montre le prompt qui l'a produite : copiez-en un et changez les instruments, le tempo ou l'ambiance.",
  },
  vocal: {
    title: "Chansons avec paroles",
    lede: "{count} chansons créées avec ACE-Step, le modèle qui prend des paroles et les chante. Écrivez les mots, décrivez le style, et il les interprète. La page de chaque morceau affiche les paroles exactes de la prise.",
  },
  gameMusic: {
    title: "Musique de jeu vidéo",
    lede: "{count} thèmes, boucles et jingles tirés des pages d'effets sonores : musiques 8 bits et chiptune, thèmes de boss, fanfares et passages de chœur. Chacun renvoie à sa page d'extraits, où se trouvent les autres sons de sa catégorie.",
  },
  artists: {
    title: "Plus d'extraits",
    lede: "Vingt morceaux de plus, chacun dans son propre style. Appuyez sur lecture pour en écouter un, ou copiez son prompt et ajoutez-y votre propre consigne pour créer quelque chose d'approchant.",
    sub: "Plus d'extraits · {genre}",
    play: "{name}, morceau signature",
    copy: "Copier le prompt du persona {name}",
  },
  craft: {
    title: "Comment rédiger un prompt musical",
    lede: "Trois habitudes changent le résultat plus que tout le reste.",
    items: {
      instruments: {
        heading: "Nommez les instruments et leur façon d'être joués",
        body: "« Musique de bataille épique » ne donne rien à orchestrer à un modèle. « Ostinato staccato de cordes graves, attaques de cuivres, frappes de taiko sur le premier temps » nomme chaque partie et sa façon d'être jouée, et le rendu revient sous forme d'arrangement. C'est en nommant les parties que l'on fait le plus la différence entre une première prise que l'on garde et une que l'on relance.",
      },
      tempo: {
        heading: "Fixez le tempo en BPM",
        body: "Un nombre de BPM influence le résultat plus que « rapide », « entraînant » et « intense » réunis, car le modèle n'a rien à interpréter. Indiquez-le dès que le rythme compte (165 pour une course-poursuite, 68 pour un blues lent) et gardez les adjectifs pour le timbre.",
      },
      lyrics: {
        heading: "Gardez des paroles assez courtes pour tenir dans le rendu",
        body: "ACE-Step chante le bloc de paroles mot pour mot, et un rendu de 20 secondes n'a de place que pour quelques vers. Donnez-lui un couplet entier et il précipite les syllabes ou abandonne la fin sans prévenir. Utilisez deux ou quatre vers courts répétés, balisés [verse] ou [chorus]. Mettez la description de la voix dans le prompt : le champ des paroles n'est lu que comme des mots à chanter.",
      },
    },
  },
  agents: {
    title: "Laissez un agent écrire la bande-son",
    mcp: "Mirli fait tourner un serveur MCP : un agent de code peut donc créer de la musique comme vous. Il appelle <code>soundbox.generate</code> avec un prompt, plus un bloc de paroles si le morceau doit être chanté, et récupère le chemin d'un WAV qu'il peut déposer directement dans un jeu, une vidéo ou une application.",
    api: "Chaque morceau de cette page a été produit via l'API HTTP sur laquelle repose ce serveur : ce que vous entendez, un agent peut le créer.",
    connect: "Connecter un agent",
    reference: "Référence de l'API et du MCP",
  },
  why: {
    title: "Gratuit, open source, et à vous pour de bon",
    free: "Mirli est gratuit et sous licence MIT. Pas de compte, pas de clé d'API, pas de facturation au morceau, et il n'impose aucune condition sur ce que vous générez.",
    local:
      "Les modèles musicaux sont à poids ouverts et tournent sur votre propre machine : vos prompts et vos morceaux restent chez vous, et tout continue de fonctionner sans réseau une fois les poids téléchargés.",
    terms:
      "Chaque morceau indique le modèle qui l'a créé, car les conditions d'usage commercial dépendent du modèle. Les morceaux chantés utilisent ACE-Step, sous licence MIT. Les instrumentaux utilisent Stable Audio 3.0 Small Music, gratuit pour un usage commercial en dessous de 1 million de dollars US de chiffre d'affaires annuel. <terms>Lisez les conditions de chaque modèle</terms>.",
  },
  faq: {
    title: "Questions",
    items: {
      commercial: {
        question: "Puis-je utiliser cette musique dans un jeu ou une vidéo commerciale ?",
        answer:
          "Cela dépend du modèle qui a produit le morceau ; chaque ligne l'indique. Les instrumentaux viennent de Stable Audio 3.0 Small Music, sous la Stability AI Community License : usage commercial gratuit en dessous de 1 million de dollars US de chiffre d'affaires annuel, licence Enterprise obligatoire au-delà. Les morceaux chantés viennent d'ACE-Step 1.5, dont le fichier LICENSE est MIT : usage commercial autorisé, sans seuil. La musique de jeu vidéo vient d'ACE-Step 1.5 XL Turbo (le chœur de bande-annonce, d'ACE-Step 1.5 Turbo), sous la même licence MIT. Mirli lui-même est sous licence MIT et n'impose aucune condition sur ce que vous générez.",
      },
      length: {
        question: "Quelle durée peut avoir un morceau généré ?",
        answer:
          "Stable Audio 3.0 Small Music génère jusqu'à 120 secondes en une passe, ACE-Step jusqu'à 60. Les morceaux du catalogue durent environ 20 secondes et la musique de jeu vidéo de 8 à 30, la longueur d'une boucle ou d'un thème court. Au-delà de la limite, générez des sections et assemblez-les.",
      },
      vocals: {
        question: "Quel modèle utiliser pour de la musique chantée ?",
        answer:
          "ACE-Step. Stable Audio n'a pas de voie vocale et ne peut pas chanter de mots ; demandez-lui un refrain et vous obtiendrez un instrumental avec une ligne mélodique à la place de la voix. ACE-Step prend un champ de paroles séparé et le chante mot pour mot, et le prompt fixe le genre et l'instrumentation.",
      },
      cloud: {
        question: "Est-ce que ça tourne dans le cloud ?",
        answer:
          "Non. Les deux modèles tournent sur votre propre machine via audio.cpp, un binaire natif, à partir de poids GGUF quantifiés. Pas de pile Python, pas de compte, pas de clé d'API, pas de facturation au morceau. Une fois les poids téléchargés, tout fonctionne sans réseau. Les morceaux de cette page ont été générés ainsi, sur un seul GPU de bureau.",
      },
      durations: {
        question: "Pourquoi les durées ne correspondent-elles pas à la demande ?",
        answer:
          "Chaque morceau ici demandait 20 secondes et a duré entre 10,7 et 20,0 secondes. Les modèles audio par diffusion génèrent une longueur latente qui ne correspond qu'approximativement à des secondes : la durée demandée est une cible. Si vous avez besoin d'une durée exacte, générez plus long que nécessaire et coupez.",
      },
      agents: {
        question: "Un agent peut-il les générer à ma place ?",
        answer:
          "Oui. Mirli expose un serveur MCP : un agent de code peut appeler soundbox.generate avec un prompt et un bloc de paroles, et récupérer le chemin absolu d'un WAV à déposer dans un projet. Chaque morceau de cette page a été produit via l'API HTTP sur laquelle repose ce serveur.",
      },
    },
  },
  related: {
    title: "Collections associées",
    lede: "D'autres bandes-son de jeu vidéo, et le reste du catalogue.",
    links: {
      "8bit": "Musique de fond 8 bits",
      chiptune: "Musique chiptune",
      sfx: "Toutes les collections d'effets sonores",
      models: "Les modèles que Mirli fait tourner",
    },
  },
  footer:
    "Aucun artiste, album ou disque réel n'est représenté sur cette page. L'audio a été créé par les modèles indiqués sur chaque morceau et encodé en MP3 pour le web ; chaque fichier se télécharge en entier. <github>Mirli sur GitHub</github>.",
};

export default music;
