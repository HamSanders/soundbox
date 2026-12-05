import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "媒体资料包 | Mirli",
    description:
      "可直接引用的介绍、一份资料表，以及可下载的视频、截图和标志，供报道 Mirli 的人使用。Mirli 是一款在你自己的电脑上生成音效、音乐和语音的免费应用。",
    imageAlt: "Mirli 媒体资料包",
  },
  hero: {
    eyebrow: "媒体资料包",
    title: "写 Mirli、拍 Mirli，资料都在这里",
    lede: "本页所有内容都可以在报道 Mirli 时免费使用，如能注明出处，我们会很感谢。数据来自 README、模型目录以及在一台电脑上实测的结果，下面的每个文件都可以直接下载。",
    videos: "视频",
    contact: "联系方式",
  },
  describe: {
    title: "一句话介绍",
    body: "以下两段可以原样引用。Mirli 是一个词，M 大写。它以前叫 Soundbox，GitHub 仓库仍沿用这个名字。",
    copy: "复制",
    line: {
      label: "一句话",
      copyLabel: "复制这句话",
      text: "Mirli 是一款免费开源的应用，用开放权重的 AI 模型在你自己的电脑上生成音效、音乐和语音，无需账号，也不上传任何内容。",
    },
    paragraph: {
      label: "一段话",
      copyLabel: "复制这段话",
      text: "Mirli 是一款采用 MIT 许可证的免费应用，支持 Windows 和 macOS，能在你自己的电脑上生成音效、音乐、带歌词的歌曲和语音。它通过 C++ 运行时 audio.cpp 运行开放权重模型，所以不需要安装 Python。不上传任何内容，也没有账号。有四个模型经过端到端验证并默认启用；另外还有 {optIn} 个可以手动开启，其中大多数是文本转语音模型，每个在下载前都会显示许可证。模型加载后，在 RTX 5080 上生成一段 5 秒音效只需 1.3 秒。生成的片段可以在多轨时间线上编排，内置的 MCP 服务器还能让 Claude Code、Cursor 等编程智能体生成声音并保存到项目中。",
    },
  },
  facts: {
    title: "资料表",
    items: {
      price: { term: "价格", detail: "免费，没有订阅、点数或账号。" },
      licence: {
        term: "许可证",
        detail:
          "Mirli 本身采用 MIT 许可证。每个模型的权重都有自己的许可证，下载前会显示，你能如何使用输出内容由该许可证决定。",
      },
      runsOn: {
        term: "运行环境",
        detail:
          "你自己的电脑。NVIDIA GPU 使用 CUDA，Apple 芯片使用 Metal。没有受支持的 GPU 时会在 CPU 上运行，一段音频要几分钟而不是几秒。下载权重后可离线使用。",
      },
      runtime: {
        term: "运行时",
        detail:
          "每个模型都通过原生 C++ 运行时 <link>audio.cpp</link> 运行，所以既不需要 Python，也不需要 CUDA 工具包。",
      },
      models: {
        term: "模型",
        detail:
          "{verified} 个经过端到端验证并默认启用：Stable Audio 3.0 SFX、Stable Audio 3.0 Small Music、ACE-Step 1.5 Turbo 和 MiniMax Music 3。另有 {optIn} 个可以手动开启，其中 45 个是文本转语音模型。",
      },
      makes: {
        term: "能生成",
        detail:
          "音效和环境音、纯音乐、根据歌词生成的歌曲、语音、克隆声音、声音转换和音轨分离。",
      },
      install: {
        term: "安装",
        detail:
          "提供 Windows 10 和 11（x64）以及 macOS（Apple 芯片和 Intel）安装包。Linux x64 提供 AppImage 或 .deb，无界面服务器可用 Docker。",
      },
      agents: {
        term: "面向智能体",
        detail:
          "一个带有 {tools} 个工具的 MCP 服务器，支持 Claude Code、Cursor 和其他任何 MCP 客户端；三个智能体技能（包括为整个游戏配音效）；以及一个本地 HTTP API。",
      },
      data: {
        term: "数据",
        detail:
          "音频以 WAV 文件保存在 ~/.soundbox 下，音频库是旁边的一个 SQLite 文件。不会向任何地方发送数据。",
      },
    },
  },
  timings: {
    title: "生成一次要多久",
    body: "在 RTX 5080（16 GB）上使用 audio.cpp 0.9.2 实测。“热启动”指模型已经加载。GPU 越小越慢，只用 CPU 时，同样的片段要几分钟。",
    request: "请求",
    model: "模型",
    time: "耗时",
    rows: {
      sfx: { what: "5 秒音效", time: "热启动 1.3 秒，冷启动 11.8 秒" },
      instrumental: { what: "10 秒纯音乐", time: "8.0 秒" },
      song: { what: "15 秒带歌词的歌曲", time: "热启动 15 秒，首次加载 151 秒" },
      orchestral: { what: "15 秒管弦乐", time: "42 秒" },
    },
  },
  videos: {
    title: "视频",
    body: "报道 Mirli 时可以完整使用，也可以剪辑后使用，如能注明出处，我们会很感谢。每个都是小于 10 MB 的 H.264 MP4，X 可以直接接受。在“让你的___活起来”（Bring your ___ to life）系列短片中，每个声音都是用屏幕上显示的提示词在 Mirli 里生成的。",
    vertical: "竖屏",
    poster: "海报",
    note: "导览、幕后原理和智能体这三部短片的结尾显示的是项目以前的地址 <old>{old}</old>，它会重定向到 <new>{new}</new>。幕后原理短片剪辑于 {version}，所以其中的版本号比当前版本旧。",
    items: {
      vibe: {
        title: "30 秒导览",
        goodFor: "Mirli 能做什么、适合谁，配乐是一首用它生成的歌。",
      },
      tech: {
        title: "幕后原理",
        goodFor:
          "用 audio.cpp 取代 Python 环境、切换模型，以及实测的生成耗时。适合技术向的受众。",
      },
      agents: {
        title: "智能体与 MCP",
        goodFor:
          "智能体通过 MCP 要一个关门声，拿回一个 WAV 文件路径。适合报道 AI 编程工具。",
      },
      games: {
        title: "让你的游戏活起来",
        goodFor: "Claude Code 生成六个声音，并把它们接入一个小型 Godot 游戏。",
      },
      models3d: {
        title: "让你的 3D 模型活起来",
        goodFor: "一个无声的 Blender 生物醒过来，叽叽喳喳，然后咆哮。",
      },
      playlist: {
        title: "让你的歌单活起来",
        goodFor:
          "三个模型生成的六首曲目填满一个空歌单，其中两首是带歌词的歌曲。",
      },
      hauntedHouse: {
        title: "让你的鬼屋活起来",
        goodFor: "为万圣节给一座无声的鬼屋配上七个音效和一段背景音乐。",
      },
      gamesVertical: {
        title: "让你的游戏活起来（竖屏）",
        goodFor: "同一部短片，为 Shorts、Reels 和 TikTok 剪辑。",
      },
      playlistVertical: {
        title: "让你的歌单活起来（竖屏）",
        goodFor: "同一部短片，为 Shorts、Reels 和 TikTok 剪辑。",
      },
    },
  },
  stills: {
    title: "截图和 GIF",
    body: "截取自运行中的应用，深色主题。点击可查看原尺寸文件。",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Mirli Studio：剧本分配给三个声音，下方的时间线上有五条轨道，分别是旁白、对白、背景音乐、环境音和音效",
        caption: "Studio，剧本分配给三个声音，下方是时间线。",
      },
      sfx: {
        alt: "SFX 页面：提示词编辑区旁边是十个音效，显示许可证徽章、模型和时长",
        caption: "音效页面。每个版本都保存着提示词、模型和种子。",
      },
      music: {
        alt: "Music 页面：包含模型、许可证、歌词开关、风格和速度的请求表单，旁边是七首生成的曲目，其中一首正在播放",
        caption: "音乐页面接受风格提示词或歌词。",
      },
      models: {
        alt: "Models 页面：Fast、Balanced、Quality 和 Max 四个模型包，每个都为音效、音乐和语音各指定一个模型，并标明大小",
        caption: "模型包会为音效、音乐和语音各安装一个模型。",
      },
      agents: {
        alt: "Agents 页面：当天的调用次数、可复制粘贴的连接命令，以及已连接过的 MCP 客户端",
        caption: "智能体页面列出每个连接过的 MCP 客户端及其调用内容。",
      },
      library: {
        alt: "Mirli 的 Library：音乐、音效和语音在同一个列表里，带许可证徽章、模型和时长，下方是播放器",
        caption: "音效、音乐和语音都在一个音频库里。",
      },
      voiceLab: {
        alt: "Voice Lab：保存的声音以卡片和表格形式显示，有的从音频片段克隆，有的是模型内置，并标明每个声音的朗读次数",
        caption: "Voice Lab 里保存的声音和克隆的声音。",
      },
      threeModels: {
        alt: "同样的提示词和种子分别由 Stable Audio 3.0 Small Music、MiniMax Music 3 和 ACE-Step 1.5 Turbo 生成，附 RTX 5080 上实测的生成耗时",
        caption: "同一提示词在三个音乐模型上的效果，附生成耗时。",
      },
      timings: {
        alt: "Mirli 已验证模型的生成耗时，在 RTX 5080 上实测",
        caption: "在 RTX 5080 上实测的生成耗时。",
      },
      swapModels: {
        alt: "在 Mirli 中切换某条提示词背后的模型",
        caption: "切换提示词背后的模型。",
      },
      noPython: {
        alt: "为一个模型准备的常规 Python 环境被划掉，换成一个原生 audio.cpp 程序",
        caption: "用一个原生程序取代 Python 环境。",
      },
    },
  },
  brand: {
    title: "标志、颜色和字体",
    body: "标志是一个用一笔画成的 M，起笔是一段声波，放在圆角方块上。根据背景选用合适的方块即可，请不要更改颜色或重新绘制。",
    png: "PNG，1024 px",
    marks: {
      dusk: { label: "Dusk 方块", alt: "Mirli 标志，Dusk 方块" },
      paper: { label: "Paper 方块", alt: "Mirli 标志，Paper 方块" },
    },
    colours: "颜色",
    colourUses: {
      dusk: "深色主题的背景：一种偏暖的深灰色，绝不是纯黑。",
      paper: "浅色主题的背景，也是深色主题下的文字颜色。",
      ink: "浅色背景上的文字、标志和按钮。",
      chalk: "深色主题下的标签和次要文字。",
      beak: "表示有声音正在发生的地方：播放头、正在运行的模型。只用于圆点或细线，绝不用于文字。",
    },
    type: "字体",
    typeBody:
      "<display>Big Shoulders Display</display> 是一款窄体海报字体，只用于标志、文字标志和页面标题；<inter>Inter</inter> 用于界面和所有需要长时间阅读的内容；<courier>Courier Prime</courier> 用于标签和每个声音下方的日志行。三款字体都以 SIL Open Font License 免费提供。",
  },
  links: {
    title: "链接",
    items: {
      source: "GitHub 上的源代码",
      release: "下载最新版本",
      docs: "文档",
      sfx: "音效示例",
      music: "音乐示例",
      models: "模型与许可证",
      mcp: "MCP 服务器",
    },
  },
  contact: {
    title: "联系方式",
    email:
      "Mirli 的创始人是 Anthony Saviano。如需采访、咨询评测相关问题或获取其他格式的文件，请发邮件至 <mail>{email}</mail>。投资者和合作伙伴可以写信至 <invest>{investorEmail}</invest>。",
    issue:
      "如需采访、咨询评测相关问题或获取其他格式的文件，请<issue>在 GitHub 上提交 issue</issue>。",
  },
};

export default press;
