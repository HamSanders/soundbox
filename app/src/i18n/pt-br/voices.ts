import type { Messages } from "../en";

const voices: Messages["voices"] = {
  seo: {
    title: "Texto para fala, clonagem de voz e roteiros | Mirli",
    description:
      "Texto para fala, clonagem de voz e roteiros com vários personagens na sua própria máquina. Modelos de voz de pesos abertos: {count}, cada um com a sua licença. Vários são não comerciais.",
  },
  hero: {
    badge: "Texto para fala · clonagem de voz · local",
    title: "Texto para fala, clonagem de voz e roteiros",
    lede: "Digite uma fala e receba a leitura como um clipe na sua biblioteca. Clone uma voz a partir de um WAV que você enviar ou de um som que já criou e use-a em qualquer lugar onde caberia uma voz embutida. Escreva um roteiro com personagens, pausas e entonações, e o Studio o lê fala por fala em uma linha do tempo que você pode reorganizar. Tudo roda na sua máquina, com modelos de pesos abertos que você escolhe e baixa.",
    install: "Guia de instalação",
    models: "Ver os modelos de voz",
  },
  storyCaption:
    "Cada fala do roteiro é um clipe na faixa do seu personagem. Arraste uma para antes e o roteiro se reorganiza: a linha do tempo define a ordem de leitura.",
  oneLine: {
    title: "Uma fala, um clipe",
    lede: "O caso mais simples é uma única leitura.",
    library:
      "Digite uma fala, escolha uma voz e aperte Speak. O resultado é um som comum na sua biblioteca: você pode marcá-lo com tags, encontrá-lo na busca e exportá-lo como WAV, e ele continua lá depois que você sai da página.",
    delivery:
      "A entonação é definida separadamente do texto. Escrever <code>{cue}</code> no texto faz o modelo dizer a palavra “{word}” em voz alta, por isso a entonação tem controles próprios. O Mirli lê a tabela de parâmetros de cada família de modelos, e os controles que você vê são os que aquele modelo aceita. Um modelo sem controles de entonação não mostra nenhum.",
  },
  hear: {
    title: "Ouça uma voz",
    lede: "O começo de um post do blog deste site, lido por uma voz no Chatterbox.",
  },
  stories: {
    title: "Um roteiro que fica",
    lede: "Uma história é uma lista ordenada de falas. Cada fala tem um lugar no roteiro e uma posição na linha do tempo.",
    perLine:
      "Escreva as falas, dê um personagem a cada uma e gere as vozes uma de cada vez. A geração é por fala, então quando uma leitura sai errada (uma palavra mal pronunciada, uma interpretação sem vida) você gera de novo só aquela fala e deixa o resto do roteiro como está.",
    timeline:
      "As falas ficam em uma linha do tempo multipista. Você pode mover clipes, dividi-los, reordená-los e silenciar uma faixa. Quando terminar, a história é exportada como um único WAV mixado. Excluir uma história mantém o áudio na biblioteca, a menos que você escolha removê-lo também.",
    fromAudio:
      "Uma história também pode começar de um áudio existente: entregue a ela um som da biblioteca e ele abre como história, com a opção de separá-lo em stems, cada um na sua própria faixa.",
  },
  cast: {
    title: "Montando o elenco",
    lede: "As vozes têm uma biblioteca própria. Escolha uma voz embutida ou clone uma a partir de um clipe.",
    builtIn: {
      title: "Vozes embutidas",
      body: "Muitas famílias de modelos vêm com vozes nomeadas. Salvar uma como voz dá a ela um nome e notas suas, para você escalar “o atendente cansado” em todos os roteiros e ter sempre a mesma voz.",
    },
    cloned: {
      title: "Vozes clonadas",
      body: "Os modelos que permitem clonagem recebem um clipe de referência (um som que já está na sua biblioteca ou um WAV que você envia) e leem um texto novo com aquela voz. No Voice Lab você testa cada voz com uma leitura de prova antes de usá-la em um roteiro.",
    },
    consent:
      "Quase nenhuma das licenças desses modelos exige a permissão de uma pessoa antes de clonar a voz dela. Obter esse consentimento é responsabilidade sua.",
  },
  tuning: {
    title: "Controles para cada modelo",
    lede: "O painel de parâmetros é montado a partir do que cada modelo aceita. Trocar de modelo refaz os controles.",
    definitions:
      "O Mirli traz definições de parâmetros para <num>29 famílias de modelos</num>, <num>165 controles</num> no total, entre sliders, números, chaves, opções e texto. Elas vêm do próprio arquivo de parâmetros do audio.cpp e são conferidas com o código-fonte de cada família. As configurações de entonação (“como esta fala deve ser dita”) e as de amostragem (“quanto o sampler deve se esforçar”) ficam agrupadas separadamente.",
    unknownKeys:
      "São opções da requisição, e o audio.cpp aceita chaves desconhecidas sem reclamar, então um parâmetro escrito errado não gera erro. Como o painel é montado a partir das definições reais, ele nunca mostra um controle que o modelo ignoraria.",
    demo: "A demonstração mostra dois comportamentos do app. Alguns parâmetros não fazem nada até que outro esteja ativado, então os controles dependentes ficam acinzentados até que o parâmetro que os libera seja definido. Só os valores que você muda são enviados: se você não mudar nada, a requisição não leva opções e valem os padrões do próprio modelo.",
    shared:
      "O mesmo painel controla efeitos sonoros e música. Ele aparece aqui porque os modelos de voz são os que têm mais o que ajustar.",
  },
  agents: {
    title: "Agentes também podem escrever e dar voz a roteiros",
    lede: "As ferramentas de história estão na mesma interface MCP que todo o resto do Mirli.",
    tools:
      "Um agente conectado pode falar uma frase avulsa, criar uma história, adicionar falas com personagens e entonação por fala, revisá-las e gerar as vozes, pelos mesmos endpoints que o app usa. Cada arquivo gerado volta com um caminho absoluto, então o agente pode passar a narração para o ffmpeg ou colocá-la em um projeto de vídeo.",
    live: "A página da história mantém uma conexão ao vivo aberta, então as falas que um agente escreve aparecem na hora, sem recarregar. A página Agents atribui cada chamada ao cliente que a fez.",
  },
  models: {
    title: "Modelos de voz: {count}, cada um com sua licença e seu status de verificação",
    lede: "Voz é a maior categoria do catálogo: {count} de {total} modelos são de texto para fala, conversão de voz ou clonagem. As licenças deles também são as que mais variam.",
    verified: {
      one: "Todos os modelos de voz do catálogo são opcionais: só aparecem no seletor do app depois que você os ativa na página de modelos. Um dos {total} foi verificado de ponta a ponta; os outros vêm da lista de modelos que acompanha o audio.cpp e estão marcados como não verificados. A página de cada modelo diz qual é o caso.",
      other:
        "Todos os modelos de voz do catálogo são opcionais: só aparecem no seletor do app depois que você os ativa na página de modelos. {count} dos {total} foram verificados de ponta a ponta; os outros vêm da lista de modelos que acompanha o audio.cpp e estão marcados como não verificados. A página de cada modelo diz qual é o caso.",
    },
    licences:
      "As licenças variam muito. Dos {count}: {nonCommercial} são não comerciais, {conditional} permitem uso comercial só sob condições (tetos de receita, obrigação de atribuição, licenças de voz por pessoa) e {unknown} não têm licença confirmada e são tratados como não comerciais. Para trabalho comercial, leia a entrada do modelo específico antes de gerar qualquer coisa que pretenda publicar.",
    cta: "Leia as análises de licença em /models",
  },
  close: {
    eyebrow: "Para rodar",
    title: "As vozes vêm com o app",
    body: "O Voice Studio, as histórias e o Voice Lab fazem parte do Mirli. Eles usam o mesmo servidor local em <code>{address}</code> e a mesma biblioteca, sem conta. Antes da primeira leitura você precisa de um modelo de texto para fala. Confira a licença dele antes: as licenças de voz variam mais do que as de qualquer outra categoria do catálogo.",
    install: "Guia de instalação",
    models: "Ver os modelos",
    studio: "O Studio",
  },
};

export default voices;
