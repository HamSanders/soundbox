import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Synthèse vocale, clonage de voix et scripts | Mirli",
    description:
      "Synthèse vocale, clonage de voix et scripts à plusieurs voix sur votre propre machine. {count} modèles vocaux à poids ouverts, chacun présenté avec sa licence. Plusieurs sont non commerciaux.",
  },
  hero: {
    badge: "Synthèse vocale · clonage de voix · en local",
    title: "Synthèse vocale, clonage de voix et scripts",
    lede: "Tapez une phrase et obtenez sa lecture sous forme d'extrait dans votre bibliothèque. Clonez une voix à partir d'un WAV importé ou d'un son que vous avez déjà créé, et utilisez-la partout où irait une voix intégrée. Écrivez un script avec des locuteurs, des pauses et des indications d'interprétation, et le studio le lit réplique par réplique sur une timeline que vous pouvez réorganiser. Tout tourne sur votre propre machine, avec des modèles à poids ouverts que vous choisissez et téléchargez.",
    install: "Guide d'installation",
    models: "Voir les modèles vocaux",
  },
  storyCaption:
    "Chaque réplique du script est un extrait sur la piste de son locuteur. Faites-en glisser une plus tôt et le script se réordonne en conséquence : c'est la timeline qui fixe l'ordre de lecture.",
  oneLine: {
    title: "Une réplique, un extrait",
    lede: "Le cas le plus simple : une seule lecture.",
    library:
      "Tapez une phrase, choisissez une voix, appuyez sur Speak. Le résultat est un son ordinaire dans votre bibliothèque : vous pouvez le taguer, le rechercher et l'exporter en WAV, et il y reste une fois la page quittée.",
    delivery:
      "L'interprétation se règle à part du texte. Écrire <code>{cue}</code> dans le texte fait prononcer à voix haute le mot « {word} » par le modèle : l'interprétation a donc ses propres contrôles. Mirli lit la table de paramètres de chaque famille de modèles, et les contrôles affichés sont ceux que ce modèle accepte. Un modèle sans contrôle d'interprétation n'en affiche aucun.",
  },
  hear: {
    title: "Écouter une voix",
    lede: "Le début d'un article du blog de ce site, lu par une voix sur Chatterbox.",
  },
  stories: {
    title: "Un script qui se conserve",
    lede: "Une histoire est une liste ordonnée de répliques. Chaque réplique a une place dans le script et une position sur la timeline.",
    perLine:
      "Écrivez des répliques, attribuez à chacune un locuteur, et faites-les lire une par une. La génération se fait réplique par réplique : quand une lecture ne va pas (un mot mal prononcé, une prise sans relief), vous régénérez cette réplique sans toucher au reste du script.",
    timeline:
      "Les répliques se placent sur une timeline multipiste. Vous pouvez déplacer les extraits, les scinder, les réordonner et couper le son d'une piste. Une fois terminé, l'histoire s'exporte en un seul WAV mixé. Supprimer une histoire conserve son audio dans la bibliothèque, sauf si vous choisissez de le supprimer aussi.",
    fromAudio:
      "Une histoire peut aussi partir d'un audio existant : donnez-lui un son de la bibliothèque et il s'ouvre comme une histoire, éventuellement séparé en stems, chacun sur sa propre piste.",
  },
  cast: {
    title: "Constituer une distribution",
    lede: "Les voix ont leur propre bibliothèque. Choisissez une voix intégrée ou clonez-en une à partir d'un extrait.",
    builtIn: {
      title: "Voix intégrées",
      body: "Beaucoup de familles de modèles proposent des voix nommées. En enregistrer une comme voix lui donne un nom et des notes à vous : vous pouvez distribuer « le standardiste fatigué » dans chaque script et retrouver la même voix.",
    },
    cloned: {
      title: "Voix clonées",
      body: "Les modèles qui prennent en charge le clonage utilisent un extrait de référence (un son déjà dans votre bibliothèque, ou un WAV que vous importez) et lisent un nouveau texte avec cette voix. Dans Voice Lab, vous auditionnez chaque voix avec une lecture d'essai avant de l'utiliser dans un script.",
    },
    consent:
      "Presque aucune licence de ces modèles n'exige l'autorisation d'une personne avant de cloner sa voix. Obtenir ce consentement relève de votre responsabilité.",
  },
  tuning: {
    title: "Des contrôles propres à chaque modèle",
    lede: "Le panneau de paramètres est construit à partir de ce que chaque modèle accepte. Changer de modèle reconstruit les contrôles.",
    definitions:
      "Mirli fournit des définitions de paramètres pour <num>29 familles de modèles</num>, soit <num>165 contrôles</num> au total : curseurs, nombres, interrupteurs, choix et texte. Elles sont reprises du fichier de paramètres d'audio.cpp lui-même et vérifiées par rapport au code source de chaque famille. Les réglages d'interprétation (« comment dire cette réplique ») et ceux de l'échantillonneur (« avec quelle intensité l'échantillonneur doit travailler ») sont regroupés séparément.",
    unknownKeys:
      "Ce sont des options de requête, et audio.cpp accepte les clés inconnues sans rien signaler : un paramètre mal orthographié ne produit aucune erreur. Comme le panneau est construit à partir des vraies définitions, il n'affiche jamais un contrôle que le modèle ignorerait.",
    demo: "La démo montre deux comportements de l'application. Certains paramètres n'ont aucun effet tant qu'un autre n'est pas activé : les contrôles dépendants restent grisés jusqu'à ce que leur condition soit remplie. Seules les valeurs que vous modifiez sont envoyées : si vous ne changez rien, la requête ne contient aucune option et les valeurs par défaut du modèle s'appliquent.",
    shared:
      "Le même panneau pilote les effets sonores et la musique. Il est présenté ici parce que les modèles vocaux sont ceux qui ont le plus de réglages.",
  },
  agents: {
    title: "Les agents peuvent aussi écrire et faire lire des scripts",
    lede: "Les outils d'histoire font partie de la même interface MCP que tout le reste de Mirli.",
    tools:
      "Un agent connecté peut faire lire une phrase isolée, créer une histoire, ajouter des répliques avec leurs locuteurs et une interprétation par réplique, les réviser, et faire lire le résultat, via les mêmes points d'accès que l'application. Chaque fichier généré revient avec un chemin absolu : l'agent peut passer la narration à ffmpeg ou la déposer dans un projet vidéo.",
    live: "La page de l'histoire garde une connexion ouverte en direct : les répliques qu'écrit un agent apparaissent au fur et à mesure, sans rafraîchir. La page Agents attribue chaque appel au client qui l'a fait.",
  },
  models: {
    title: "{count} modèles vocaux, chacun avec sa licence et son statut de vérification",
    lede: "La voix est la plus grande catégorie du catalogue : {count} des {total} modèles font de la synthèse vocale, de la conversion ou du clonage de voix. Ce sont aussi eux dont les licences varient le plus.",
    verified: {
      one: "Tous les modèles vocaux du catalogue sont optionnels : un modèle n'apparaît dans le sélecteur de l'application qu'une fois activé sur la page Models. Sur les {total}, {count} a été vérifié de bout en bout ; les autres viennent de la liste de modèles fournie par audio.cpp et sont marqués non vérifiés. La page de chaque modèle l'indique.",
      other:
        "Tous les modèles vocaux du catalogue sont optionnels : un modèle n'apparaît dans le sélecteur de l'application qu'une fois activé sur la page Models. Sur les {total}, {count} ont été vérifiés de bout en bout ; les autres viennent de la liste de modèles fournie par audio.cpp et sont marqués non vérifiés. La page de chaque modèle l'indique.",
    },
    licences:
      "Les licences varient beaucoup. Sur les {count} : usage non commercial uniquement pour {nonCommercial}, usage commercial seulement sous conditions pour {conditional} (plafonds de revenus, obligations d'attribution, licences par voix), et licence non confirmée pour {unknown}, ce qui revient à un usage non commercial. Pour un projet commercial, lisez la fiche du modèle concerné avant de générer quoi que ce soit que vous comptez publier.",
    cta: "Lire les analyses de licences sur /models",
  },
  close: {
    eyebrow: "Mise en route",
    title: "Les voix sont incluses dans l'application",
    body: "Voice Studio, les histoires et Voice Lab font partie de Mirli. Ils utilisent le même serveur local sur <code>{address}</code> et la même bibliothèque, sans compte. Avant votre première lecture, il vous faut un modèle de synthèse vocale. Vérifiez d'abord sa licence : les licences vocales varient plus que celles de toute autre catégorie du catalogue.",
    install: "Guide d'installation",
    models: "Parcourir les modèles",
    studio: "Le studio",
  },
};

export default voices;
