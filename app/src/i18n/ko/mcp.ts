import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "로컬 사운드 생성을 위한 MCP 서버 | Mirli",
    description:
      "Claude Code, Claude Desktop, Cursor 등 모든 MCP 클라이언트를 한 줄로 Mirli에 연결하세요. 효과음, 음악, 음성이 내 GPU에서 생성되고 절대 파일 경로로 돌아옵니다. API 키도, 계정도, 생성당 요금도 없습니다.",
    imageAlt: "Claude Code를 Mirli의 MCP 서버에 연결하는 명령어 한 줄",
  },
  hero: {
    eyebrow: "MCP 서버",
    title: "에이전트에게 사운드 스튜디오를",
    lede: "효과음, 음악, 음성을 내 컴퓨터에서 생성하고, 에이전트가 바로 쓸 수 있는 파일 경로로 돌려줍니다. 한 줄이면 Claude, Cursor, VS Code, Codex 등 모든 MCP 클라이언트가 연결됩니다.",
    facts: {
      noKey: "API 키·계정 불필요",
      free: "생성 비용 무료",
      gpu: "내 GPU에서 실행",
      paths: "파일 경로 반환",
    },
    download: "Mirli 다운로드",
    reference: "도구 레퍼런스",
    running:
      "Mirli가 실행 중이어야 합니다. 서버는 앱 안의 <code>127.0.0.1:17494</code>에 있습니다. 아무것도 내 컴퓨터 밖으로 나가지 않습니다.",
  },
  setup: {
    title: "클라이언트 설정",
    intro:
      "먼저 Mirli를 설치하고 실행하세요(모델 웨이트 다운로드는 <install>설치 가이드</install>에서 다룹니다). 별도의 데몬은 없습니다. 앱이 실행 중이면 서버도 켜져 있습니다. 그런 다음 클라이언트를 고르세요. 모든 항목은 해당 업체의 공식 MCP 문서와 대조해 확인했으며, 각 항목 하단에 링크가 있습니다.",
    then: "그런 다음 평소 말투로 소리를 요청하세요. 예: “{prompt}”",
  },
  path: {
    title: "돌아오는 것은 경로입니다",
    body: "<code>soundbox.generate</code>의 모든 결과에는 디스크에 있는 WAV 파일의 절대 경로가 담겨 있습니다. 에이전트는 base64를 디코딩할 필요도, 만료되는 서명 URL도, 두 번째 호출로 바이트와 바꿔야 하는 ID도 없습니다. 다음 단계는 평범한 셸 작업입니다.",
    copy: "ffmpeg 예시 복사",
    why: "에이전트와 Mirli가 같은 컴퓨터에서 실행되며 파일 시스템을 공유하기 때문에 가능합니다.",
  },
  example: {
    title: "실제 예시",
    intro: "한 번의 대화, 한 번의 도구 호출, 파일 하나. 에이전트 채팅에 보이는 그대로입니다.",
    hear: "이런 문소리 들어 보기",
    caption:
      "첫 단계가 같은 디스크의 경로를 돌려줬기 때문에, 두 번째 단계는 평범한 셸 복사입니다. 채팅 문구는 설명을 위해 쓴 것이지만, 호출과 결과의 형태는 실제와 같습니다.",
    longer: "더 긴 작업은 <post>Claude Code가 Godot 게임용 사운드 여섯 개를 만드는 과정</post>을 보세요. 실제 호출, 실패한 징글, 다시 만든 결과까지 담겨 있습니다.",
  },
  skills: {
    title: "스킬",
    body: "Mirli에는 에이전트 스킬 세 가지도 들어 있습니다. 하나는 효과음을 하나씩 만들고, 하나는 장면과 이야기를 쓰고 목소리를 입히며, 나머지 하나는 사운드 작업 전체를 맡습니다. 게임 코드를 읽고 필요한 사운드를 모두 찾아 생성한 뒤 연결합니다. 앱의 Agents 페이지나 <code>soundbox skills install</code>로 설치하면 Claude Code가 인식합니다. Cursor와 Codex도 같은 스킬을 씁니다. <docs>스킬 작동 방식</docs>.",
  },
  tools: {
    title: "에이전트가 받는 도구",
    intro:
      "그룹 {groups}개에 도구 {tools}개. 인수, 기본값, 반환 형태는 <reference>도구 레퍼런스</reference>에 있습니다.",
    slow: "느림",
    destructive: "삭제 작업",
    groups: {
      sounds: {
        title: "사운드",
        intro:
          "효과음을 만들고 다시 찾습니다. 소리 형태의 결과에는 모두 이 컴퓨터에 있는 WAV 파일의 절대 경로가 담겨 있어, 에이전트가 그때부터 평소의 파일 도구를 쓸 수 있습니다.",
      },
      voices: {
        title: "음성",
        intro:
          "말하는 소리는 별도 경로로 만듭니다. soundbox.generate는 말을 하지 않습니다. speak는 한 번 읽기용입니다. 보관하고 다시 다듬을 것은 스토리에 넣으세요.",
      },
      stories: {
        title: "스토리",
        intro:
          "스토리는 계속 남는 대본입니다. 각 대사는 시간상 위치가 있고, 따로 다시 읽힐 수 있으며, 만든 대화가 끝난 뒤에도 남아 있습니다.",
      },
      arrangement: {
        title: "배치",
        intro:
          "스토리 아래에 있는 타임라인: 클립이 어느 레인에 있는지, 얼마나 큰 소리인지, 열었을 때 스튜디오가 무엇을 보여 줄지.",
      },
      studio: {
        title: "열린 스튜디오",
        intro:
          "사용자가 지금 보고 있는 그대로의 스튜디오: 플레이헤드, 선택 영역, 패널. 편집은 스튜디오 자체의 컨트롤을 거치므로 모두 사용자의 실행 취소 기록에 남습니다. 앱에서 스튜디오가 열려 있어야 합니다.",
      },
      audiobooks: {
        title: "오디오북",
        intro:
          "책은 여러 장으로 이루어지고, 각 장은 하나의 스토리입니다. 원고를 가져와 텍스트와 장을 정리하고, 배역을 정하고, 발음을 고치고, 음성을 입히고, 음악을 깔고, 마스터링해 내보내는 일까지 모두 에이전트에서 할 수 있습니다. 삭제한 책은 휴지통으로 갑니다.",
      },
    },
  },
  models: {
    title: "사용할 수 있는 모델",
    intro:
      "Mirli는 오픈 웨이트 모델을 로컬에서 실행하며, 자체 모델을 학습시키지 않습니다. 각 모델의 라이선스는 다운로드 전에 표시됩니다. 결과물은 사용자의 것이고, 그것으로 무엇을 할 수 있는지는 모델의 약관이 정합니다. <code>list_models</code>도 같은 정보를 <code>commercial_use</code>로 알려 주므로, 에이전트가 생성 전에 확인할 수 있습니다.",
    licence: {
      yes: "상업용 가능",
      conditional: "상업용(조건부)",
      no: "비상업용",
      unknown: "라이선스 미확인",
    },
  },
  faq: {
    title: "자주 묻는 질문",
    setup: "클라이언트 설정",
    reference: "도구 레퍼런스 읽기",
    items: {
      what: {
        question: "MCP가 무엇인가요?",
        answer:
          "Model Context Protocol은 AI 에이전트에게 호출할 수 있는 도구를 제공하는 개방형 표준입니다. Mirli는 자체 프로세스 안에서 MCP 서버를 실행하므로, 연결된 에이전트가 지금 하던 대화를 떠나지 않고도 효과음, 음악, 음성을 생성하고 배치할 수 있습니다.",
      },
      clients: {
        question: "어떤 클라이언트와 함께 쓸 수 있나요?",
        answer:
          "MCP를 지원하는 것이면 무엇이든 됩니다. Claude Code, Codex, Devin, opencode는 명령어 하나로 URL을 받고, Cursor, VS Code, Zed, Cline, Goose, LM Studio, Continue, Antigravity는 설정 파일로 받으며, Cursor, VS Code, Goose, LM Studio에는 원클릭 설치 링크도 있습니다. Claude Desktop은 설정에서 stdio 서버만 실행하므로 mcp-remote 브리지로 연결합니다. 이 페이지의 설정 섹션에 클라이언트별 정확한 단계가 있습니다.",
      },
      key: {
        question: "API 키가 필요한가요?",
        answer:
          "아니요. 인증도 클라우드도 없기 때문에 키도 계정도 없습니다. 서버는 127.0.0.1에서 대기하고 에이전트는 같은 컴퓨터에서 실행됩니다. HTTP로 연결하면 에이전트 쪽에 설치할 것도 없습니다.",
      },
      cost: {
        question: "생성할 때마다 비용이 드나요?",
        answer:
          "들지 않습니다. 내가 다운로드한 오픈 웨이트 모델로 내 GPU에서 생성하므로 초당 요금도, 모델 이용 구독도 없습니다. Mirli 자체도 MIT 라이선스입니다.",
      },
      time: {
        question: "생성에 얼마나 걸리나요?",
        answer:
          "모델과 클립 길이에 따라 몇 초에서 1분 정도입니다. 도구 호출은 오디오가 디스크에 저장될 때까지 기다리므로, 에이전트는 완성된 파일을 받고 확인해야 할 작업 ID가 없습니다.",
      },
      commercial: {
        question: "결과물을 상업적으로 써도 되나요?",
        answer:
          "모델에 따라 다릅니다. 각 모델의 라이선스는 모델 페이지에 적혀 있고, list_models 도구가 commercial_use를 yes, no, conditional로 알려 주므로 상업 작업을 하는 에이전트는 생성 전에 확인할 수 있습니다.",
      },
      leaves: {
        question: "내 컴퓨터 밖으로 나가는 것이 있나요?",
        answer:
          "없습니다. 웨이트는 내 디스크에 있고, 추론은 내 컴퓨터에서 실행되며, WAV는 내 파일 시스템에 저장됩니다.",
      },
      ownAgent: {
        question: "직접 만든 에이전트와도 쓸 수 있나요?",
        answer:
          "네. 어떤 MCP 클라이언트든 같은 URL로 HTTP 연결할 수 있고, 서버에는 Claude 전용 기능이 없습니다. MCP를 거치지 않으려면 같은 로컬 서버가 제공하는 HTTP API를 호출하세요.",
      },
      open: {
        question: "앱을 계속 켜 둬야 하나요?",
        answer:
          "네. MCP 서버는 Mirli 메인 프로세스 안에서 실행되므로 따로 시작할 데몬이 없습니다. 앱이 실행 중이면 도구를 쓸 수 있습니다. 실행 중이 아니면 도구가 해결 방법을 알려 주는 오류를 반환하며, GPU를 두고 경쟁할 두 번째 인스턴스를 띄우지는 않습니다.",
      },
    },
  },
  clients: {
    picker: "MCP 클라이언트",
    formerlyTitle: "{name}(이전 이름 {formerly})",
    serverUrl: "서버 URL",
    copyUrl: "MCP 서버 URL 복사",
    fullSetup: "{name} 전체 설정",
    needsNode: "stdio 브리지에 Node.js 필요",
    formerly: "이전 이름 {formerly}",
    http: "HTTP로 직접 연결",
    bridge: "stdio 브리지로 연결",
    configLives: "설정 파일 위치",
    checkWorked: "작동 확인",
    clientList: "MCP 클라이언트 목록",
    vendorDocs: "{name} MCP 문서",
  },
};

export default mcp;
