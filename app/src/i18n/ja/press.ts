import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "プレスキット | Mirli",
    description:
      "自分のパソコンで効果音、音楽、音声を生成する無料アプリ Mirli を取り上げる方へ。引用できる紹介文、ファクトシート、ダウンロードできる動画、スクリーンショット、ロゴをご用意しています。",
    imageAlt: "Mirli プレスキット",
  },
  hero: {
    eyebrow: "プレスキット",
    title: "Mirli について書く方、撮る方へ",
    lede: "このページの素材はすべて、Mirli を紹介する記事や動画で自由にお使いいただけます。クレジットを入れていただけるとうれしいです。数値は README、モデルカタログ、1 台のマシンで計測した結果に基づいており、下のファイルはどれも直接ダウンロードできます。",
    videos: "動画",
    contact: "お問い合わせ",
  },
  describe: {
    title: "ひとことで言うと",
    body: "どちらもそのまま引用してください。Mirli は 1 語で、M は大文字です。旧名は Soundbox で、GitHub のリポジトリはまだその名前のままです。",
    copy: "コピー",
    line: {
      label: "1 文",
      copyLabel: "1 文の紹介をコピー",
      text: "Mirli は、オープンウェイトの AI モデルを使って効果音、音楽、音声を自分のパソコンで生成する無料のオープンソースアプリです。アカウントは不要で、何もアップロードされません。",
    },
    paragraph: {
      label: "1 段落",
      copyLabel: "1 段落の紹介をコピー",
      text: "Mirli は、効果音、音楽、歌詞付きの歌、音声を自分のパソコンで生成する、Windows と macOS 向けの MIT ライセンスの無料アプリです。オープンウェイトのモデルを C++ ランタイムの audio.cpp で動かすため、Python のインストールは不要です。何もアップロードされず、アカウントもありません。4 つのモデルがエンドツーエンドで検証済みで最初から有効になっており、さらに {optIn} 種のモデル (大半は音声合成) を有効にでき、どれもダウンロード前にライセンスが表示されます。RTX 5080 では、モデルの読み込み後なら 5 秒の効果音が 1.3 秒で生成できます。クリップはマルチトラックのタイムラインに並べられ、内蔵の MCP サーバーにより Claude Code や Cursor などのコーディングエージェントが音を作ってプロジェクトに保存できます。",
    },
  },
  facts: {
    title: "ファクトシート",
    items: {
      price: { term: "価格", detail: "無料。サブスクリプションもクレジットもアカウントもありません。" },
      licence: {
        term: "ライセンス",
        detail:
          "Mirli 自体は MIT です。各モデルのウェイトには独自のライセンスがあり、ダウンロード前に表示されます。生成物で何ができるかは、そのライセンスで決まります。",
      },
      runsOn: {
        term: "動作環境",
        detail:
          "あなた自身のパソコン。NVIDIA GPU では CUDA、Apple シリコンでは Metal を使います。対応 GPU がない場合は CPU で動き、クリップ 1 つに数秒ではなく数分かかります。ウェイトをダウンロードしたあとはオフラインで使えます。",
      },
      runtime: {
        term: "ランタイム",
        detail:
          "すべてのモデルはネイティブの C++ ランタイム <link>audio.cpp</link> で動くため、Python も CUDA Toolkit も必要ありません。",
      },
      models: {
        term: "モデル",
        detail:
          "エンドツーエンドで検証済みで最初から有効なのは {verified} つ: Stable Audio 3.0 SFX、Stable Audio 3.0 Small Music、ACE-Step 1.5 Turbo、MiniMax Music 3。ほかに {optIn} 種のモデルを有効にでき、うち 45 が音声合成です。",
      },
      makes: {
        term: "作れるもの",
        detail:
          "効果音と環境音、インスト曲、歌詞からの歌、音声、クローンした声、声質変換、ステム分離。",
      },
      install: {
        term: "インストール",
        detail:
          "Windows 10 / 11 (x64) と macOS (Apple シリコンと Intel) 向けのインストーラー。Linux x64 は AppImage または .deb、ヘッドレスサーバー向けには Docker。",
      },
      agents: {
        term: "エージェント向け",
        detail:
          "Claude Code、Cursor などの MCP クライアント向けに {tools} 種のツールを備えた MCP サーバー、3 つのエージェントスキル (ゲーム全体のサウンドパスを含む)、そしてローカルの HTTP API。",
      },
      data: {
        term: "データ",
        detail:
          "音声は ~/.soundbox 以下に WAV ファイルとして保存され、ライブラリはその隣にある SQLite ファイル 1 つです。どこにも送信されません。",
      },
    },
  },
  timings: {
    title: "生成にかかる時間",
    body: "RTX 5080 (16 GB) と audio.cpp 0.9.2 で計測しました。ウォームはモデルが読み込み済みの状態です。小さめの GPU では遅くなり、CPU だけだと同じクリップに数分かかります。",
    request: "リクエスト",
    model: "モデル",
    time: "時間",
    rows: {
      sfx: { what: "5 秒の効果音", time: "ウォーム 1.3 秒、コールド 11.8 秒" },
      instrumental: { what: "10 秒のインスト曲", time: "8.0 秒" },
      song: { what: "15 秒の歌詞付きの歌", time: "ウォーム 15 秒、初回読み込み 151 秒" },
      orchestral: { what: "15 秒のオーケストラ曲", time: "42 秒" },
    },
  },
  videos: {
    title: "動画",
    body: "Mirli を紹介する記事や動画で、そのままでも編集してもお使いいただけます。クレジットを入れていただけるとうれしいです。どれも 10 MB 未満の H.264 MP4 で、X にそのまま投稿できます。「〇〇に命を吹き込む」シリーズ (原題 Bring your ___ to life) の動画では、すべての音を画面に表示したプロンプトから Mirli で生成しています。",
    vertical: "縦型",
    poster: "ポスター",
    note: "ツアー、仕組み、エージェントの動画は、プロジェクトの旧アドレス <old>{old}</old> で終わります。このアドレスは <new>{new}</new> にリダイレクトされます。仕組みの動画は {version} の時点で編集したため、バージョン表記は現在のリリースより古くなっています。",
    items: {
      vibe: {
        title: "30 秒ツアー",
        goodFor: "Mirli で何が作れて、誰のためのものか。Mirli で生成した曲に合わせて編集しています。",
      },
      tech: {
        title: "仕組み",
        goodFor:
          "Python 環境の代わりの audio.cpp、モデルの切り替え、計測した生成時間。技術系の視聴者向けです。",
      },
      agents: {
        title: "エージェントと MCP",
        goodFor:
          "エージェントが MCP でドアを閉める音を頼み、WAV のパスを受け取ります。AI コーディングツールの紹介に向いています。",
      },
      games: {
        title: "ゲームに命を吹き込む",
        goodFor: "Claude Code が 6 つの音を作り、小さな Godot のゲームに組み込みます。",
      },
      models3d: {
        title: "3D モデルに命を吹き込む",
        goodFor: "音のない Blender のクリーチャーが目を覚まし、鳴き声を上げ、吠えます。",
      },
      playlist: {
        title: "プレイリストに命を吹き込む",
        goodFor:
          "3 つのモデルで作った 6 曲で、空のプレイリストを埋めます。うち 2 曲は歌詞付きの歌です。",
      },
      hauntedHouse: {
        title: "お化け屋敷に命を吹き込む",
        goodFor: "音のないお化け屋敷に、ハロウィン向けの効果音 7 つと BGM を付けます。",
      },
      gamesVertical: {
        title: "ゲームに命を吹き込む (縦型)",
        goodFor: "同じ動画を Shorts、Reels、TikTok 向けに編集したものです。",
      },
      playlistVertical: {
        title: "プレイリストに命を吹き込む (縦型)",
        goodFor: "同じ動画を Shorts、Reels、TikTok 向けに編集したものです。",
      },
    },
  },
  stills: {
    title: "スクリーンショットと GIF",
    body: "ダークテーマで動作中のアプリから撮影しました。クリックすると原寸のファイルが開きます。",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Mirli のスタジオ: 3 人の声に割り当てた台本の下に、ナレーション、セリフ、音楽、環境音、効果音が 5 つのレーンに並ぶタイムライン",
        caption: "スタジオ。タイムラインの上に、3 人の声に割り当てた台本があります。",
      },
      sfx: {
        alt: "SFX ページ: プロンプト入力欄の隣に、ライセンスバッジ、モデル、長さ付きの効果音が 10 個並ぶ",
        caption: "効果音のページ。各テイクにプロンプト、モデル、シードが残ります。",
      },
      music: {
        alt: "Music ページ: モデル、ライセンス、歌詞のスイッチ、スタイル、テンポを指定するフォームの隣に生成曲 7 曲が並び、1 曲をプレーヤーで再生中",
        caption: "音楽のページでは、スタイルのプロンプトか歌詞を入力します。",
      },
      models: {
        alt: "Models ページ: Fast、Balanced、Quality、Max の各パックが、効果音、音楽、音声のモデルを 1 つずつサイズとともに示している",
        caption: "モデルパックは、効果音、音楽、音声のモデルを 1 つずつインストールします。",
      },
      agents: {
        alt: "Agents ページ: その日の呼び出し回数、コピーして使える接続コマンド、接続済みの MCP クライアント",
        caption: "Agents ページには、接続した MCP クライアントと、それぞれが呼び出した内容が表示されます。",
      },
      library: {
        alt: "Mirli の Library: 音楽、効果音、音声がライセンスバッジ、モデル、長さとともに 1 つのリストに並び、その下にプレーヤー",
        caption: "効果音、音楽、音声を 1 つのライブラリで。",
      },
      voiceLab: {
        alt: "Voice Lab: 保存した声をカードと表で表示。クリップからクローンした声とモデル内蔵の声があり、それぞれの読み上げ回数つき",
        caption: "保存した声とクローンした声を Voice Lab で管理。",
      },
      threeModels: {
        alt: "同じプロンプトとシードを Stable Audio 3.0 Small Music、MiniMax Music 3、ACE-Step 1.5 Turbo で生成し、RTX 5080 で計測した生成時間を並べたもの",
        caption: "同じプロンプトを 3 つの音楽モデルで。生成時間つき。",
      },
      timings: {
        alt: "Mirli の検証済みモデルの生成時間。RTX 5080 で計測",
        caption: "RTX 5080 で計測した生成時間。",
      },
      swapModels: {
        alt: "Mirli でプロンプトに使うモデルを切り替えているところ",
        caption: "プロンプトに使うモデルを切り替える。",
      },
      noPython: {
        alt: "モデル 1 つ分のいつもの Python 環境に取り消し線が引かれ、audio.cpp のネイティブバイナリ 1 つに置き換わっている",
        caption: "Python 環境の代わりに、ネイティブバイナリ 1 つ。",
      },
    },
  },
  brand: {
    title: "マーク、カラー、書体",
    body: "マークは、音の波から始まる一筆書きの M を、角の丸いタイルに載せたものです。背景に合うほうのタイルをお使いください。色の変更や描き直しはご遠慮ください。",
    png: "PNG、1024 px",
    marks: {
      dusk: { label: "Dusk タイル", alt: "Mirli のマーク、Dusk タイル" },
      paper: { label: "Paper タイル", alt: "Mirli のマーク、Paper タイル" },
    },
    colours: "カラー",
    colourUses: {
      dusk: "ダークテーマの背景。純粋な黒ではなく、暖かみのある濃いグレーです。",
      paper: "ライトテーマの背景、そしてダークテーマでの文字色。",
      ink: "ライトテーマでの文字、マーク、ボタン。",
      chalk: "ダークテーマでのラベルと補助的な文字。",
      beak: "音が鳴っている場所を示す色。再生ヘッドや実行中のモデルなど。点や細い線に使い、文字には使いません。",
    },
    type: "書体",
    typeBody:
      "<display>Big Shoulders Display</display> は縦長のポスター用書体で、マーク、ワードマーク、ページタイトルにのみ使います。<inter>Inter</inter> はインターフェースと長く読む文章すべてに、<courier>Courier Prime</courier> はラベルと各サウンドの下のログ行に使います。3 つとも SIL Open Font License のもとで無料です。",
  },
  links: {
    title: "リンク",
    items: {
      source: "GitHub のソースコード",
      release: "最新リリースをダウンロード",
      docs: "ドキュメント",
      sfx: "効果音のサンプル",
      music: "音楽のサンプル",
      models: "モデルとライセンス",
      mcp: "MCP サーバー",
    },
  },
  contact: {
    title: "お問い合わせ",
    email:
      "Mirli の創業者は Anthony Saviano です。取材、レビューに関するご質問、別形式のファイルのご希望は <mail>{email}</mail> までメールでどうぞ。投資家・パートナーの方は <invest>{investorEmail}</invest> までご連絡ください。",
    issue:
      "取材、レビューに関するご質問、別形式のファイルのご希望は、<issue>GitHub で Issue を作成</issue>してください。",
  },
};

export default press;
