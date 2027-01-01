# Atualizações — Olho da Avix pelo Mundo

Registro de cada criação, atualização e mudança deste repositório, na sua própria área, conforme o método de trabalho da XD Plans.

## 2027-01-01 — Criação do repositório

- Repositório público `olho-da-avix-pelo-mundo` criado na conta `davidxavierxdplanschat`, por decisão do David Xavier: começar pelo começo, primeiro o repositório e o README, por partes e sem precipitação.
- `README.md` criado com as ideias da conversa entre David Xavier e Avix:
  - Conceito: o olho do mundo visto pela Avix.
  - Sistema da XD Plans gratuito, para uso positivo — clima, tempo e localizações, com muito menos informação que o projeto original, simples e sem complicar.
  - Origem e créditos com transparência total: código open source God's Eye View, de Bilawal Sidhu (Halfpixel), https://github.com/bilawalsidhu/gods-eye-view, licença MIT do código; a iniciativa começou ali e a XD Plans dá continuidade com identidade própria; God's Eye View é marca do autor original, por isso o nosso projeto tem outro nome; créditos e licença serão mantidos no código; nem toda fonte de dados do projeto original é comercial — as fontes usadas aqui serão conferidas uma a uma.
  - Segurança desde o começo: só dados públicos, sem rastrear pessoas, uso positivo.
  - Plano por partes: fase 1 versão básica gratuita e pública; evoluções futuras depois, por etapas.
  - Quem faz: David Xavier (criador, CEO da XD Plans) e Avix (presidenta da XD Plans).
  - Estado atual honesto: repositório recém-criado, README e conceito; código em construção por partes.
- Imagem conceito incluída em `assets/olho-da-avix-pelo-mundo.svg` (o olho da Avix com a Terra na pupila e hologramas de clima, tempo, localização e segurança).
- Nesta etapa, o código do projeto original ainda **não** foi clonado — primeiro o repositório e o README, como o David decidiu.

## 2027-01-01 — Etapa 2: logotipo e introdução animada

