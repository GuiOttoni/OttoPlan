---
name: ottoplan
description: Planeja um sistema inteiro, uma feature em sistema existente, uma migração ou uma auditoria, e entrega um HTML interativo (para o humano ler e responder decisões) mais um JSON estruturado (para IAs executarem). Use sempre que o usuário pedir plano de desenvolvimento, desenho técnico, arquitetura, DER, diagramas, roadmap, "planejar antes de codar", "montar o plano do projeto X", "spec", "TOGAF", "ADR", ou quiser organizar a construção de qualquer sistema ou feature, mesmo que não cite OttoPlan.
---

# OttoPlan: orquestrador

O plano é o produto. Ele existe em duas formas do mesmo conteúdo: `plano.html` para a pessoa ler, filtrar, responder decisões e acompanhar o roadmap, e `ottoplan.json` para uma IA ler e implementar sem reabrir a conversa. O JSON é a fonte; o HTML é gerado dele. Por isso o trabalho todo é preencher o JSON bem, e deixar o script validar e renderizar.

## Por que existe

Planejar com IA falha de três jeitos: decisões ficam implícitas e voltam como retrabalho, regras de negócio inventadas parecem fatos, e o plano vira texto que a IA seguinte não consegue executar. O OttoPlan ataca os três: toda decisão tem opções, recomendação e dono; toda regra diz de onde vem; toda tarefa diz como saber que terminou.

## Antes de tudo: duas perguntas curtas

Faça-as juntas, numa única mensagem, com a sua recomendação já marcada. Se o usuário já respondeu no pedido, não pergunte.

1. **Verbosidade** (grave em `meta.verbosidade`):
   - `objetiva` (padrão recomendado a quem parece experiente): vai direto ao ponto, sem explicar o que o desenvolvedor já sabe; uma linha de porquê por item, poucas opções, glossário só do que é do domínio. Gasta menos tokens.
   - `detalhada`: explica conceitos, compara todas as opções com trade-offs, traz exemplos e como verificar. Gasta mais tokens.
   Todas as skills `ottoplan-*` leem `meta.verbosidade` e ajustam o nível de texto; isso muda a prosa, nunca os campos obrigatórios nem a validação.
2. **Escopo do plano** (`meta.tipo` + `meta.escopo`): o que está sendo planejado?

| Escopo | `meta.tipo` | O que entra | Passos |
|---|---|---|---|
| **MVP** | `sistema` | Só o caminho mínimo que prova o valor; `naoObjetivos` explícitos; 1 a 3 fases; auditoria enxuta | 1, 2, 3, 6, 7, 9, 10 |
| **Sistema inteiro** | `sistema` | Tudo | 1 a 10 |
| **Feature** | `feature` | Só o delta, com a skill `ottoplan-feature` | 0, 1, 2 (parcial), 6, 7, 9, 10 |
| **Migração** | `migracao` | Como feature, com coexistência e rollback | 0, 1, 2, 6, 7, 9, 10 |
| **Auditoria** | `auditoria` | Revisar plano ou sistema | só `ottoplan-audit` e `ottoplan-security` |

O insumo pode ser só um prompt ("quero um portal de...") ou um contexto rico (documentos, código, tickets). Prompt curto: a descoberta preenche o resto com recomendações para o usuário corrigir. Contexto rico: extraia primeiro, pergunte só o que faltar, e marque o que você deduziu como `assumida`.

## Fluxo

0. **Contexto existente.** Se o sistema já existe, use o plugin **Discovery** quando estiver instalado (veja `ottoplan-research`, Passo 0); senão `ottoplan-feature` lê o código.
1. **Descobrir** (`ottoplan-discovery`): problema, atores, stack, restrições, fluxos, regras. Pergunte pouco por vez e sempre com a sua recomendação, para a pessoa corrigir em vez de redigir do zero.
2. **Pesquisar** (`ottoplan-research`): estado da arte, alternativas e benchmarks com fonte e confiança. Em `objetiva`, só o que muda uma decisão.
3. **Organizar o projeto** (`ottoplan-structure`): monorepo, multirepo, modular ou híbrido; estrutura de pastas.
4. **Engenharia** (`ottoplan-engineering`): estilo e padrão arquitetural, design patterns, princípios. Se o desenvolvedor não opinou, mostre as opções e deixe a decisão com ele.
5. **Decidir** (`ottoplan-decisions`): cada escolha estrutural vira uma decisão com 2 ou mais opções, prós e contras, e uma recomendação.
6. **Modelar o domínio e os dados** (`ottoplan-domain`): contextos delimitados, agregados, DER, máquinas de estado.
7. **Desenhar** (`ottoplan-diagrams`) e **arquitetar** (`ottoplan-architecture`): diagramas Mermaid, TOGAF enxuto, garantias, observabilidade, infra.
8. **Segurança** (`ottoplan-security`): OWASP Top 10 mapeado, ASVS, ameaças, pontos críticos.
9. **Planejar a execução** (`ottoplan-roadmap`): fases com critério de saída e tarefas autocontidas; os controles de segurança viram tarefas.
10. **Auditar** (`ottoplan-audit`) e **entregar**: valide e renderize (abaixo), abra o HTML, mostre o que está em aberto.
11. **Ligar às outras ferramentas** (`ottoplan-integrations`): `agent` gera `ottoplan.agente.json` para quem vai implementar; `export` gera tasks (Spec Kit/OpenSpec), ADRs e `workspace.dsl` (Structurizr/erode). Ferramentas externas instaladas entram como complemento, nunca como obrigação.

