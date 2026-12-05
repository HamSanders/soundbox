import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "本地声音生成 MCP 服务器 | Mirli",
    description:
      "一行命令就能把 Claude Code、Claude Desktop、Cursor 或任何 MCP 客户端连接到 Mirli。音效、音乐和语音在你自己的 GPU 上生成，以绝对文件路径返回。无需 API 密钥，无需账号，也不按次计费。",
    imageAlt: "把 Claude Code 连接到 Mirli MCP 服务器的那一行命令",
  },
  hero: {
    eyebrow: "MCP 服务器",
    title: "给你的智能体一间录音室",
    lede: "音效、音乐和语音在你自己的电脑上生成，以文件路径的形式交给智能体使用。一行命令即可连接 Claude、Cursor、VS Code、Codex 或任何 MCP 客户端。",
    facts: {
      noKey: "无需 API 密钥或账号",
      free: "每次生成都免费",
      gpu: "在你的 GPU 上运行",
      paths: "返回文件路径",
    },
    download: "下载 Mirli",
    reference: "工具参考",
    running:
      "Mirli 需要保持运行：服务器就在应用内部，地址是 <code>127.0.0.1:17494</code>。任何数据都不会离开你的电脑。",
  },
  setup: {
    title: "配置你的客户端",
    intro:
      "先安装并启动 Mirli（<install>安装指南</install>里介绍了如何下载模型权重）。没有单独的守护进程：只要应用在运行，服务器就已经启动。然后选择你的客户端。每个条目都对照过该厂商自己的 MCP 文档，链接在每项的底部。",
    then: "然后用自然语言要一个声音，例如：“{prompt}”",
  },
  path: {
    title: "返回的是一个路径",
    body: "<code>soundbox.generate</code> 的每个结果都带有一个指向你磁盘上 WAV 文件的绝对路径。智能体不需要解码 base64，没有会过期的签名 URL，也不用再调用一次拿 ID 换数据。它的下一步就是普通的 shell 操作：",
    copy: "复制 ffmpeg 示例",
    why: "之所以能这样，是因为智能体和 Mirli 运行在同一台电脑上，共享同一个文件系统。",
  },
  example: {
    title: "一个完整示例",
    intro: "一轮对话、一次工具调用、生成一个文件，就像它在智能体聊天窗口里显示的那样。",
    hear: "听一个类似的关门声",
    caption:
      "第二步只是普通的 shell 复制，因为第一步返回的是同一块磁盘上的路径。对话文字是为了演示而写的，但调用和返回结果的结构都是真实的。",
    longer: "想看更长的流程，可以看看 <post>Claude Code 为一款 Godot 游戏制作六个音效</post>，里面有真实的调用、一段失败的短曲和重做的过程。",
  },
  skills: {
    title: "技能",
    body: "Mirli 还附带三个智能体技能。一个制作单个音效，一个编写场景和故事并配音，还有一个完成整套音效流程：读取游戏代码，找出所需的每个声音，生成并接入。可以在应用的 Agents 页面安装，也可以运行 <code>soundbox skills install</code>，Claude Code 就会加载它们。Cursor 和 Codex 也能使用同样的技能。<docs>技能如何运作</docs>。",
  },
  tools: {
    title: "智能体能用的工具",
    intro:
      "共 {tools} 个，分为 {groups} 组。参数、默认值和返回结构见<reference>工具参考</reference>。",
    slow: "耗时",
    destructive: "破坏性",
    groups: {
      sounds: {
        title: "声音",
        intro:
          "生成音效，并能再次找到它。每个声音类的结果都带有一个指向本机 WAV 文件的绝对路径，之后智能体可以用它平常的文件工具处理。",
      },
      voices: {
        title: "语音",
        intro:
          "说话走的是另一条路径：soundbox.generate 不会把文字念出来。speak 用于一次性朗读。想保留和反复修改的内容，就放进 story。",
      },
      stories: {
        title: "Story",
        intro:
          "story 是一份会保存下来的剧本。每一行都有自己的时间位置，可以单独重读，并在生成它的对话结束后继续存在。",
      },
      arrangement: {
        title: "编排",
        intro:
          "story 底下的时间线：片段在哪条轨道上、音量多大，以及打开时 Studio 显示什么。",
      },
      studio: {
        title: "打开的 Studio",
        intro:
          "用户此刻看到的 Studio：播放头、选区、面板。编辑通过 Studio 自己的控件完成，所以每一步都在用户的撤销记录里。需要在应用中打开 Studio。",
      },
      audiobooks: {
        title: "有声书",
        intro:
          "一本书由章节组成，每一章都是一个故事。导入书稿、整理文本和章节、分配角色、修正读音、配音、铺上音乐，再母带处理并导出，全部可以由智能体完成。删除的书会进入回收站。",
      },
    },
  },
  models: {
    title: "它能调用的模型",
    intro:
      "Mirli 在本地运行开放权重模型，不训练自己的模型。下载前会显示每个模型的许可证。输出归你所有，而你能如何使用它，由模型的条款决定。<code>list_models</code> 会以 <code>commercial_use</code> 报告同样的信息，所以智能体可以在生成前先检查。",
    licence: {
      yes: "可商用",
      conditional: "可商用（有条件）",
      no: "非商用",
      unknown: "许可证未确认",
    },
  },
  faq: {
    title: "常见问题",
    setup: "配置你的客户端",
    reference: "阅读工具参考",
    items: {
      what: {
        question: "MCP 是什么？",
        answer:
          "Model Context Protocol（模型上下文协议）是一个开放标准，用来给 AI 智能体提供可调用的工具。Mirli 在自己的进程里运行一个 MCP 服务器，连接它的智能体可以生成并编排音效、音乐和语音，你不用离开正在进行的对话。",
      },
      clients: {
        question: "哪些客户端可以用？",
        answer:
          "任何支持 MCP 的客户端都可以。Claude Code、Codex、Devin 和 opencode 用一条命令填入 URL；Cursor、VS Code、Zed、Cline、Goose、LM Studio、Continue 和 Antigravity 在配置文件里填写，其中 Cursor、VS Code、Goose 和 LM Studio 还有一键安装链接。Claude Desktop 只能从配置文件运行 stdio 服务器，所以要通过 mcp-remote 桥接连接。本页的配置部分列出了每个客户端的具体步骤。",
      },
      key: {
        question: "需要 API 密钥吗？",
        answer:
          "不需要。没有密钥，也没有账号，因为既没有鉴权，也没有云端：服务器监听 127.0.0.1，智能体运行在同一台电脑上。通过 HTTP 连接时，智能体那边什么都不用装。",
      },
      cost: {
        question: "每次生成要花多少钱？",
        answer:
          "不花钱。生成在你自己的 GPU 上运行，用的是你下载的开放权重模型，所以没有按秒计费，也不需要为使用模型订阅。Mirli 本身采用 MIT 许可证。",
      },
      time: {
        question: "生成一次要多久？",
        answer:
          "几秒到一分钟，取决于模型和片段长度。工具调用会一直等到音频写入磁盘才返回，所以智能体拿到的是一个完成的文件，不需要轮询任务 ID。",
      },
      commercial: {
        question: "输出能商用吗？",
        answer:
          "取决于模型。每个模型的许可证都写在它的页面上，list_models 工具会把 commercial_use 报告为 yes、no 或 conditional，所以做商业项目的智能体可以在生成前先检查。",
      },
      leaves: {
        question: "有数据会离开我的电脑吗？",
        answer:
          "没有。权重在你的磁盘上，推理在你的电脑上运行，WAV 也写入你的文件系统。",
      },
      ownAgent: {
        question: "能和我自己的智能体一起用吗？",
        answer:
          "可以。任何 MCP 客户端都能用同一个 URL 通过 HTTP 连接，服务器里没有任何专属于 Claude 的东西。如果不想用 MCP，可以直接调用同一个本地服务器提供的 HTTP API。",
      },
      open: {
        question: "需要一直开着应用吗？",
        answer:
          "需要。MCP 服务器运行在 Mirli 主进程里，所以没有单独的守护进程要启动。应用在运行，工具就可用。应用没运行时，工具会返回一个能据此处理的错误，而不会再启动一个副本去抢 GPU。",
      },
    },
  },
  clients: {
    picker: "MCP 客户端",
    formerlyTitle: "{name}（原名 {formerly}）",
    serverUrl: "服务器 URL",
    copyUrl: "复制 MCP 服务器 URL",
    fullSetup: "{name} 完整配置",
    needsNode: "stdio 桥接需要 Node.js",
    formerly: "原名 {formerly}",
    http: "直接通过 HTTP 连接",
    bridge: "通过 stdio 桥接连接",
    configLives: "配置文件位置",
    checkWorked: "确认是否生效",
    clientList: "MCP 客户端列表",
    vendorDocs: "{name} 的 MCP 文档",
  },
};

export default mcp;
