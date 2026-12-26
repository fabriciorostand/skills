---
name: archmaker
description: Monta diagramas Mermaid para o README de qualquer projeto, mostrando a arquitetura ou o fluxo num desenho enxuto que cabe na página do GitHub. Confere cada seta no código e olha o desenho renderizado antes de entregar. Use sempre que o usuário pedir diagrama, desenho ou esquema de arquitetura, do fluxo do sistema ou de como serviços, agentes e integrações se ligam, quando pedir a seção de arquitetura de um README, mesmo sem citar Mermaid, e também para simplificar ou corrigir um diagrama que ficou confuso.
---

# Archmaker

O diagrama vai para o README. Quem lê acabou de chegar ao projeto, não conhece o código e quer saber, em dez segundos, quais são as partes e como elas se ligam.

Por isso, o desenho mostra o caminho principal, com nomes que se entendem sem abrir o código. Na dúvida entre completo e claro, prefira claro.

O **estilo do desenho é fixo**: todo diagrama feito com esta skill deve parecer da mesma família, qualquer que seja o projeto. O padrão está na etapa 3. Já **o conteúdo varia**: quais partes mostrar, quanto detalhar e que nomes usar dependem do projeto e do que o usuário pediu, então as orientações sobre isso são recomendações, e ele pode ajustar depois de ver a primeira versão.

## 1. Levante o fluxo no código

Leia o código antes de desenhar, porque o README atual e os nomes de pastas costumam estar desatualizados. Comece pela entrada (rota, comando, evento, tela) e siga as chamadas até onde o dado é guardado ou sai do sistema.

Anote cada ligação que pretende desenhar, uma por linha, com o lugar que a comprova. A lista é sua, para conferência, e não vai para o README:

```
API -> Fila: publica o pedido (OrderController.java:42)
```

Seta sem comprovação não entra no desenho. Preste atenção em três pontos, que são os que mais geram diagrama errado:

- **Quem chama quem:** a seta sai de quem inicia a chamada, mesmo que o dado volte no sentido contrário.
- **Desvios:** anote os caminhos que só acontecem em certa condição e os atalhos que pulam uma etapa.
- **Intermediários:** não ligue A direto a C se quem chama C é o B.

Se ainda não há código, use o que o usuário descreveu e pergunte apenas o que mudaria o desenho.

## 2. Escolha o que entra

Comece por um diagrama só, a visão geral. Faça um segundo, com o zoom de uma parte, apenas se ela tiver um fluxo próprio que o leitor do README precise entender, ou se o usuário pedir.

- Prefira poucas caixas e poucas colunas, porque a largura do README é fixa e o texto encolhe conforme o desenho alarga. Se ficar cheio, agrupe as partes parecidas ou divida em dois diagramas.
- Ao agrupar, use o assunto como nome e, se ajudar, informe a quantidade, como `Pagamentos<br/>4 rotas`.
- Mantenha as caixas num nível de detalhe parecido. Um serviço inteiro ao lado de uma função confunde.
- Avalie se cada detalhe ajuda a entender o caminho principal. O que não ajuda costuma caber melhor no texto, ou em lugar nenhum.

## 3. Desenhe

Este é o modelo de referência. Siga o visual dele sempre; as caixas, o quadro e os rótulos são deste exemplo e mudam conforme o projeto.

```mermaid
%%{init: {"flowchart": {"rankSpacing": 30}}}%%
flowchart LR
  subgraph L[Loja]
    API[API] --> P[Pagamentos<br/>4 rotas]
    API --> E[Estoque<br/>3 rotas]
    API --> N[Entregas<br/>2 rotas]
  end
  P --> O[Operadora]
  P --> DB[(PostgreSQL)]
  E --> DB
  N --> DB
  C[Cliente] --> A[Login]
  A -->|válido| API
  A -->|inválido| R[Acesso negado]
```

**Estilo, igual em todo diagrama**

