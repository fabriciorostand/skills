# archmaker

Skill que monta o diagrama de arquitetura do README do seu projeto. Ela lê o código, desenha em Mermaid e olha o resultado antes de entregar.

## Exemplo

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

O GitHub desenha o Mermaid direto no README, com botões de mover, zoom e tela cheia.

## Instalação

### No projeto

```bash
npx skills add fabriciorostand/skills --skill archmaker --agent claude-code
```

### Global

```bash
npx skills add fabriciorostand/skills --skill archmaker -g --agent claude-code
```

### Sem o instalador

O `npx skills` pede Node.js 22.20 ou mais novo. Se preferir não usá-lo, copie a pasta `archmaker` para `.claude/skills/` no projeto ou para `~/.claude/skills/` na instalação global.

## Requisitos

- Node.js 18 ou mais novo
- Google Chrome, Chromium ou Microsoft Edge
- Internet no primeiro uso, para baixar o Mermaid

Eles servem para a skill gerar a imagem e conferir o desenho. Sem eles, ela ainda entrega o diagrama, mas avisa que não viu o resultado.

## Uso

Numa conversa nova, peça um diagrama com suas palavras ou digite `/archmaker`:

- "Faça o diagrama de arquitetura para o README"
- "Desenhe como o worker processa um pedido"
- "Este diagrama ficou confuso, simplifique"

A skill só altera o README se você pedir. Caso contrário, mostra o diagrama na conversa.

## Como funciona

1. **Levanta o fluxo no código:** cada seta precisa de um trecho que a comprove.
2. **Escolhe o que entra:** fica o caminho principal, e partes parecidas são agrupadas.
3. **Desenha:** segue sempre o estilo do exemplo acima.
4. **Olha o desenho:** gera uma imagem, procura problemas como setas cruzadas e texto pequeno, e corrige.
5. **Entrega:** mostra o diagrama e conta o que deixou de fora, para você poder pedir de volta.

O estilo é fixo, mas o conteúdo não: se quiser mais ou menos detalhe, é só pedir.

## Gerar a imagem por conta própria

O script também funciona fora da skill, com arquivos `.mmd` ou `.md`. Na pasta `archmaker`, rode:

```bash
node scripts/render.mjs <arquivo> [pasta-de-saida]
```

Ele gera um PNG por diagrama e avisa quando o texto ficaria pequeno demais num README.

| Variável | Para que serve |
| --- | --- |
| `CHROME_PATH` | Caminho do navegador, se ele não for encontrado sozinho |
| `MERMAID_VERSION` | Versão do Mermaid usada no desenho |
