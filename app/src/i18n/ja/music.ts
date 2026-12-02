import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "無料の AI 作曲ツール: 歌もインストも | Mirli",
    description:
      "Make instrumentals and songs with lyrics from a text prompt. Mirli is a free, open-source AI music generator. Hear {count} full-length tracks, from country and reggaeton to K-pop and drift phonk, with the exact prompt behind each one.",
    breadcrumb: "音楽",
  },
  rail: {
    music: "音楽",
    genres: "Genres",
    links: {
      overview: "Overview",
      library: "Library",
      craft: "プロンプトの書き方",
    },
    cta: {
      title: "自分で作る",
      body: "ここにあるプロンプトはどれも、コピーして書き換え、生成し直せます。",
      action: "ジェネレーターを開く",
    },
  },
  player: {
    play: "{title} を再生",
    pause: "{title} を一時停止",
    copyCurrent: "この曲のプロンプトをコピー",
  },
  hero: {
    eyebrow: "Free · Open source · Runs on your machine",
    title: "無料の AI 作曲ツール",
    lede:
      "Describe a track and get an instrumental, or a full song that sings your lyrics. Every example comes with the prompt that made it.",
    generate: "自分で生成する",
    browse: "Browse the library",
  },
  listen: {
    title: "聴く",
    all: { one: "All {count} track", other: "All {count} tracks" },
    madeWith: "Made with {models}.",
  },
  genres: {
    title: "Browse by genre",
  },
  how: {
    title: "How it works",
    more: "プロンプトの書き方",
    steps: {
      describe: {
        label: "Describe it",
        body: "Genre, instruments, tempo and mood, in plain words.",
      },
      lyrics: {
        label: "Add lyrics",
        body: "Optional. Tag the verse and chorus and the model sings them.",
      },
      render: {
        label: "Render it",
        body: "On your own machine, free, with no account and no per-track bill.",
      },
    },
  },
  faq: {
    title: "よくある質問",
    items: {
      free: {
        question: "Is it really free?",
        answer:
          "Yes. Mirli is MIT-licensed and the music models run on your own machine, so there is no account, subscription or credit system.",
      },
      commercial: {
        question: "Can I use the music commercially?",
        answer:
          "That depends on the model that rendered it, and every track names its model. ACE-Step 1.5 is MIT, with no revenue threshold. Stable Audio 3.0 Small Music is free for commercial use below USD $1M in annual revenue.",
      },
      vocals: {
        question: "Can it sing my lyrics?",
        answer:
          "Yes. ACE-Step 1.5 and MiniMax-Music3 take a lyric sheet and sing it. The songs here are sung in English, Spanish, Portuguese and Korean.",
      },
      hardware: {
        question: "What hardware do I need?",
        answer:
          "Stable Audio 3.0 Small Music needs about 2.4 GB of video memory and ACE-Step 1.5 Turbo about 3.9 GB. The XL models need about 14 GB. Every model also runs on the processor, more slowly.",
      },
    },
  },
  closing: {
    body: "Make the next one yourself.",
    download: "Download Mirli",
  },
};

export default music;
