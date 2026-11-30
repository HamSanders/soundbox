import type { Messages } from "../en";

const home: Messages["home"] = {
  seo: {
    title: "Mirli: AI 효과음·음악·음성을 위한 무료 로컬 ElevenLabs·Suno 대안",
    description:
      "내 GPU에서 실행되는 무료 오픈소스 ElevenLabs·Suno 대안: AI 효과음, 가사가 있는 음악, 텍스트 음성 변환, 음성 복제. 계정도 크레딧도 필요 없고 오프라인에서 작동하며, Claude Code와 Cursor용 MCP 서버를 제공합니다.",
  },
  hero: {
    eyebrow: "아무 카드나 눌러 들어 보세요",
    title: "ElevenLabs와 Suno의 무료 오픈소스 대안",
    lede: "효과음, 음악, 음성.",
    star: "GitHub에서 Star 하기",
    noGpu: "그래픽 카드가 없나요? <cloud>Mirli Cloud 대기자 명단에 등록하세요</cloud>",
    shotAlt:
      "Music 페이지를 연 Mirli 앱: ACE-Step 모델 선택, 연주곡 스위치, 스타일 프롬프트가 있는 Create 패널 옆에 라이선스 배지가 붙은 생성 트랙 일곱 개의 목록이 있고, 하단에 플레이어가 있습니다.",
    measured:
      "위의 모든 클립은 데스크톱 GPU 한 대로 만들었습니다. 모델을 불러온 뒤에는 RTX 5080에서 5초짜리 효과음이 1.3초 만에 만들어집니다. <more>수백 개 더 들어 보기</more>",
  },
  makes: {
    eyebrow: "만들 수 있는 것",
    title: "AI 효과음, 음악, 음성",
    sfx: {
      title: "효과음",
      body: "재질, 동작, 공간을 설명하면 WAV 파일이 만들어지고, 프롬프트와 시드도 함께 보관됩니다.",
      cta: "효과음 둘러보기",
    },
    music: {
      title: "가사가 있거나 없는 음악",
      body: "스타일 프롬프트로 연주곡을 만듭니다. 가사를 추가하면 노래하는 모델이 나머지를 맡습니다.",
      cta: "트랙 들어 보기",
    },
    voice: {
      title: "텍스트 음성 변환과 음성 복제",
      body: "대본을 소리 내어 읽게 하거나, 짧은 클립으로 음성을 복제해 대본의 대사마다 배역을 맡길 수 있습니다.",
      cta: "음성 기능 알아보기",
    },
  },
  studio: {
    eyebrow: "스튜디오",
    title: "하나의 타임라인에서 모두 배치하세요",
    body: "효과음, 음악, 대사를 멀티트랙 타임라인에 올리고, 이펙트를 더해 한 파일로 믹스다운합니다.",
    cta: "스튜디오 보기",
  },
  agents: {
    eyebrow: "에이전트용",
    title: "코딩 에이전트가 소리를 만들게 하세요",
    body: "Mirli는 MCP 서버를 실행하므로 Claude Code, Cursor 등 모든 MCP 클라이언트가 오디오를 생성해 프로젝트에 바로 파일로 넣을 수 있습니다. 앱을 실행한 다음 아래 명령을 실행하세요.",
    connect: "에이전트 연결하기",
    reference: "API 및 MCP 레퍼런스",
  },
  compare: {
    eyebrow: "비교",
    title: "Mirli와 호스팅 서비스",
    body: "오픈 모델은 일관성 대신 소유권을 줍니다.",
    hosted: "호스팅 서비스(ElevenLabs, Suno 등)",
    rows: {
      runsOn: ["실행 위치", "업체의 GPU", "내 컴퓨터"],
      cost: ["비용", "구독 또는 크레딧", "전기 요금"],
      models: ["모델", "비공개, 튜닝됨, 일관적", "오픈 웨이트, 모델마다 품질이 다름"],
      rights: [
        "결과물 권리",
        "업체의 서비스 약관",
        "만든 모델의 라이선스, 미리 표시됨",
      ],
      offline: ["오프라인", "불가", "가능(웨이트 다운로드 후)"],
      source: ["소스", "비공개", "MIT"],
    },
    note: "호스팅 서비스는 업체마다 다르고 약관도 바뀌므로, 이 표는 일반적인 비교입니다. 설정 없이 잘 다듬어진 음성 하나가 필요하다면 호스팅 서비스가 더 잘 맞습니다.",
  },
  faq: {
    eyebrow: "FAQ",
    title: "자주 묻는 질문",
    more: "더 자세한 내용은 <docs>문서</docs>와 <models>모델 페이지</models>에 있습니다.",
    items: {
      free: {
        question: "정말 무료인가요?",
        answer:
          "앱은 MIT 라이선스입니다. 계정도, 크레딧 차감도 없습니다. 모델 웨이트는 별개로, 각각 자체 라이선스가 있고 그중 여러 개는 상업적 사용을 금지합니다. 라이선스는 다운로드 전에 표시됩니다.",
      },
      gpu: {
        question: "GPU가 꼭 필요한가요?",
        answer:
          "검증된 모델은 VRAM 몇 GB면 충분하고, MiniMax Music 3는 약 10 GB가 필요합니다. 전용 GPU가 없어도 작동하지만 느립니다. GPU에서 몇 초 걸리는 클립이 CPU에서는 몇 분 걸립니다.",
      },
      offline: {
        question: "오프라인에서도 작동하나요?",
        answer:
          "네, 웨이트를 다운로드한 뒤에는 작동합니다. 생성은 내 컴퓨터에서 이루어지고 아무것도 업로드되지 않습니다. 앱이 스스로 보내는 요청은 하루 한 번 새 버전을 확인하는 것뿐이며, 버전과 플랫폼 외에는 아무것도 보내지 않습니다. 이 확인은 Settings에서 끌 수 있습니다.",
      },
      commercial: {
        question: "만든 결과물을 상업 프로젝트에 써도 되나요?",
        answer:
          "그건 앱이 아니라 그 소리를 만든 모델의 라이선스가 정합니다. 모델 페이지에서 다운로드 전에 각 라이선스를 보여 주며, 라이선스를 확인할 수 없는 모델은 비상업용으로 취급합니다. 법률 자문이 아니므로, 출시 전에 라이선스를 직접 읽어 보세요.",
      },
      mac: {
        question: "Mac에서도 실행되나요?",
        answer:
          "Apple silicon과 Intel Mac용, 그리고 Windows 10 및 11용 설치 프로그램이 있습니다. 다만 검증된 모델 중 Mac에서 확인된 것은 아직 없으니 테스트되지 않은 것으로 봐 주세요. Linux는 소스에서 실행합니다.",
      },
      models: {
        question: "어떤 모델을 실행하나요?",
        answer:
          "네 개는 처음부터 끝까지 검증되었고 기본으로 켜져 있습니다: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo, MiniMax Music 3. 그 밖에 수십 개를 모델 페이지에서 켤 수 있고, 각 모델의 라이선스는 다운로드 전에 표시됩니다.",
      },
      renamed: {
        question: "예전 이름이 Soundbox 아니었나요?",
        answer:
          "맞습니다. Mirli의 예전 이름은 Soundbox이며, 같은 앱에 새 이름을 붙인 것입니다. 기존 설치, 설정, 라이브러리는 그대로 유지되고, soundbox 명령어, soundbox.* MCP 도구, GitHub 저장소는 당분간 예전 이름을 씁니다.",
      },
    },
  },
  download: {
    eyebrow: "다운로드",
    title: "Mirli 다운로드",
    body: "Windows나 macOS용 설치 프로그램 하나면 됩니다. 모델은 처음 고를 때 앱 안에서 다운로드됩니다. 빌드에 아직 서명이 없어서 처음 실행할 때 확인을 요청합니다.",
    agentLabel: "또는 에이전트에게 설치를 맡기세요",
    agentPrompt: "다음 문서에 따라 이 컴퓨터에 Mirli를 설치하고 제대로 작동하는지 확인해 주세요:",
    readme: "README 읽기",
    guide: "설치 가이드",
  },
  cloud: {
    eyebrow: "Mirli Cloud · 출시 예정",
    title: "그래픽 카드가 없나요? Mirli Cloud를 쓰세요",
    body: "모델을 대신 실행해 드립니다. 브라우저나 Mirli 앱에서 효과음, 음악, 음성을 만들고 만든 만큼만 비용을 냅니다. 대기자 명단에 등록하시면 서비스가 열릴 때 이메일을 한 번 보내 드립니다.",
    cta: "대기자 명단 등록",
  },
  footer: {
    licenceLead: "Mirli는 MIT 라이선스입니다. 모델 웨이트는 그렇지 않습니다.",
    licence:
      "각 모델에는 자체 라이선스가 있으며, 여러 모델이 상업적 사용을 금지합니다. Mirli는 사용자의 지시에 따라 Hugging Face에서 웨이트를 다운로드할 뿐 재배포하지 않습니다. 생성한 소리로 할 수 있는 일은 그 소리를 만든 모델의 라이선스가 정합니다.",
    label: "푸터",
    elsewhere: "다른 곳에서",
    waitlist: "Mirli Cloud 대기자 명단",
    models: "모델과 라이선스",
    api: "API와 MCP",
    press: "보도 자료",
    install: "설치",
    guides: "가이드",
    elevenlabs: "ElevenLabs 대안",
    suno: "Suno 대안",
    sfx: "효과음 생성기",
    gameAudio: "게임 오디오",
    voiceovers: "텍스트 음성 변환과 음성 복제",
    languages: "언어",
  },
};

export default home;