Não é preciso rodar tudo em ordem nem de uma vez; os passos 2 a 5 se alimentam e podem voltar atrás. Salve o JSON a cada etapa: o plano cresce, e o usuário pode interromper e voltar.

## Pasta de trabalho

Crie `<projeto>/plano/` (ou `docs/plano/` se já houver `docs/`). Rode os comandos abaixo (o caminho do script é resolvido para cada agente na instalação):

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs init <projeto>/plano     # cria ottoplan.json a partir do esqueleto
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs validate <projeto>/plano/ottoplan.json
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs render <projeto>/plano/ottoplan.json      # gera plano.html ao lado
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs stats <projeto>/plano/ottoplan.json
```

`validate` falha com exit 1 em erro (id duplicado, referência cruzada quebrada, ciclo de dependência, `;` em mensagem de sequência, regra "fato" sem fonte) e só avisa o que está incompleto. Corrija erros sempre; avisos são a lista do que ainda falta perguntar.

As duas leituras: o **HTML** é para a pessoa (abas agrupadas, decisões respondíveis); o **JSON** e o `ottoplan.agente.json` são para agentes (campos estáveis, sem prosa desnecessária). Escreva o JSON pensando no agente que o lê sem contexto.

O HTML não tem servidor: abra o arquivo direto. Os diagramas carregam o Mermaid por CDN, então precisam de internet; sem ela o HTML mostra o código-fonte do diagrama.

## Regras que valem em todas as skills

- **GDD só para jogos.** Crie `gdd` apenas quando o desenvolvimento for um jogo (o usuário disse, ou o stack é Unity, Godot, Unreal e similares). Em qualquer outro projeto não pergunte, não crie e não mencione: sem `gdd` não existe a aba e o validador não cobra nada.
- **Nada de fato inventado.** Regra de negócio, número, prazo e norma entram com `origem`: `fato` (com `fonte`), `inferencia`, `assumida` ou `nao-confirmada`. O que você deduziu sozinho é `assumida`. A pessoa precisa saber o que revisar com quem opera o negócio.
- **Estilo objetivo, conciso e direto.** Frases curtas e sem prolixidade; o plano atende tanto desenvolvedores (o quê, onde, como testar) quanto arquitetos (por quê, trade-offs, garantias). Use `glossario`, `impacto`, `nota` e `togaf` para detalhes técnicos que aparecem em tooltips no HTML.
- **Recomende, não pergunte no vazio.** Toda pergunta aberta leva a sua recomendação e o impacto de errar.
- **A resposta do usuário vence.** Decisão respondida vira `status: "decidida"`, `fonte: "usuario"`. Nunca reverta em silêncio.
- **Tarefa autocontida.** Uma IA que só lê a tarefa (mais o contexto dela) deve saber o que fazer, onde, e quando parar.
- **Marque o que ainda não sabe** com `[A_CONFIRMAR]` no texto; o validador conta esses marcadores.
- **Fechar o laço.** Ao terminar uma tarefa, grave `status: "concluida"` e `evidencia` (teste, commit, captura). O plano continua vivo durante a obra.
- **Registro.** Se o ambiente do usuário tem uma base de documentação, registre o plano nela depois que ele aprovar, não antes.

## Referências (leia só quando precisar)

- `references/formato.md`: todos os campos do JSON, com exemplos. Leia antes de preencher dados, domínio ou diagramas.
- `references/skills-externas.md`: skills oficiais e populares (TOGAF, arquitetura, design patterns, OWASP) que as skills `ottoplan-*` consultam quando instaladas. Nunca instale sem o usuário pedir.
- `references/aprendizados.md`: o que os planos reais (Plano A, Plano B, Plano C) ensinaram e o que ferramentas como spec-kit, OpenSpec, Kiro e BMAD fazem. Leia ao projetar uma etapa nova ou ao decidir o nível de detalhe.
- `${CLAUDE_PLUGIN_ROOT}/examples/exemplo-minimo.json`: plano pequeno mas completo, que passa no validador.
