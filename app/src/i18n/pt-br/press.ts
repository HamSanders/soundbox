import type { Messages } from "../en";

const press: Messages["press"] = {
  seo: {
    title: "Kit de imprensa | Mirli",
    description:
      "Descrições para citar, uma ficha técnica e vídeos, capturas de tela e logos para baixar, para quem for cobrir o Mirli, o app gratuito que gera efeitos sonoros, música e fala no seu próprio computador.",
    imageAlt: "Kit de imprensa do Mirli",
  },
  hero: {
    eyebrow: "Kit de imprensa",
    title: "Mirli, para quem vai escrever ou gravar sobre ele",
    lede: "Tudo nesta página pode ser usado livremente em matérias sobre o Mirli, e o crédito é bem-vindo. Os números vêm do README, do catálogo de modelos e de medições feitas em uma única máquina, e cada arquivo abaixo é baixado diretamente.",
    videos: "Vídeos",
    contact: "Contato",
  },
  describe: {
    title: "Em uma frase",
    body: "Cite qualquer um destes textos como está. Mirli é uma palavra só, com M maiúsculo. Ele se chamava Soundbox, e o repositório no GitHub ainda tem esse nome.",
    copy: "Copiar",
    line: {
      label: "Uma frase",
      copyLabel: "Copiar a frase",
      text: "O Mirli é um app gratuito e de código aberto que gera efeitos sonoros, música e fala no seu próprio computador a partir de modelos de IA de pesos abertos, sem conta e sem enviar nada.",
    },
    paragraph: {
      label: "Um parágrafo",
      copyLabel: "Copiar o parágrafo",
      text: "O Mirli é um app gratuito, com licença MIT, para Windows e macOS, que gera efeitos sonoros, música, canções com letra e fala no seu próprio computador. Ele roda modelos de pesos abertos pelo audio.cpp, um runtime em C++, então não há Python para instalar. Nada é enviado e não há conta. Quatro modelos foram verificados de ponta a ponta e vêm ativados; outros {optIn}, a maioria de texto para fala, podem ser ativados, e cada um mostra sua licença antes do download. Em uma RTX 5080, um efeito sonoro de cinco segundos leva 1,3 segundo com o modelo já carregado. Os clipes podem ser organizados em uma linha do tempo multipista, e um servidor MCP embutido permite que agentes de programação como o Claude Code e o Cursor criem sons e os salvem em um projeto.",
    },
  },
  facts: {
    title: "Ficha técnica",
    items: {
      price: { term: "Preço", detail: "Gratuito, sem assinatura, créditos nem conta." },
      licence: {
        term: "Licença",
        detail:
          "O Mirli em si é MIT. Os pesos de cada modelo têm a própria licença, mostrada antes do download, e é essa licença que decide o que você pode fazer com o resultado.",
      },
      runsOn: {
        term: "Roda em",
        detail:
          "No seu próprio computador. GPUs NVIDIA usam CUDA e o Apple silicon usa Metal. Sem uma GPU compatível, roda na CPU, onde um clipe leva minutos em vez de segundos. Funciona offline depois que os pesos são baixados.",
      },
      runtime: {
        term: "Runtime",
        detail:
          "Todos os modelos rodam pelo <link>audio.cpp</link>, um runtime nativo em C++, então não é preciso nem Python nem o CUDA toolkit.",
      },
      models: {
        term: "Modelos",
        detail:
          "{verified} verificados de ponta a ponta e ativados por padrão: Stable Audio 3.0 SFX, Stable Audio 3.0 Small Music, ACE-Step 1.5 Turbo e MiniMax Music 3. Outros {optIn} podem ser ativados, 45 deles de texto para fala.",
      },
      makes: {
        term: "O que gera",
        detail:
          "Efeitos sonoros e ambiência, instrumentais, canções a partir de uma letra, fala, vozes clonadas, conversão de voz e separação de stems.",
      },
      install: {
        term: "Instalação",
        detail:
          "Instaladores para Windows 10 e 11 (x64) e macOS (Apple silicon e Intel). Linux x64 como AppImage ou .deb, e Docker para um servidor sem interface gráfica.",
      },
      agents: {
        term: "Para agentes",
        detail:
          "Um servidor MCP com {tools} ferramentas para o Claude Code, o Cursor e qualquer outro cliente MCP, três skills de agente (incluindo uma passada de som completa para jogos) e uma API HTTP local.",
      },
      data: {
        term: "Dados",
        detail:
          "O áudio é salvo como arquivos WAV em ~/.soundbox, e a biblioteca é um único arquivo SQLite ao lado deles. Nada é enviado para lugar nenhum.",
      },
    },
  },
  timings: {
    title: "Quanto tempo leva uma geração",
    body: "Medido em uma RTX 5080 (16 GB) com o audio.cpp 0.9.2. \"A quente\" significa que o modelo já estava carregado. Uma GPU menor é mais lenta, e só na CPU o mesmo clipe leva minutos.",
    request: "Pedido",
    model: "Modelo",
    time: "Tempo",
    rows: {
      sfx: { what: "Efeito sonoro de 5 s", time: "1,3 s a quente, 11,8 s a frio" },
      instrumental: { what: "Instrumental de 10 s", time: "8,0 s" },
      song: { what: "Canção com letra de 15 s", time: "15 s a quente, 151 s no primeiro carregamento" },
      orchestral: { what: "Peça orquestral de 15 s", time: "42 s" },
    },
  },
  videos: {
    title: "Vídeos",
    body: 'Use-os inteiros ou editados em matérias sobre o Mirli, e o crédito é bem-vindo. Cada um é um MP4 H.264 com menos de 10 MB, que o X aceita do jeito que está. Nos vídeos da série "Dê vida a..." (no original, "Bring your ___ to life"), cada som foi gerado no Mirli a partir do prompt mostrado na tela.',
    vertical: "Vertical",
    poster: "Pôster",
    note: "Os vídeos do tour, dos bastidores e dos agentes terminam no endereço anterior do projeto, <old>{old}</old>, que redireciona para <new>{new}</new>. O vídeo dos bastidores foi editado na {version}, então a versão que aparece nele é mais antiga que a release atual.",
    items: {
      vibe: {
        title: "O tour de 30 segundos",
        goodFor: "O que o Mirli faz e para quem ele é, editado sobre uma música gerada nele.",
      },
      tech: {
        title: "Por dentro",
        goodFor:
          "O audio.cpp no lugar de um ambiente Python, troca de modelos e tempos de geração medidos. Bom para um público técnico.",
      },
      agents: {
        title: "Agentes e MCP",
        goodFor:
          "Um agente pede uma porta batendo via MCP e recebe o caminho de um WAV. Bom para matérias sobre ferramentas de programação com IA.",
      },
      games: {
        title: "Dê vida aos seus jogos",
        goodFor: "O Claude Code cria seis sons e os integra a um pequeno jogo em Godot.",
      },
      models3d: {
        title: "Dê vida aos seus modelos 3D",
        goodFor: "Uma criatura silenciosa no Blender acorda, tagarela e ruge.",
      },
      playlist: {
        title: "Dê vida à sua playlist",
        goodFor:
          "Seis faixas de três modelos preenchem uma playlist vazia. Duas delas são canções com letra.",
      },
      hauntedHouse: {
        title: "Dê vida à sua casa mal-assombrada",
        goodFor: "Uma casa mal-assombrada silenciosa ganha sete efeitos sonoros e uma base musical, para o Halloween.",
      },
      gamesVertical: {
        title: "Dê vida aos seus jogos (vertical)",
        goodFor: "O mesmo vídeo, editado para Shorts, Reels e TikTok.",
      },
      playlistVertical: {
        title: "Dê vida à sua playlist (vertical)",
        goodFor: "O mesmo vídeo, editado para Shorts, Reels e TikTok.",
      },
    },
  },
  stills: {
    title: "Capturas de tela e GIFs",
    body: "Tiradas do app em execução, no tema escuro. Clique em uma para ver o arquivo em tamanho real.",
    gifs: "GIFs",
    items: {
      studio: {
        alt: "O Studio do Mirli: um roteiro distribuído entre três vozes acima de uma linha do tempo com narração, diálogo, uma base musical, ambiência e efeitos sonoros em cinco faixas",
        caption: "O Studio, com um roteiro distribuído entre três vozes acima da linha do tempo.",
      },
      sfx: {
        alt: "A página SFX: o editor de prompt ao lado de dez efeitos sonoros com seus selos de licença, modelos e durações",
        caption: "A página de efeitos sonoros. Cada versão guarda o prompt, o modelo e a seed.",
      },
      music: {
        alt: "A página Music: um formulário com modelo, licença, chave de letra, estilos e andamento ao lado de sete faixas geradas, uma delas no player",
        caption: "A página de música aceita um prompt de estilo ou uma letra.",
      },
      models: {
        alt: "A página Models: os pacotes Fast, Balanced, Quality e Max, cada um indicando um modelo para efeitos sonoros, música e voz, com o tamanho",
        caption: "Os pacotes de modelos instalam um modelo para efeitos sonoros, um para música e um para voz.",
      },
      agents: {
        alt: "A página Agents: contagem de chamadas do dia, comandos de conexão para copiar e colar e os clientes MCP que já se conectaram",
        caption: "A página de agentes lista cada cliente MCP que se conectou e o que ele chamou.",
      },
      library: {
        alt: "A Library do Mirli: música, efeitos sonoros e fala em uma só lista, com selos de licença, modelos e durações, acima do player",
        caption: "Efeitos sonoros, música e fala em uma só biblioteca.",
      },
      voiceLab: {
        alt: "O Voice Lab: vozes salvas em cartões e em uma tabela, clonadas de um clipe ou embutidas em um modelo, com o número de leituras de cada uma",
        caption: "Vozes salvas e clonadas no Voice Lab.",
      },
      threeModels: {
        alt: "O mesmo prompt e a mesma seed gerados pelo Stable Audio 3.0 Small Music, pelo MiniMax Music 3 e pelo ACE-Step 1.5 Turbo, com tempos de geração medidos em uma RTX 5080",
        caption: "O mesmo prompt em três modelos de música, com os tempos de geração.",
      },
      timings: {
        alt: "Tempos de geração dos modelos verificados do Mirli, medidos em uma RTX 5080",
        caption: "Tempos de geração medidos em uma RTX 5080.",
      },
      swapModels: {
        alt: "Trocando o modelo por trás de um prompt no Mirli",
        caption: "Trocando o modelo por trás de um prompt.",
      },
      noPython: {
        alt: "O ambiente Python de sempre para um modelo, riscado e substituído por um único binário nativo do audio.cpp",
        caption: "Um binário nativo no lugar de um ambiente Python.",
      },
    },
  },
  brand: {
    title: "Marca, cores e tipografia",
    body: "A marca é um M desenhado com um único traço de caneta que começa como uma onda sonora, sobre um bloco arredondado. Use o bloco que combinar com o seu fundo e, por favor, não mude as cores nem redesenhe a marca.",
    png: "PNG, 1024 px",
    marks: {
      dusk: { label: "Bloco Dusk", alt: "A marca do Mirli, bloco Dusk" },
      paper: { label: "Bloco Paper", alt: "A marca do Mirli, bloco Paper" },
    },
    colours: "Cores",
    colourUses: {
      dusk: "O fundo do tema escuro: um cinza-escuro quente, nunca preto puro.",
      paper: "O fundo do tema claro e o texto no tema escuro.",
      ink: "Texto sobre o Paper, a marca e os botões.",
      chalk: "Rótulos e texto secundário no tema escuro.",
      beak: "Onde há som acontecendo: o cursor de reprodução, um modelo em execução. Um ponto ou uma linha fina, nunca texto.",
    },
    type: "Tipografia",
    typeBody:
      "<display>Big Shoulders Display</display>, uma fonte condensada de cartaz, só para a marca, o logotipo e os títulos de página; <inter>Inter</inter> para a interface e tudo o que se lê por mais tempo; e <courier>Courier Prime</courier> para rótulos e a linha de registro sob cada som. As três são gratuitas sob a SIL Open Font License.",
  },
  links: {
    title: "Links",
    items: {
      source: "Código-fonte no GitHub",
      release: "Baixar a release mais recente",
      docs: "Documentação",
      sfx: "Amostras de efeitos sonoros",
      music: "Amostras de música",
      models: "Modelos e licenças",
      mcp: "O servidor MCP",
    },
  },
  contact: {
    title: "Contato",
    email:
      "Anthony Saviano é o fundador do Mirli. Para entrevistas, dúvidas de review ou um arquivo em outro formato, envie um e-mail para <mail>{email}</mail>. Investidores e parceiros podem escrever para <invest>{investorEmail}</invest>.",
    issue:
      "Para entrevistas, dúvidas de review ou um arquivo em outro formato, <issue>abra uma issue no GitHub</issue>.",
  },
};

export default press;