- Comece com a linha `%%{init: ...}%%` do modelo, que aproxima as colunas e deixa o texto maior na página, e use `flowchart LR`.
- Tudo anda da esquerda para a direita: quem inicia, o centro do sistema, as partes empilhadas numa coluna e, por fim, bancos e serviços externos.
- Retângulo `[Nome]` para as partes e cilindro `[(Nome)]` para o que guarda dados. Nenhuma outra forma.
- Setas simples `-->`, sempre para a frente: sem volta, mão dupla, tracejado ou traço grosso.
- Tema padrão, sem `style`, `classDef`, cores próprias, ícones ou emoji. Ele se adapta sozinho ao modo claro e ao escuro do GitHub.
- Texto da caixa curto, em uma linha, ou em duas quando há quantidade: o nome em cima e o número embaixo, separados por `<br/>`.
- Rótulo de seta, quando houver, com uma ou poucas palavras em minúsculas.
- Quadro, quando houver, feito com `subgraph` simples e nome curto, sem outro quadro dentro.
- Escreva as linhas na ordem do modelo: primeiro o centro e suas partes, depois as saídas para bancos e serviços externos e, por último, a entrada. O Mermaid posiciona as caixas por essa ordem, e é ela que deixa o desenho alinhado. Só mude se as setas se cruzarem.

**Conteúdo, conforme o projeto**

- Escreva no idioma do README; se ele não existir, no do usuário.
- Na visão geral, prefira dar nome pelo papel da parte, e não pela função ou classe do código. No zoom, os nomes do código cabem bem quando são o próprio assunto.
- Seta óbvia pode ficar sem texto. Um rótulo ajuda quando explica algo que as caixas não dizem, como uma condição ou a ordem das etapas.
- Um quadro pode ajudar a mostrar o que faz parte de um mesmo conjunto.

## 4. Olhe o desenho

Sintaxe válida não garante desenho bom, e é por isso que esta etapa não é opcional. Salve o texto num arquivo `.mmd` ou `.md`, em pasta temporária, e renderize (`<pasta-da-skill>` é a pasta onde está este arquivo):

```
node <pasta-da-skill>/scripts/render.mjs <arquivo> [pasta-de-saida]
```

O script gera um PNG por diagrama, usando o Chrome ou o Edge já instalado. Num `.md`, desenha cada bloco `mermaid`. Ele também avisa quando o texto ficaria pequeno demais num README. Abra **cada PNG** e procure:

- diferença de estilo em relação ao modelo da etapa 3;
- setas que se cruzam ou passam por trás de caixas;
- texto quebrado no meio de um nome, cortado ou pequeno demais;
- caixa solta ou espaço vazio grande;
- excesso: algo que poderia sair sem fazer falta.

Para corrigir, tente nesta ordem: encurtar textos, mudar a ordem das linhas, agrupar caixas e, por último, dividir o diagrama. Renderize de novo depois de cada mudança.

O GitHub pode usar outra versão do Mermaid, com setas e cores diferentes. Isso é normal e não pede ajuste.

Com o desenho bonito, releia seta por seta e compare com a lista da etapa 1. Simplificar costuma entortar o fluxo sem que se perceba.

Se não der para renderizar (sem navegador ou sem internet na primeira vez), entregue mesmo assim, mas avise com clareza que o desenho não foi visto.

## 5. Entregue

**No README** entram o diagrama num bloco `mermaid`, dentro de uma seção de arquitetura, e poucas frases sobre o que ele não mostra sozinho. Se os nomes agrupados forem úteis para quem usa o projeto, como as rotas de uma API, acrescente uma tabela curta.

**Na resposta ao usuário** entra o que é só da conversa: o que ficou de fora de propósito, principalmente desvios e atalhos, para ele poder pedir de volta.

Só grave no README se o usuário pediu para criar ou alterar o arquivo; senão, mostre o bloco pronto e ofereça. Num README existente, troque o diagrama antigo no lugar em que está ou siga a ordem das seções que já existem, sem mexer no resto.

O GitHub já põe botões de mover, zoom e tela cheia em todo diagrama Mermaid, então não é preciso fazer nada para isso. Abrir uma parte com um clique não funciona no README; se o usuário quiser, explique que exigiria uma página à parte.