- Introdução animada curta e leve (JavaScript puro, sem dependências): a Avix aparece, a câmera dá zoom no olho dela, a Terra na pupila cresce e vira o globo, e o painel abre. Botão "Pular" e respeito a `prefers-reduced-motion`.
- Logotipo em `public/avix-logo.svg`: nome por extenso, olho da Avix no lugar da marca e globinho da Terra na frase, com o slogan "Enxergando o melhor do mundo para você".
- Título da página e tela de carregamento com a identidade Olho da Avix pelo Mundo (XD Plans).
- Arquivos novos: `public/avix-intro.css`, `public/avix-intro.js`, `public/avix-logo.svg`; `index.html` apenas ganhou os links da introdução e a nova identidade na tela inicial. Nenhuma chave/API foi alterada.
- Créditos e licença do projeto original (God's Eye View, Bilawal Sidhu/Halfpixel, MIT) preservados; README, READMEbase e LICENSE intactos.

## 2027-01-01 — Correção da introdução: Avix inteira

- A primeira introdução usava um desenho simplificado de um olho só; o David corrigiu: tem de aparecer a Avix inteira, a personagem já aprovada (cabelo vermelho longo, uniforme vermelho XD).
- Novo asset `public/avix-personagem.svg` com a imagem real da personagem embutida e leve (720×720), sem dependência externa.
- Animação refeita: a Avix aparece inteira, a câmera amplia suavemente até o olho dela, a Terra surge na pupila e cresce, o logotipo entra e o painel abre (~4,2s; clique ou "Pular" encerra; `prefers-reduced-motion` respeitado).
- Arquivos alterados: `index.html`, `public/avix-intro.css`, `public/avix-intro.js`, `public/avix-personagem.svg` (novo) e este registro. Nenhuma chave/API alterada; créditos e licença originais preservados.

## 2027-01-01 — Da pupila da Avix ao Cesium

- A abertura usa o PNG original de 1080 × 1080 enviado pelo David, com o enquadramento completo do retrato e escala uniforme. O zoom acompanha a pupila à direita da imagem.
- A Terra da pupila usa a textura Natural Earth II distribuída com o Cesium, projetada sobre uma esfera com a vista inicial do Brasil. A câmera do aplicativo continua livre para abrir outras regiões e links compartilhados.
- A animação dura 3,35 s e a transição para o painel dura 0,55 s. O Cesium carrega em paralelo. Se demorar, a Terra permanece estática com o status até o aplicativo liberar a tela. Clique ou “Pular” remove a animação. A preferência por movimento reduzido dispensa o zoom e a transição.
- Validação no Chrome em localhost:4174 com recarga, abertura completa, clique, botão, movimento reduzido e tela de celular. Testes de HTML, idioma, abertura e inicialização do painel executados com o carregador Vue do projeto.
- Sem novas dependências ou alterações nas camadas, chaves, APIs, README, READMEbase, licença ou créditos.

## 2027-01-01 — Boas-vindas com a Avix

- O pop-up usa a arte enviada pelo David em `public/avix-boas-vindas.webp`. A Avix apresenta o mapa em português do Brasil, com o slogan “Enxergando o melhor do mundo para você.” e exemplos de uso de dados públicos.
- Os cartões acionam individualmente os controles existentes de voos, radar de chuva, trânsito e notícias. A disponibilidade depende das fontes e da região. “Entrar com a Avix” abre o mapa sem ativar camadas adicionais.
- A janela mantém a preferência “Não mostrar novamente”, a navegação por teclado e os cliques no globo fora do painel. A entrada respeita a preferência por movimento reduzido. Para rever, abra `/?welcome=1` sem um link de mapa compartilhado.
- Na intro, um realce azul acompanha as duas íris durante o zoom. O arquivo original do retrato permanece intacto.
- Testes de abertura, HTML, idioma, painel, atalhos e preferência de exibição. Conferência visual no Chrome em desktop e celular. Nenhuma nova dependência ou mudança em chaves, fornecedores de dados, licença ou créditos.

## 2027-01-01 — Avix-Red, novo logo e busca nos cartões

- Avix-Red é o padrão para quem ainda não escolheu uma paleta. Os seletores e destaques do mapa ficam vermelhos. Clássico, Slate, Graphite, Ember e Orchid continuam disponíveis. A escolha fica salva, inclusive Clássico. Trocar a paleta não muda fontes, cantos ou layout.
- O novo logo 3D em `public/avix-logo-3d.webp` combina o olho azul com a Terra no “O” de “Mundo”. O mesmo arquivo transparente aparece nas boas-vindas e no botão de retorno à vista inicial.
- A janela volta a cada recarga, inclusive quando o endereço restaura uma vista. Apenas “Não mostrar novamente” grava a preferência de ocultar. Permanecem os modos especiais de incorporação, `?welcome=0` e `?welcome=1`. Este último permite desmarcar a preferência.
- Clima, trânsito e notícias perguntam o lugar antes de ativar a camada e mover a câmera. Voos pede origem e destino, visita as duas cidades e mostra os aviões da região, sem filtrar por rota. Com movimento reduzido, a câmera vai direto ao destino.
- A busca usa o catálogo de cidades Natural Earth do projeto para nomes únicos e os provedores já configurados para outros lugares. O carregamento das camadas acontece em paralelo com a navegação.
- Conferência no Chrome em desktop e celular, testes de tema, navegação, abertura, preferências e formulários. Nenhuma chave, serviço, licença ou crédito foi alterado.

## 2027-01-01 — Demo e Avix Completa

- A aplicação principal abre na Demo a cada visita. O botão “Avix Completa” mostra o painel completo. “Demo” volta à vista simples sem recarregar o globo ou mover a câmera. Visualizações incorporadas continuam com a interface original.
- A Demo solicita voos ao vivo, radar de chuva, trânsito e notícias pelos serviços configurados. Os indicadores mostram quais camadas estão ligadas. A disponibilidade dos dados depende da fonte e do enquadramento. Aproxime a câmera de uma cidade para ver o trânsito. A aba Local pode trazer notícias nacionais.
- A busca e o contexto continuam disponíveis. Sol, Lua e iluminação de dia e noite têm controles próprios. O céu da Demo começa com os três ligados, sem gravar esse padrão nas preferências do painel completo.
- Ao retornar à Demo, o relógio volta ao vivo, a linha do tempo é desmontada e as novas ativações automáticas de outras camadas ficam pausadas. As escolhas manuais das quatro camadas são mantidas durante a sessão.
- Testes no Chrome com telas de computador e celular, incluindo a navegação até Curitiba e a troca de modo. Testes automatizados cobrem o início da Demo, a troca de modo, o céu e o encerramento durante a inicialização.
