---
name: ottoplan-diagrams
description: Cria os diagramas do plano em Mermaid: macro (visão geral), contexto e containers (C4), componentes, sequência (caminho feliz e falhas), micro (um componente por dentro), estados, fluxo e implantação, de forma que renderizem sem erro e sejam úteis. Use quando o usuário pedir diagramas, UML, C4, sequência, "desenho técnico", "visão macro/micro", fluxo de dados, ou quando um Mermaid estiver quebrado.
---

# Diagramas

Cada diagrama responde a uma pergunta de um leitor específico. Um diagrama que tenta mostrar tudo não responde a nenhuma. Guarde-os em `diagramas[]` com `tipo`, `titulo`, `descricao` e o texto Mermaid em `mermaid`. No HTML eles ganham zoom, arraste e tela cheia sozinhos.

## Quais fazer (e a pergunta de cada um)

| Tipo | Pergunta | Mermaid |
|---|---|---|
| `contexto` (C4 nível 1) | Quem usa o sistema e com que sistemas externos ele fala? | `flowchart LR` ou `C4Context` |
| `macro` / `container` (C4 nível 2) | Quais são as partes executáveis (api, workers, banco, fila) e como se ligam? | `flowchart LR` |
| `componente` (C4 nível 3) | O que há dentro de um container? | `flowchart` |
| `sequencia` | Em que ordem as partes conversam, no caminho feliz **e** em cada falha importante? | `sequenceDiagram` |
| `micro` | Como um componente decide? (pipeline, strategy, saga) | `flowchart TD` / `classDiagram` |
| `estados` | Por quais estados passa a coisa? | `stateDiagram-v2` (gerado de `dados.estados`) |
| `implantacao` | Onde cada coisa roda (cluster, namespaces, pods, rede)? | `flowchart` com subgraphs |
| `fluxo` | Como o dado percorre filas e motores? | `flowchart LR` |

O mapa de contextos (DDD) e o DER saem de `dominio` e `dados`: não os redesenhe aqui. Faça o mínimo para o plano ser entendido: contexto, macro, 1 sequência por fluxo principal, 1 de falha/duplicidade, 1 de implantação.

## Sequência: o que mais importa

- Um diagrama por cenário: **caminho feliz**, **entrada inválida** (o que volta ao usuário), **duplicidade/replay** (idempotência), **evento atrasado ou fora de ordem**, **falha do parceiro** (timeout, 5xx). Os desvios são onde os bugs moram.
- Participantes nomeados como o código (`Reader`, `Processor`, `API`), não genéricos.
- Mostre a fronteira transacional (`Note over`), o que vai para a fila e o que vai para o banco, e a chave de idempotência em cada salto relevante.
- Use `alt/else`, `opt` e `loop` para desvios; `autonumber` ajuda a referenciar passos no texto.

## Mermaid que renderiza (armadilhas que já quebraram)

- **`;` dentro de mensagem de sequência** termina o comando. Troque por vírgula ou "e". O validador reprova.
- **`:` em nome de estado/mensagem** pode quebrar: no `stateDiagram`, o `:` separa o rótulo; evite nos nomes.
- **Parênteses, colchetes, aspas, `<`, `>`, `|`** em rótulo de nó: coloque o rótulo entre aspas (`A["texto (com parênteses)"]`) e troque aspas internas por apóstrofos.
- **Palavras reservadas** como id de nó: `end`, `graph`, `subgraph`, `class`, `style`. Use ids como `n_end`.
- **IDs com espaço ou acento**: use `snake_case` ASCII no id e o rótulo bonito entre colchetes.
- **Sem tabs**; indente com espaços. Uma instrução por linha.
- **`erDiagram`**: tipo da coluna sem espaço nem parênteses (`numeric`, não `numeric(18,2)`); comentário entre aspas.
- Nós demais ficam ilegíveis: acima de uns 25 nós, quebre em dois diagramas ou use `subgraph`.
- `flowchart` aceita `-.->` (assíncrono, tracejado), `==>` (destaque), `-->|rótulo|`. Use tracejado para mensagem em fila e cheio para chamada direta, e diga isso na legenda (`notas`).

## Conferir

Rode `node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs validate`. Ele não renderiza o Mermaid, só pega os erros mais comuns. A prova real é abrir o HTML (`render`) e passar pelas abas: um erro aparece como bloco vermelho com o texto de erro e o código-fonte. Corrija até não haver nenhum bloco vermelho.
