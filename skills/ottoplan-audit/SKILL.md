---
name: ottoplan-audit
description: Audita um plano (ou um sistema) em busca de gaps antes da implementação: regra sem fonte, decisão sem recomendação, garantia sem teste, risco sem mitigação, rollback incompleto, volume e concorrência subestimados, segurança, capacidade, e o que vai ser necessário (ferramentas, acessos, dados). Use quando o usuário pedir "audite o plano", "o que falta", "quais os gaps", "revise a arquitetura", "o que pode dar errado", ou antes de aprovar um plano para começar a obra.
---

# Auditoria

A auditoria é a etapa que mais renderia retorno nos planos reais: no Plano A, 34 achados apareceram *depois* do plano estar "pronto" e vários eram bloqueantes. Faça-a como um revisor cético que quer a obra dar certo, não como uma lista de formalidades.

## Passo 1: o validador faz o mecânico

`node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs validate <plano.json>`. Erros são defeitos do plano; avisos são lacunas. Não repita à mão o que ele já confere (referências, ciclos, ids).

## Passo 2: leitura crítica por área

Percorra, com uma pergunta cada, e anote só achados reais:

| Área | Perguntas |
|---|---|
| Regras de negócio | Toda regra tem origem? As `assumida`/`nao-confirmada` têm quem as revise? Há regra que contradiz outra? Os exemplos de `aceite` cobrem o limite (valor mínimo, fim de semana, feriado)? |
| Decisões | Alguma `aberta` bloqueia tarefas? Alguma decidida contradiz o resto? |
| Dados | Toda tabela tem dono e PK? Há UNIQUE para a idempotência? Dinheiro em `numeric`? Retenção e volume das tabelas de evento? A chave de partição compatível com as constraints? Migração destrutiva sem expand/contract? |
| Concorrência | Dois usuários/processos disputam o mesmo recurso (saldo, posição, número sequencial)? Qual lock ou constraint? |
| Integração | O parceiro tem sandbox? Timeout, retry, DLQ, o que acontece se nunca responde? Webhook assinado? |
| Idempotência | Cada salto tem chave, constraint e resultado do replay? Há teste de replay concorrente? |
| Segurança | Autorização por papel e por organização no servidor (não só na tela)? Segredos fora do repo e do chat? O que o protótipo deixa sem proteção, dito explicitamente? Cookie `Secure` é impossível em HTTP: o plano diz? |
| Segurança OWASP | `seguranca.owasp` cobre as 10 categorias? Todo risco aplicável tem controle **e** verificação? Os `criticos` viraram tarefa com teste? Com a skill de OWASP instalada, rode-a sobre o código existente e anexe o que achar. |
| Engenharia e organização | Há pattern sem problema nomeado (over-engineering)? A estrutura de pastas reflete os contextos? Escolha em aberto em `organizacao`/`engenharia` bloqueia tarefa? |
| Observabilidade | Existe um id que atravessa tudo? Dá para ir do sintoma ao caminho em 1 consulta? |
| Operação | Deploy simultâneo se atropela (`concurrency`)? Rollback cobre o banco? Backup antes de mexer no que existe? Capacidade da máquina (soma dos limites x RAM)? |
| Execução | As tarefas têm `criterioDePronto`? O primeiro fim-a-fim vem cedo? Falta tarefa de seed, teste, doc? |
| Dependências do mundo | Que ferramentas, acessos, contas, dados de exemplo e pessoas de operações a obra vai precisar? (lista "o que vamos precisar") |
| Escopo | O que está no plano que ninguém pediu? O que foi pedido e não está? |

## Passo 3: registrar

Em `auditoria.itens[{ id, area, achado, severidade, acao, status }]`:
- **MUST**: bloqueia a implementação (risco de perda de dado, segurança, contradição, ambiguidade que muda a modelagem).
- **SHOULD**: deve entrar no roadmap (vire tarefa e cite o id da tarefa em `acao`).
- **NICE**: melhoria; pode esperar.

Escreva o `achado` como fato verificável ("`rollout undo` não desfaz a migração V032") e a `acao` como o que fazer. Ordene por severidade. Para cada SHOULD/MUST, crie ou ajuste a tarefa no roadmap, senão o achado morre no papel. Grave `executadaEm`.

## Passo 4: entregar

Apresente: quantos MUST/SHOULD/NICE, os 3 mais importantes em linguagem simples, e o que o usuário precisa decidir. Mantenha o status `aberto` até haver mudança no plano ou aceite explícito (`aceito`).

## Auditar um sistema existente

Para `meta.tipo: "auditoria"`, leia o código e a infra antes (estrutura, dependências, testes, migrações, CI), gere os mesmos itens e acrescente: código arriscado sem teste, caminhos lentos, o que apagar ou juntar. Seja específico (arquivo e linha), nunca genérico.
