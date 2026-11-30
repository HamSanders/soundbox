import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "免费 AI 音乐生成器：歌曲和纯音乐 | Mirli",
    description:
      "用文本提示词生成纯音乐和带歌词的歌曲。Mirli 是一款免费开源的 AI 音乐生成器。试听 {count} 首曲目，从 amapiano、drill 到管弦乐和芯片音乐，并复制每首背后的确切提示词。",
    breadcrumb: "音乐",
    playlist: "用 Mirli 生成的音乐",
  },
  rail: {
    listen: "试听",
    learn: "了解",
    links: {
      featured: "精选",
      trending: "当下流行",
      instrumental: "纯音乐",
      vocal: "带歌词演唱",
      "game-music": "游戏音乐",
      artists: "更多示例",
      "music-flow": "曲目如何生成",
      craft: "如何写提示词",
      agents: "智能体",
      why: "免费开源",
      faq: "常见问题",
    },
    cta: {
      title: "自己做一首",
      body: "这里的每条提示词都可以复制、修改，再重新生成。",
      action: "打开生成器",
    },
  },
  player: {
    play: "播放 {title}",
    pause: "暂停 {title}",
    copyPrompt: "复制提示词",
    copyCurrent: "复制这首曲目的提示词",
  },
  kind: {
    sung: "演唱",
    instrumental: "纯音乐",
  },
  hero: {
    eyebrow: "免费 · 开源 · {count} 首曲目可试听",
    title: "免费 AI 音乐生成器",
    lede: "描述一首曲子，Mirli 就能把它做出来：用风格提示词生成纯音乐，或者生成一首完整的歌，唱出你写的歌词。它是 Suno 的免费开源替代品，无需账号，也不按首收费。",
    body: "本页每首曲目都附有生成它的确切提示词。点播放，复制提示词，换换乐器或速度，就能做出你自己的版本。",
    generate: "自己生成",
    listen: "先听听",
    featured: "精选",
  },
  featured: {
    title: "精选",
    lede: "曲库的一个缩影，从合成器浪潮、管弦混合到演唱版强力流行。点封面播放，或打开查看提示词和歌词。",
  },
  trending: {
    title: "当下流行",
    lede: "{count} 种当下流行的风格，从 amapiano、melodic drill 到 corridos tumbados、hyperpop 和 UK garage，每种都是一段 20 秒、你一听就熟悉的作品。",
    note: "这份风格列表是当下音乐潮流的一个快照。这些提示词都没有提到任何艺人或唱片，写的是乐器、节奏和制作手法，而模型正是对这些做出反应。",
  },
  instrumental: {
    title: "纯音乐",
    lede: "{count} 段循环和配乐，适合垫在游戏、对白和影片下面，用 Stable Audio 3.0 Small Music 生成。每一行都显示背后的提示词，你可以复制后换乐器、速度或情绪。",
  },
  vocal: {
    title: "带歌词的歌曲",
    lede: "{count} 首由 ACE-Step 生成的歌曲，这个模型能拿到歌词就唱。写好歌词，描述风格，它就会演唱出来。每首曲目的页面都显示这一版背后的确切歌词。",
  },
  gameMusic: {
    title: "游戏音乐",
    lede: "{count} 段来自音效页面的主题曲、循环和短乐句：8-bit 和芯片音乐配乐、Boss 战主题、号角曲和合唱段落。每段都链接到它的示例页面，同类的其他声音也在那里。",
  },
  artists: {
    title: "更多示例",
    lede: "另外 20 首曲目，各有各的风格。点播放试听，或复制它的提示词，加上你自己的要求，做一首类似的。",
    sub: "更多示例 · {genre}",
    play: "{name}，代表作",
    copy: "复制 {name} 的角色提示词",
  },
  craft: {
    title: "如何为音乐写提示词",
    lede: "有三个习惯，对结果的影响比什么都大。",
    items: {
      instruments: {
        heading: "写明乐器和演奏方式",
        body: "“史诗战斗音乐”没给模型任何可以编配的东西。“低音弦乐断奏固定音型、铜管齐奏重音、强拍上的太鼓”写明了每个声部和它的演奏方式，生成出来就是一段完整的编曲。写明声部，是第一版能直接留下还是要重来的最大区别。",
      },
      tempo: {
        heading: "用 BPM 设定速度",
        body: "一个 BPM 数字对输出的影响，比“快”“有冲劲”“激烈”加起来还大，因为模型不需要去揣摩。只要节奏重要就写上（赛车配乐 165，慢布鲁斯 68），形容词留给音色。",
      },
      lyrics: {
        heading: "歌词要短到能装进这一段",
        body: "ACE-Step 会逐字演唱歌词，而一段 20 秒的音频只装得下几行。给它一整段主歌，它要么把音节唱得很赶，要么悄悄丢掉结尾。用两行或四行重复的短句，标上 [verse] 或 [chorus]。人声的描述写在提示词里：歌词字段只会被当作要唱的词。",
      },
    },
  },
  agents: {
    title: "让智能体来写配乐",
    mcp: "Mirli 内置 MCP 服务器，编程智能体可以像你一样生成音乐。它用提示词调用 <code>soundbox.generate</code>，需要演唱时再加上歌词，然后拿到一个 WAV 文件路径，可以直接放进游戏、视频或应用里。",
    api: "本页每首曲目都是通过这个服务器所基于的 HTTP API 生成的，所以你听到的，就是智能体能做出来的。",
    connect: "连接智能体",
    reference: "API 和 MCP 参考",
  },
  why: {
    title: "免费、开源，完全归你",
    free: "Mirli 采用 MIT 许可证，完全免费。没有账号，没有 API 密钥，也不按首收费，它也不对你生成的内容附加任何自己的条款。",
    local:
      "音乐模型采用开放权重，在你自己的电脑上运行，所以你的提示词和曲目都留在你手里；下载权重后，断网也能继续使用。",
    terms:
      "每首曲目都注明了生成它的模型，因为商用条款由模型决定。演唱曲目使用 ACE-Step，采用 MIT 许可证。纯音乐使用 Stable Audio 3.0 Small Music，年收入低于 100 万美元可免费商用。<terms>查看每个模型的条款</terms>。",
  },
  faq: {
    title: "常见问题",
    items: {
      commercial: {
        question: "这些音乐能用在商业游戏或视频里吗？",
        answer:
          "这取决于生成该曲目的模型，每一行都注明了。纯音乐来自 Stable Audio 3.0 Small Music，采用 Stability AI Community License：年收入低于 100 万美元可免费商用，超过则需要 Enterprise 许可。演唱曲目来自 ACE-Step 1.5，其 LICENSE 文件为 MIT：允许商用，没有门槛。游戏音乐来自 ACE-Step 1.5 XL Turbo（预告片合唱来自 ACE-Step 1.5 Turbo），同样是 MIT 许可证。Mirli 本身采用 MIT 许可证，不对你生成的内容附加任何条款。",
      },
      length: {
        question: "生成的曲目最长能有多长？",
        answer:
          "Stable Audio 3.0 Small Music 一次最多生成 120 秒，ACE-Step 最多 60 秒。曲库里的曲目约 20 秒，游戏音乐为 8 到 30 秒，相当于一段循环或配乐的长度。超过上限的内容，可以分段生成再拼接。",
      },
      vocals: {
        question: "做带人声的音乐该用哪个模型？",
        answer:
          "ACE-Step。Stable Audio 没有人声通路，唱不出歌词；让它生成副歌，你只会得到一段纯音乐，人声的位置换成了主旋律。ACE-Step 有单独的歌词字段，会逐字演唱，提示词则负责设定风格和配器。",
      },
      cloud: {
        question: "它在云端运行吗？",
        answer:
          "不。两个模型都通过原生程序 audio.cpp 在你自己的电脑上运行，使用量化后的 GGUF 权重。没有 Python 环境、账号、API 密钥，也不按首收费。下载权重后，断网也能使用。本页的曲目就是这样在一块桌面 GPU 上生成的。",
      },
      durations: {
        question: "为什么时长和请求的不一致？",
        answer:
          "这里每首曲目都请求了 20 秒，实际得到的在 10.7 到 20.0 秒之间。扩散音频模型生成的是潜在空间长度，与秒数只是大致对应，所以请求的时长只是一个目标。如果需要精确的时长，就生成得长一些，再裁剪。",
      },
      agents: {
        question: "能让智能体替我生成吗？",
        answer:
          "可以。Mirli 提供 MCP 服务器，编程智能体可以用提示词和歌词调用 soundbox.generate，拿到一个 WAV 文件的绝对路径，直接放进项目里。本页每首曲目都是通过这个服务器所基于的 HTTP API 生成的。",
      },
    },
  },
  related: {
    title: "相关合集",
    lede: "更多游戏配乐，以及曲库的其他内容。",
    links: {
      "8bit": "8-bit 背景音乐",
      chiptune: "芯片音乐",
      sfx: "全部音效合集",
      models: "Mirli 支持的模型",
    },
  },
  footer:
    "本页不涉及任何真实的艺人、发行作品或唱片。音频由各曲目注明的模型生成，并编码为 MP3 供网页播放；每个文件都可以完整下载。<github>GitHub 上的 Mirli</github>。",
};

export default music;
