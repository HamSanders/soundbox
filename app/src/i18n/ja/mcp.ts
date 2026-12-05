import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "ローカルで音を生成する MCP サーバー | Mirli",
    description:
      "Claude Code、Claude Desktop、Cursor などの MCP クライアントを 1 行で Mirli に接続。効果音、音楽、音声を自分の GPU で生成し、絶対ファイルパスで返します。API キーもアカウントも、生成ごとの課金もありません。",
    imageAlt: "Claude Code を Mirli の MCP サーバーに接続するコマンド 1 行",
  },
  hero: {
    eyebrow: "MCP サーバー",
    title: "エージェントにサウンドスタジオを",
    lede: "効果音、音楽、音声をあなたのマシン上で生成し、エージェントがそのまま使えるファイルパスで返します。Claude、Cursor、VS Code、Codex など、どの MCP クライアントも 1 行で接続できます。",
    facts: {
      noKey: "API キーもアカウントも不要",
      free: "生成は無料",
      gpu: "あなたの GPU で動作",
      paths: "ファイルパスを返す",
    },
    download: "Mirli をダウンロード",
    reference: "ツールリファレンス",
    running:
      "Mirli を起動しておく必要があります。サーバーはアプリの中、<code>127.0.0.1:17494</code> で動きます。データがマシンの外に出ることはありません。",
  },
  setup: {
    title: "クライアントを設定する",
    intro:
      "まず Mirli をインストールして起動します (モデルのウェイトのダウンロードは<install>インストールガイド</install>で説明しています)。別のデーモンはなく、アプリが動いていればサーバーも動いています。あとはクライアントを選ぶだけです。各項目は、そのベンダー自身の MCP ドキュメントと照合済みで、ドキュメントへのリンクは各項目の下にあります。",
    then: "あとは普通の言葉で音を頼むだけです。たとえば「{prompt}」",
  },
  path: {
    title: "返ってくるのはパス",
    body: "<code>soundbox.generate</code> の結果には、ディスク上の WAV を指す絶対パスが必ず含まれます。エージェントは base64 をデコードする必要も、期限切れになる署名付き URL も、2 回目の呼び出しでバイト列と交換する ID もありません。次の手順は普通のシェル作業です:",
    copy: "ffmpeg の例をコピー",
    why: "これができるのは、エージェントと Mirli が同じマシンで動き、ファイルシステムを共有しているからです。",
  },
  example: {
    title: "実際の例",
    intro: "1 回のやりとりで 1 回のツール呼び出し、できるファイルは 1 つ。エージェントのチャットにはこう表示されます。",
    hear: "似た扉の音を聴く",
    caption:
      "2 つ目の手順が普通のシェルでのコピーで済むのは、1 つ目の手順が同じディスク上のパスを返したからです。チャットの文面はこの説明用に書いたものですが、呼び出しと結果の形は本物です。",
    longer: "より長い実例は、<post>Claude Code が Godot のゲーム用に 6 つのサウンドを作る様子</post>をご覧ください。実際の呼び出し、失敗したジングル、その撮り直しまで載っています。",
  },
  skills: {
    title: "スキル",
    body: "Mirli には 3 つのエージェントスキルも付属しています。1 つは単体の効果音を作り、1 つはシーンやストーリーを書いて音声にし、もう 1 つはサウンドパスをまるごと行います。ゲームのコードを読み、必要なサウンドをすべて洗い出し、生成して組み込みます。アプリの Agents ページか <code>soundbox skills install</code> でインストールすれば、Claude Code が使えるようになります。Cursor と Codex でも同じスキルが使えます。<docs>スキルの仕組み</docs>。",
  },
  tools: {
    title: "エージェントが使えるツール",
    intro:
      "全 {tools} 種、{groups} グループ。引数、既定値、戻り値の形は<reference>ツールリファレンス</reference>にあります。",
    slow: "低速",
    destructive: "破壊的",
    groups: {
      sounds: {
        title: "サウンド",
        intro:
          "効果音を作り、あとで見つけ出します。音を返す結果にはすべてこのマシン上の WAV の絶対パスが含まれるので、エージェントはそこから普段のファイル操作ツールを使えます。",
      },
      voices: {
        title: "音声",
        intro:
          "話し言葉は別の経路です。soundbox.generate は言葉をしゃべりません。speak は単発の読み上げです。残しておいて手を加えたいものは、ストーリーに入れてください。",
      },
      stories: {
        title: "ストーリー",
        intro:
          "ストーリーは残り続ける台本です。各行は時間上の位置を持ち、1 行だけ読み直すこともでき、作成した会話が終わっても残ります。",
      },
      arrangement: {
        title: "アレンジ",
        intro:
          "ストーリーの下にあるタイムラインです。クリップがどのレーンにあるか、音量はどれくらいか、開いたときにスタジオに何が表示されるか。",
      },
      studio: {
        title: "開いているスタジオ",
        intro:
          "いまユーザーが見ているスタジオそのものです。再生ヘッド、選択範囲、パネル。編集はスタジオ自身のコントロールを通して行われるので、どれもユーザーの取り消し履歴に残ります。アプリでスタジオを開いておく必要があります。",
      },
    },
  },
  models: {
    title: "使えるモデル",
    intro:
      "Mirli はオープンウェイトのモデルをローカルで動かし、独自のモデルは学習しません。各モデルのライセンスはダウンロード前に表示されます。生成物はあなたのものですが、それで何ができるかはモデルの条件で決まります。<code>list_models</code> は同じ情報を <code>commercial_use</code> として返すので、エージェントは生成前に確認できます。",
    licence: {
      yes: "商用可",
      conditional: "商用可 (条件付き)",
      no: "非商用",
      unknown: "ライセンス未確認",
    },
  },
  faq: {
    title: "よくある質問",
    setup: "クライアントを設定する",
    reference: "ツールリファレンスを読む",
    items: {
      what: {
        question: "MCP とは何ですか?",
        answer:
          "Model Context Protocol は、AI エージェントが呼び出せるツールを提供するためのオープンな標準です。Mirli は自分のプロセス内で MCP サーバーを動かしているので、接続したエージェントは効果音、音楽、音声を生成し、並べることができます。あなたはいまの会話から離れる必要がありません。",
      },
      clients: {
        question: "どのクライアントで使えますか?",
        answer:
          "MCP に対応していれば何でも使えます。Claude Code、Codex、Devin、opencode はコマンド 1 つで URL を登録でき、Cursor、VS Code、Zed、Cline、Goose、LM Studio、Continue、Antigravity は設定ファイルに書きます。Cursor、VS Code、Goose、LM Studio にはワンクリックのインストールリンクもあります。Claude Desktop は設定ファイルからは stdio サーバーしか動かさないため、mcp-remote ブリッジ経由で接続します。各クライアントの正確な手順は、このページの設定セクションにあります。",
      },
      key: {
        question: "API キーは必要ですか?",
        answer:
          "いいえ。認証もクラウドもないので、キーもアカウントもありません。サーバーは 127.0.0.1 で待ち受け、エージェントは同じマシンで動きます。HTTP 経由なら、エージェント側に何かをインストールする必要もありません。",
      },
      cost: {
        question: "生成 1 回あたりの費用は?",
        answer:
          "無料です。生成はダウンロード済みのオープンウェイトモデルを使ってあなたの GPU で行われるので、秒単位の課金も、モデル利用のサブスクリプションもありません。Mirli 自体も MIT ライセンスです。",
      },
      time: {
        question: "生成にはどれくらい時間がかかりますか?",
        answer:
          "モデルとクリップの長さによって、数秒から 1 分ほどです。ツールの呼び出しは音声がディスクに書き込まれるまで待つので、エージェントは完成したファイルを受け取り、ジョブ ID をポーリングする必要はありません。",
      },
      commercial: {
        question: "生成物を商用利用できますか?",
        answer:
          "モデルによります。各モデルのライセンスはそのページに記載していて、list_models ツールは commercial_use を yes、no、conditional のいずれかで返します。商用の作業をしているエージェントは、生成前に確認できます。",
      },
      leaves: {
        question: "マシンの外に何か送られますか?",
        answer:
          "いいえ。ウェイトはあなたのディスクにあり、推論はあなたのマシンで動き、WAV はあなたのファイルシステムに書き込まれます。",
      },
      ownAgent: {
        question: "自作のエージェントでも使えますか?",
        answer:
          "はい。どの MCP クライアントも同じ URL で HTTP 接続できます。サーバーに Claude 専用の部分はありません。MCP を使わない場合は、同じローカルサーバーが公開している HTTP API を呼び出してください。",
      },
      open: {
        question: "アプリを開いたままにする必要がありますか?",
        answer:
          "はい。MCP サーバーは Mirli のメインプロセス内で動くので、別途起動するデーモンはありません。アプリが動いていればツールが使えます。動いていなければ、ツールは対処方法がわかるエラーを返します。GPU を取り合うような 2 つ目のインスタンスを勝手に起動することはありません。",
      },
    },
  },
  clients: {
    picker: "MCP クライアント",
    formerlyTitle: "{name} (旧 {formerly})",
    serverUrl: "サーバー URL",
    copyUrl: "MCP サーバーの URL をコピー",
    fullSetup: "{name} の詳しい設定",
    needsNode: "stdio ブリッジに Node.js が必要",
    formerly: "旧 {formerly}",
    http: "HTTP で直接接続",
    bridge: "stdio ブリッジ経由で接続",
    configLives: "設定ファイルの場所",
    checkWorked: "動作を確認する",
    clientList: "MCP クライアント一覧",
    vendorDocs: "{name} の MCP ドキュメント",
  },
};

export default mcp;
