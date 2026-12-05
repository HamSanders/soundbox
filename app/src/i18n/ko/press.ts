import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "보도 자료 | Mirli",
    description:
      "내 컴퓨터에서 효과음, 음악, 음성을 생성하는 무료 앱 Mirli를 다루는 분들을 위한 인용용 소개 문구, 팩트 시트, 그리고 내려받을 수 있는 영상, 스크린샷, 로고.",
    imageAlt: "Mirli 보도 자료",
  },
  hero: {
    eyebrow: "보도 자료",
    title: "Mirli에 대해 글을 쓰거나 영상을 만드는 분들께",
    lede: "이 페이지의 모든 자료는 Mirli를 다루는 콘텐츠에 자유롭게 쓸 수 있으며, 출처를 밝혀 주시면 감사하겠습니다. 수치는 README, 모델 카탈로그, 컴퓨터 한 대에서 측정한 결과에서 가져왔고, 아래 파일은 모두 바로 다운로드됩니다.",
    videos: "영상",
    contact: "연락처",
  },
  describe: {
    title: "한 문장으로",
    body: "아래 문구는 그대로 인용해 주세요. Mirli는 대문자 M으로 시작하는 한 단어입니다. 예전 이름은 Soundbox였고, GitHub 저장소는 아직 그 이름을 씁니다.",
    copy: "복사",
    line: {
      label: "한 문장",
      copyLabel: "한 문장 소개 복사",
      text: "Mirli는 오픈 웨이트 AI 모델로 내 컴퓨터에서 효과음, 음악, 음성을 생성하는 무료 오픈소스 앱으로, 계정이 필요 없고 아무것도 업로드하지 않습니다.",
    },
    paragraph: {
      label: "한 단락",
      copyLabel: "한 단락 소개 복사",
      text: "Mirli는 내 컴퓨터에서 효과음, 음악, 가사가 있는 노래, 음성을 생성하는 Windows·macOS용 무료 앱으로, MIT 라이선스입니다. C++ 런타임인 audio.cpp로 오픈 웨이트 모델을 실행하므로 Python을 설치할 필요가 없습니다. 아무것도 업로드되지 않으며 계정도 없습니다. 모델 네 개는 처음부터 끝까지 검증되어 기본으로 켜져 있고, 그 밖에 {optIn}개(대부분 텍스트 음성 변환)를 켤 수 있으며, 모두 다운로드 전에 라이선스를 보여 줍니다. RTX 5080에서는 모델을 불러온 뒤 5초짜리 효과음이 1.3초 만에 만들어집니다. 클립은 멀티트랙 타임라인에 배치할 수 있고, 내장 MCP 서버를 통해 Claude Code나 Cursor 같은 코딩 에이전트가 소리를 만들어 프로젝트에 저장할 수 있습니다.",
    },
  },
  facts: {
    title: "팩트 시트",
    items: {
      price: { term: "가격", detail: "무료. 구독, 크레딧, 계정 모두 없습니다." },
      licence: {
        term: "라이선스",
        detail:
          "Mirli 자체는 MIT입니다. 각 모델의 웨이트에는 자체 라이선스가 있어 다운로드 전에 표시되며, 결과물로 무엇을 할 수 있는지는 그 라이선스가 정합니다.",
      },
      runsOn: {
        term: "실행 환경",
        detail:
          "내 컴퓨터. NVIDIA GPU는 CUDA, Apple silicon은 Metal을 씁니다. 지원되는 GPU가 없으면 CPU에서 실행되며, 클립 하나에 몇 초가 아니라 몇 분이 걸립니다. 웨이트를 다운로드한 뒤에는 오프라인에서 작동합니다.",
      },
      runtime: {
        term: "런타임",
        detail:
          "모든 모델은 네이티브 C++ 런타임인 <link>audio.cpp</link>로 실행되므로 Python도 CUDA 툴킷도 필요 없습니다.",
      },
      models: {
        term: "모델",
        detail:
          "{verified}개는 처음부터 끝까지 검증되어 기본으로 켜져 있습니다: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo, MiniMax Music 3. 그 밖에 {optIn}개를 켤 수 있으며, 그중 45개가 텍스트 음성 변환 모델입니다.",
      },
      makes: {
        term: "만드는 것",
        detail:
          "효과음과 앰비언스, 연주곡, 가사로 만든 노래, 음성, 복제 음성, 음성 변환, 스템 분리.",
      },
      install: {
        term: "설치",
        detail:
          "Windows 10 및 11(x64)과 macOS(Apple silicon 및 Intel)용 설치 프로그램. Linux x64는 AppImage 또는 .deb, 헤드리스 서버용으로는 Docker.",
      },
      agents: {
        term: "에이전트용",
        detail:
          "Claude Code, Cursor 등 모든 MCP 클라이언트를 위한 도구 {tools}개짜리 MCP 서버, 에이전트 스킬 세 가지(게임 전체 사운드 작업 포함), 로컬 HTTP API.",
      },
      data: {
        term: "데이터",
        detail:
          "오디오는 ~/.soundbox 아래에 WAV 파일로 저장되고, 라이브러리는 그 옆의 SQLite 파일 하나입니다. 어디로도 아무것도 보내지 않습니다.",
      },
    },
  },
  timings: {
    title: "생성에 걸리는 시간",
    body: "RTX 5080(16 GB)과 audio.cpp 0.9.2로 측정했습니다. 웜은 모델이 이미 로드된 상태를 뜻합니다. 더 작은 GPU에서는 더 느리고, CPU만으로는 같은 클립이 몇 분 걸립니다.",
    request: "요청",
    model: "모델",
    time: "시간",
    rows: {
      sfx: { what: "5초 효과음", time: "웜 1.3초, 콜드 11.8초" },
      instrumental: { what: "10초 연주곡", time: "8.0초" },
      song: { what: "15초 가사 있는 노래", time: "웜 15초, 첫 로드 151초" },
      orchestral: { what: "15초 오케스트라 곡", time: "42초" },
    },
  },
  videos: {
    title: "영상",
    body: "Mirli를 다루는 콘텐츠에 통째로 쓰거나 잘라서 쓰셔도 되며, 출처를 밝혀 주시면 감사하겠습니다. 모두 10 MB 미만의 H.264 MP4로, X에 그대로 올릴 수 있습니다. \"Bring your ___ to life\" 영상에 나오는 모든 소리는 화면에 보이는 프롬프트로 Mirli에서 생성했습니다.",
    vertical: "세로형",
    poster: "포스터",
    note: "투어, 내부 구조, 에이전트 영상은 프로젝트의 예전 주소 <old>{old}</old>로 끝나며, 이 주소는 <new>{new}</new>로 리디렉션됩니다. 내부 구조 영상은 {version} 시점에 편집해서 버전 표시가 현재 릴리스보다 오래되었습니다.",
    items: {
      vibe: {
        title: "30초 투어",
        goodFor: "Mirli가 무엇을 만들고 누구를 위한 것인지, Mirli로 생성한 노래에 맞춰 편집했습니다.",
      },
      tech: {
        title: "내부 구조",
        goodFor:
          "Python 환경 대신 audio.cpp, 모델 교체, 실측 렌더링 시간. 기술에 관심 있는 시청자에게 맞습니다.",
      },
      agents: {
        title: "에이전트와 MCP",
        goodFor:
          "에이전트가 MCP로 문 닫히는 소리를 요청하고 WAV 파일 경로를 돌려받습니다. AI 코딩 도구를 다루는 콘텐츠에 맞습니다.",
      },
      games: {
        title: "Bring your games to life",
        goodFor: "Claude Code가 소리 여섯 개를 만들어 작은 Godot 게임에 연결합니다.",
      },
      models3d: {
        title: "Bring your 3D models to life",
        goodFor: "소리 없던 Blender 크리처가 깨어나 재잘대고 포효합니다.",
      },
      playlist: {
        title: "Bring your playlist to life",
        goodFor:
          "모델 세 개로 만든 트랙 여섯 개가 빈 플레이리스트를 채웁니다. 그중 두 곡은 가사가 있는 노래입니다.",
      },
      hauntedHouse: {
        title: "Bring your haunted house to life",
        goodFor: "소리 없던 유령의 집에 효과음 일곱 개와 음악 베드를 입힌 핼러윈 영상.",
      },
      gamesVertical: {
        title: "Bring your games to life(세로형)",
        goodFor: "같은 영상을 Shorts, Reels, TikTok용으로 편집했습니다.",
      },
      playlistVertical: {
        title: "Bring your playlist to life(세로형)",
        goodFor: "같은 영상을 Shorts, Reels, TikTok용으로 편집했습니다.",
      },
    },
  },
  stills: {
    title: "스크린샷과 GIF",
    body: "실행 중인 앱의 다크 테마에서 캡처했습니다. 클릭하면 원본 크기 파일을 볼 수 있습니다.",
    gifs: "GIF",
    items: {
      studio: {
        alt: "Mirli 스튜디오: 세 음성에 배정된 대본 아래로 내레이션, 대사, 음악 베드, 앰비언스, 효과음이 다섯 레인에 놓인 타임라인",
        caption: "스튜디오. 타임라인 위에 세 음성에 배정된 대본이 있습니다.",
      },
      sfx: {
        alt: "SFX 페이지: 프롬프트 입력 영역 옆에 라이선스 배지, 모델, 길이가 표시된 효과음 열 개",
        caption: "효과음 페이지. 테이크마다 프롬프트, 모델, 시드가 보관됩니다.",
      },
      music: {
        alt: "Music 페이지: 모델, 라이선스, 가사 스위치, 스타일, 템포가 있는 요청 양식 옆에 생성된 트랙 일곱 개, 그중 하나가 플레이어에 있음",
        caption: "음악 페이지는 스타일 프롬프트나 가사를 받습니다.",
      },
      models: {
        alt: "Models 페이지: Fast, Balanced, Quality, Max 팩, 각 팩이 효과음·음악·음성용 모델 하나씩과 그 크기를 표시",
        caption: "모델 팩은 효과음, 음악, 음성용 모델을 하나씩 설치합니다.",
      },
      agents: {
        alt: "Agents 페이지: 오늘의 호출 수, 복사해 붙여 넣을 연결 명령어, 연결된 MCP 클라이언트",
        caption: "Agents 페이지에는 연결된 MCP 클라이언트와 각 클라이언트가 호출한 내용이 나옵니다.",
      },
      library: {
        alt: "Mirli Library: 음악, 효과음, 음성이 라이선스 배지, 모델, 길이와 함께 한 목록에 있고, 그 아래에 플레이어",
        caption: "효과음, 음악, 음성을 한 라이브러리에.",
      },
      voiceLab: {
        alt: "Voice Lab: 저장된 음성이 카드와 표로 표시되며, 클립으로 복제했거나 모델에 내장된 음성과 각 음성의 읽기 횟수",
        caption: "Voice Lab에 저장한 음성과 복제한 음성.",
      },
      threeModels: {
        alt: "같은 프롬프트와 시드를 Stable Audio 3.0 Small Music, MiniMax Music 3, ACE-Step 1.5 Turbo로 렌더링한 결과와 RTX 5080에서 측정한 렌더링 시간",
        caption: "같은 프롬프트를 음악 모델 세 개로, 렌더링 시간과 함께.",
      },
      timings: {
        alt: "RTX 5080에서 측정한 Mirli 검증 모델의 렌더링 시간",
        caption: "RTX 5080에서 측정한 렌더링 시간.",
      },
      swapModels: {
        alt: "Mirli에서 프롬프트에 쓰는 모델을 바꾸는 모습",
        caption: "프롬프트에 쓰는 모델 바꾸기.",
      },
      noPython: {
        alt: "모델 하나를 위한 흔한 Python 환경 설정에 줄이 그어지고, 네이티브 audio.cpp 바이너리 하나로 대체된 모습",
        caption: "Python 환경 대신 네이티브 바이너리 하나.",
      },
    },
  },
  brand: {
    title: "로고, 색상, 서체",
    body: "로고는 음파로 시작해 한 획으로 이어지는 M을 둥근 타일 위에 그린 것입니다. 배경에 어울리는 타일을 골라 쓰시고, 색을 바꾸거나 다시 그리지는 말아 주세요.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Dusk 타일", alt: "Mirli 로고, Dusk 타일" },
      paper: { label: "Paper 타일", alt: "Mirli 로고, Paper 타일" },
    },
    colours: "색상",
    colourUses: {
      dusk: "다크 테마의 배경. 따뜻한 짙은 회색이며, 순수한 검정은 쓰지 않습니다.",
      paper: "라이트 테마의 배경이자, 다크 테마의 텍스트 색.",
      ink: "라이트 배경 위의 텍스트, 로고, 버튼.",
      chalk: "다크 테마의 라벨과 보조 텍스트.",
      beak: "소리가 나는 곳: 플레이헤드, 실행 중인 모델. 점이나 가는 선으로만 쓰고 텍스트에는 쓰지 않습니다.",
    },
    type: "서체",
    typeBody:
      "로고, 워드마크, 페이지 제목에만 쓰는 좁은 포스터 서체 <display>Big Shoulders Display</display>, 인터페이스와 길게 읽는 모든 글에 쓰는 <inter>Inter</inter>, 라벨과 각 소리 아래의 로그 줄에 쓰는 <courier>Courier Prime</courier>. 세 서체 모두 SIL Open Font License로 무료입니다.",
  },
  links: {
    title: "링크",
    items: {
      source: "GitHub의 소스 코드",
      release: "최신 릴리스 다운로드",
      docs: "문서",
      sfx: "효과음 샘플",
      music: "음악 샘플",
      models: "모델과 라이선스",
      mcp: "MCP 서버",
    },
  },
  contact: {
    title: "연락처",
    email:
      "Mirli의 창업자는 Anthony Saviano입니다. 인터뷰, 리뷰 관련 문의, 다른 형식의 파일이 필요하시면 <mail>{email}</mail>로 이메일을 보내 주세요. 투자자와 파트너는 <invest>{investorEmail}</invest>로 연락하시면 됩니다.",
    issue:
      "인터뷰, 리뷰 관련 문의, 다른 형식의 파일이 필요하시면 <issue>GitHub에 이슈를 남겨 주세요</issue>.",
  },
};

export default press;
