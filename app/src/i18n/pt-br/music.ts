import type { Messages } from "../en";

const music: Messages["music"] = {
  seo: {
    title: "Gerador gratuito de música com IA: canções e instrumentais | Mirli",
    description:
      "Crie instrumentais e canções com letra a partir de um prompt de texto. O Mirli é um gerador de música com IA gratuito e de código aberto. Ouça {count} faixas, de amapiano e drill a orquestral e chiptune, e copie o prompt exato por trás de cada uma.",
    breadcrumb: "Música",
    playlist: "Música feita com o Mirli",
  },
  rail: {
    listen: "Ouvir",
    learn: "Aprender",
    links: {
      featured: "Destaques",
      trending: "Em alta",
      instrumental: "Instrumental",
      vocal: "Cantadas, com letra",
      "game-music": "Música para jogos",
      artists: "Mais amostras",
      "music-flow": "Como uma faixa é feita",
      craft: "Como escrever o prompt",
      agents: "Para agentes",
      why: "Gratuito e aberto",
      faq: "Perguntas",
    },
    cta: {
      title: "Crie a sua",
      body: "Todo prompt daqui é seu para copiar, editar e gerar de novo.",
      action: "Abrir o gerador",
    },
  },
  player: {
    play: "Tocar {title}",
    pause: "Pausar {title}",
    copyPrompt: "Copiar prompt",
    copyCurrent: "Copiar o prompt desta faixa",
  },
  kind: {
    sung: "cantada",
    instrumental: "instrumental",
  },
  hero: {
    eyebrow: "Gratuito · Código aberto · Faixas para ouvir: {count}",
    title: "Gerador gratuito de música com IA",
    lede: "Descreva uma faixa e o Mirli cria: um instrumental a partir de um prompt de estilo ou uma canção completa que canta a letra que você escreveu. É uma alternativa gratuita e de código aberto ao Suno, sem conta e sem cobrança por faixa.",
    body: "Cada faixa desta página vem com o prompt exato que a gerou. Aperte o play, copie o prompt, troque os instrumentos ou o andamento e crie a sua.",
    generate: "Gerar a sua",
    listen: "Ouvir primeiro",
    featured: "Destaques",
  },
  featured: {
    title: "Destaques",
    lede: "Um recorte do catálogo, do synthwave ao híbrido orquestral e ao power pop cantado. Aperte o play em uma capa para ouvir, ou abra para ler o prompt e a letra.",
  },
  trending: {
    title: "Em alta",
    lede: "Cenas atuais ({count} no total), do amapiano e do drill melódico aos corridos tumbados, hyperpop e UK garage, cada uma em uma faixa de vinte segundos em um gênero que você já conhece.",
    note: "A lista de gêneros é um retrato das cenas atuais. Nenhum destes prompts cita um artista ou um disco. Eles citam instrumentos, ritmos e técnicas de produção, e é a isso que os modelos respondem.",
  },
  instrumental: {
    title: "Música instrumental",
    lede: "Loops e trilhas feitos para ficar por baixo de gameplay, diálogo e cinema, criados com o Stable Audio 3.0 Small Music ({count} no total). Cada linha mostra o prompt por trás, para você copiar um e trocar os instrumentos, o andamento ou o clima.",
  },
  vocal: {
    title: "Canções com letra",
    lede: "Canções do ACE-Step, o modelo que recebe uma letra e a canta ({count} no total). Escreva a letra, descreva o estilo e ele interpreta. A página de cada faixa mostra a letra exata por trás da gravação.",
  },
  gameMusic: {
    title: "Música para jogos",
    lede: "Temas, loops e vinhetas das páginas de efeitos sonoros ({count} no total): trilhas 8 bits e chiptune, temas de chefe, fanfarras e coros. Cada um leva à sua página de amostras, onde estão os outros sons da categoria.",
  },
  artists: {
    title: "Mais amostras",
    lede: "Mais vinte faixas, cada uma com seu próprio estilo. Aperte o play para ouvir, ou copie o prompt e acrescente sua própria ideia para criar algo parecido.",
    sub: "Mais amostras · {genre}",
    play: "{name}, faixa principal",
    copy: "Copiar o prompt da persona {name}",
  },
  craft: {
    title: "Como escrever o prompt de uma música",
    lede: "Três hábitos mudam o resultado mais do que qualquer outra coisa.",
    items: {
      instruments: {
        heading: "Diga os instrumentos e como são tocados",
        body: "“Música épica de batalha” não diz ao modelo o que tocar. “Ostinato staccato de cordas graves, ataques de naipe de metais, batidas de taiko no tempo forte” nomeia cada parte e como ela é tocada, e o resultado volta como um arranjo. Nomear as partes é o que mais separa uma primeira versão que você aproveita de uma que você descarta.",
      },
      tempo: {
        heading: "Defina o andamento em BPM",
        body: "Um número de BPM mexe mais no resultado do que “rápido”, “pulsante” e “intenso” juntos, porque o modelo não precisa interpretar nada. Defina-o sempre que o ritmo importar (165 para uma trilha de corrida, 68 para um blues lento) e use adjetivos para o timbre.",
      },
      lyrics: {
        heading: "Mantenha a letra curta o bastante para caber",
        body: "O ACE-Step canta o bloco de letra palavra por palavra, e uma geração de 20 segundos tem espaço para poucas linhas. Dê a ele uma estrofe inteira e ele atropela as sílabas ou corta o final sem avisar. Use duas ou quatro linhas curtas e repetidas, marcadas com [verse] ou [chorus]. Descreva a voz no prompt: o campo de letra é lido só como palavras a cantar.",
      },
    },
  },
  agents: {
    title: "Deixe um agente compor a trilha",
    mcp: "O Mirli roda um servidor MCP, então um agente de programação pode criar música do mesmo jeito que você. Ele chama <code>soundbox.generate</code> com um prompt, e um bloco de letra se a faixa for cantada, e recebe o caminho de um WAV que pode colocar direto em um jogo, um vídeo ou um app.",
    api: "Todas as faixas desta página foram produzidas pela API HTTP sobre a qual esse servidor é construído, então o que você ouve é o que um agente consegue fazer.",
    connect: "Conectar um agente",
    reference: "Referência da API e do MCP",
  },
  why: {
    title: "Gratuito, de código aberto e seu",
    free: "O Mirli tem licença MIT e é gratuito. Não há conta, chave de API nem cobrança por faixa, e ele não impõe termos próprios sobre o que você gera.",
    local:
      "Os modelos de música são de pesos abertos e rodam na sua máquina, então seus prompts e suas faixas ficam com você, e tudo continua funcionando sem internet depois que os pesos são baixados.",
    terms:
      "Cada faixa indica o modelo que a gerou, porque as condições de uso comercial vêm do modelo. As faixas cantadas usam o ACE-Step, que é MIT. Os instrumentais usam o Stable Audio 3.0 Small Music, gratuito para uso comercial abaixo de USD $1M de receita anual. <terms>Leia os termos de cada modelo</terms>.",
  },
  faq: {
    title: "Perguntas",
    items: {
      commercial: {
        question: "Posso usar esta música em um jogo ou vídeo comercial?",
        answer:
          "Depende do modelo que gerou a faixa; cada linha indica qual foi. Os instrumentais vêm do Stable Audio 3.0 Small Music, sob a Stability AI Community License: uso comercial gratuito abaixo de USD $1M de receita anual, com licença Enterprise obrigatória acima disso. As faixas cantadas vêm do ACE-Step 1.5, cujo arquivo LICENSE é MIT: uso comercial permitido, sem limite. A música para jogos vem do ACE-Step 1.5 XL Turbo (o coro do trailer, do ACE-Step 1.5 Turbo), sob a mesma licença MIT. O próprio Mirli é MIT e não impõe termos sobre o que você gera.",
      },
      length: {
        question: "Qual pode ser a duração de uma faixa gerada?",
        answer:
          "O Stable Audio 3.0 Small Music gera até 120 segundos de uma vez e o ACE-Step até 60. As faixas do catálogo têm cerca de 20 segundos e a música para jogos vai de 8 a 30, tamanho de loop ou de vinheta. Para algo mais longo que o limite, gere trechos e monte-os.",
      },
      vocals: {
        question: "Qual modelo devo usar para música com vocal?",
        answer:
          "O ACE-Step. O Stable Audio não tem caminho para voz e não canta palavras; peça um refrão e você recebe um instrumental com uma linha melódica onde estaria a voz. O ACE-Step recebe um campo de letra separado e o canta palavra por palavra, e o prompt define o gênero e a instrumentação.",
      },
      cloud: {
        question: "Isso roda na nuvem?",
        answer:
          "Não. Os dois modelos rodam na sua máquina pelo audio.cpp, um binário nativo, a partir de pesos GGUF quantizados. Não há stack Python, conta, chave de API nem cobrança por faixa. Depois que os pesos são baixados, funciona sem internet. As faixas desta página foram geradas assim, em uma única GPU de desktop.",
      },
      durations: {
        question: "Por que as durações não batem com o que foi pedido?",
        answer:
          "Todas as faixas daqui pediram 20 segundos e voltaram com algo entre 10,7 e 20,0. Modelos de áudio por difusão geram um comprimento latente que corresponde só aproximadamente a segundos, então a duração pedida é uma meta. Se você precisa de uma duração exata, gere mais longo do que precisa e corte.",
      },
      agents: {
        question: "Um agente pode gerar isso no meu lugar?",
        answer:
          "Sim. O Mirli expõe um servidor MCP, então um agente de programação pode chamar soundbox.generate com um prompt e um bloco de letra e receber o caminho absoluto de um WAV para colocar em um projeto. Todas as faixas desta página foram produzidas pela API HTTP sobre a qual esse servidor é construído.",
      },
    },
  },
  related: {
    title: "Coleções relacionadas",
    lede: "Mais trilhas para jogos e o restante do catálogo.",
    links: {
      "8bit": "Música de fundo 8 bits",
      chiptune: "Música chiptune",
      sfx: "Todas as coleções de efeitos sonoros",
      models: "Os modelos que o Mirli roda",
    },
  },
  footer:
    "Nenhum artista, lançamento ou disco real é retratado nesta página. O áudio foi feito pelos modelos indicados em cada faixa e codificado em MP3 para a web; cada arquivo é baixado por inteiro. <github>O Mirli no GitHub</github>.",
};

export default music;
