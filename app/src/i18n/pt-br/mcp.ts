import type { Messages } from "../en";

const mcp: Messages["mcp"] = {
  seo: {
    title: "Servidor MCP para gerar som localmente | Mirli",
    description:
      "Conecte o Claude Code, o Claude Desktop, o Cursor ou qualquer cliente MCP ao Mirli com uma linha. Efeitos sonoros, música e fala são gerados na sua própria GPU e devolvidos como caminhos absolutos de arquivo. Sem chave de API, sem conta, sem cobrança por geração.",
    imageAlt: "O único comando que conecta o Claude Code ao servidor MCP do Mirli",
  },
  hero: {
    eyebrow: "Servidor MCP",
    title: "Dê ao seu agente um estúdio de som",
    lede: "Efeitos sonoros, música e fala, gerados na sua máquina e devolvidos como caminhos de arquivo que seu agente pode usar. Uma linha conecta o Claude, o Cursor, o VS Code, o Codex ou qualquer cliente MCP.",
    facts: {
      noKey: "Sem chave de API nem conta",
      free: "Nenhum custo por geração",
      gpu: "Roda na sua GPU",
      paths: "Devolve caminhos de arquivo",
    },
    download: "Baixar o Mirli",
    reference: "Referência das ferramentas",
    running:
      "O Mirli precisa estar aberto: o servidor fica dentro do app, em <code>127.0.0.1:17494</code>. Nada sai da sua máquina.",
  },
  setup: {
    title: "Configure seu cliente",
    intro:
      "Primeiro instale e abra o Mirli (<install>o guia de instalação</install> explica como baixar os pesos dos modelos). Não há daemon separado: se o app está aberto, o servidor está no ar. Depois escolha seu cliente. Cada entrada foi conferida com a documentação MCP do próprio fornecedor, com o link no final de cada uma.",
    then: "Depois peça um som em linguagem comum, por exemplo: “{prompt}”",
  },
  path: {
    title: "O que volta é um caminho",
    body: "Todo resultado de <code>soundbox.generate</code> traz o caminho absoluto de um WAV no seu disco. O agente não tem base64 para decodificar, nem URL assinada que expira, nem um id para trocar por bytes numa segunda chamada. O próximo passo dele é trabalho comum de shell:",
    copy: "Copiar o exemplo do ffmpeg",
    why: "Isso funciona porque o agente e o Mirli rodam na mesma máquina e compartilham o sistema de arquivos.",
  },
  example: {
    title: "Um exemplo prático",
    intro: "Uma rodada com uma chamada de ferramenta, gerando um arquivo, do jeito que aparece no chat do seu agente.",
    hear: "Ouça uma porta parecida",
    caption:
      "O segundo passo é uma cópia comum no shell, porque o primeiro devolveu um caminho no mesmo disco. O texto do chat foi escrito para esta ilustração; a chamada e o formato do resultado são reais.",
    longer: "Para uma sessão mais longa, veja o <post>Claude Code fazendo seis sons para um jogo Godot</post>, com as chamadas reais, um jingle que falhou e a nova tentativa.",
  },
  skills: {
    title: "Skills",
    body: "O Mirli também vem com três skills de agente. Uma cria efeitos sonoros avulsos, outra escreve e dá voz a cenas e histórias, e a terceira faz uma passada de som completa: lê o código de um jogo, descobre cada som de que ele precisa, gera e conecta todos. Instale-as pela página Agents do app ou com <code>soundbox skills install</code>, e o Claude Code passa a usá-las. Cursor e Codex aceitam as mesmas skills. <docs>Como as skills funcionam</docs>.",
  },
  tools: {
    title: "As ferramentas que seu agente recebe",
    intro:
      "Ferramentas: {tools}, em {groups} grupos. Argumentos, padrões e formatos de retorno estão na <reference>referência das ferramentas</reference>.",
    slow: "lenta",
    destructive: "destrutiva",
    groups: {
      sounds: {
        title: "Sons",
        intro:
          "Crie um efeito sonoro e encontre-o depois. Todo resultado que é um som traz o caminho absoluto de um WAV nesta máquina, então a partir daí o agente pode usar suas ferramentas de arquivo comuns.",
      },
      voices: {
        title: "Vozes",
        intro:
          "Palavras faladas seguem outro caminho: soundbox.generate não as diz. speak é a leitura avulsa. Coloque em uma história tudo o que você quiser guardar e retrabalhar.",
      },
      stories: {
        title: "Histórias",
        intro:
          "Uma história é um roteiro que fica salvo. Cada fala tem uma posição no tempo, pode ser lida de novo sozinha e continua existindo depois da conversa que a criou.",
      },
      arrangement: {
        title: "Arranjo",
        intro:
          "A linha do tempo por baixo de uma história: em que faixa está cada clipe, qual o volume dele e o que o Studio mostra quando você o abre.",
      },
      studio: {
        title: "O Studio aberto",
        intro:
          "O Studio como a pessoa o vê agora: o cursor de reprodução, a seleção, os painéis. As edições passam pelos próprios controles do Studio, então cada uma entra na pilha de desfazer da pessoa. Exige um Studio aberto no app.",
      },
      audiobooks: {
        title: "Audiolivros",
        intro:
          "Um livro é feito de capítulos, e cada capítulo é uma história. Importe um manuscrito, organize o texto e os capítulos, escale o elenco, corrija pronúncias, dê voz, coloque música por baixo e depois masterize e exporte, tudo a partir de um agente. Um livro excluído vai para a lixeira.",
      },
    },
  },
  models: {
    title: "Os modelos que ele alcança",
    intro:
      "O Mirli roda modelos de pesos abertos localmente e não treina modelos próprios. A licença de cada modelo aparece antes do download. O resultado é seu, e os termos do modelo definem o que você pode fazer com ele. <code>list_models</code> informa o mesmo em <code>commercial_use</code>, para que um agente possa conferir antes de gerar.",
    licence: {
      yes: "Comercial OK",
      conditional: "Comercial (com condições)",
      no: "Não comercial",
      unknown: "Licença não confirmada",
    },
  },
  faq: {
    title: "Perguntas",
    setup: "Configure seu cliente",
    reference: "Ler a referência das ferramentas",
    items: {
      what: {
        question: "O que é MCP?",
        answer:
          "O Model Context Protocol é um padrão aberto para dar a um agente de IA ferramentas que ele pode chamar. O Mirli roda um servidor MCP dentro do próprio processo, então um agente conectado a ele pode gerar efeitos sonoros, música e fala, e organizá-los, sem você sair da conversa em que já está.",
      },
      clients: {
        question: "Quais clientes funcionam com ele?",
        answer:
          "Qualquer um que fale MCP. O Claude Code, o Codex, o Devin e o opencode recebem a URL em um único comando; o Cursor, o VS Code, o Zed, o Cline, o Goose, o LM Studio, o Continue e o Antigravity recebem em um arquivo de configuração, e o Cursor, o VS Code, o Goose e o LM Studio também têm links de instalação com um clique. O Claude Desktop só roda servidores stdio a partir da configuração, então se conecta pela ponte mcp-remote. A seção de configuração desta página tem os passos exatos para cada um.",
      },
      key: {
        question: "Preciso de uma chave de API?",
        answer:
          "Não. Não há chave nem conta, porque não há autenticação nem nuvem: o servidor escuta em 127.0.0.1 e o agente roda na mesma máquina. Via HTTP, não há nada para instalar do lado do agente.",
      },
      cost: {
        question: "Quanto custa cada geração?",
        answer:
          "Nada. A geração roda na sua própria GPU, com modelos de pesos abertos que você baixou, então não há cobrança por segundo nem assinatura para acessar os modelos. O próprio Mirli tem licença MIT.",
      },
      time: {
        question: "Quanto tempo leva uma geração?",
        answer:
          "De segundos a um minuto, dependendo do modelo e da duração do clipe. A chamada da ferramenta espera até o áudio ser gravado no disco, então o agente recebe um arquivo pronto e não precisa consultar o status de um job.",
      },
      commercial: {
        question: "Posso usar o resultado comercialmente?",
        answer:
          "Depende do modelo. A licença de cada modelo está na página dele, e a ferramenta list_models informa commercial_use como yes, no ou conditional, para que um agente trabalhando em algo comercial possa conferir antes de gerar.",
      },
      leaves: {
        question: "Alguma coisa sai da minha máquina?",
        answer:
          "Não. Os pesos estão no seu disco, a inferência roda na sua máquina e o WAV é gravado no seu sistema de arquivos.",
      },
      ownAgent: {
        question: "Posso usar com o meu próprio agente?",
        answer:
          "Sim. Qualquer cliente MCP pode se conectar via HTTP com a mesma URL; nada no servidor é específico do Claude. Para dispensar o MCP, chame a API HTTP que o mesmo servidor local expõe.",
      },
      open: {
        question: "Preciso deixar o app aberto?",
        answer:
          "Sim. O servidor MCP roda dentro do processo principal do Mirli, então não há daemon separado para iniciar. Se o app está aberto, as ferramentas estão disponíveis. Se não está, as ferramentas devolvem um erro que diz o que fazer; elas não abrem uma segunda cópia que disputaria a GPU.",
      },
    },
  },
  clients: {
    picker: "Cliente MCP",
    formerlyTitle: "{name} (antigo {formerly})",
    serverUrl: "URL do servidor",
    copyUrl: "Copiar a URL do servidor MCP",
    fullSetup: "Configuração completa do {name}",
    needsNode: "Precisa do Node.js para a ponte stdio",
    formerly: "antigo {formerly}",
    http: "conecta direto via HTTP",
    bridge: "conecta por uma ponte stdio",
    configLives: "Onde fica a configuração",
    checkWorked: "Confira se funcionou",
    clientList: "A lista de clientes MCP",
    vendorDocs: "Documentação MCP do {name}",
  },
};

export default mcp;
