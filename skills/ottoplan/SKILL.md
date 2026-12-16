---
name: ottoplan
description: Planeja um sistema inteiro, uma feature em sistema existente, uma migração ou uma auditoria, e entrega um HTML interativo (para o humano ler e responder decisões) mais um JSON estruturado (para IAs executarem). Use sempre que o usuário pedir plano de desenvolvimento, desenho técnico, arquitetura, DER, diagramas, roadmap, "planejar antes de codar", "montar o plano do projeto X", "spec", "TOGAF", "ADR", ou quiser organizar a construção de qualquer sistema ou feature, mesmo que não cite OttoPlan.
---

# OttoPlan: orquestrador

O plano é o produto. Ele existe em duas formas do mesmo conteúdo: `plano.html` para a pessoa ler, filtrar, responder decisões e acompanhar o roadmap, e `ottoplan.json` para uma IA ler e implementar sem reabrir a conversa. O JSON é a fonte; o HTML é gerado dele. Por isso o trabalho todo é preencher o JSON bem, e deixar o script validar e renderizar.

## Por que existe

Planejar com IA falha de três jeitos: decisões ficam implícitas e voltam como retrabalho, regras de negócio inventadas parecem fatos, e o plano vira texto que a IA seguinte não consegue executar. O OttoPlan ataca os três: toda decisão tem opções, recomendação e dono; toda regra diz de onde vem; toda tarefa diz como saber que terminou.

## Escolha o tipo e o caminho

| Pedido | `meta.tipo` | Passos |
|---|---|---|
| Sistema novo | `sistema` | 1 → 8 completo |
| Feature em sistema que já existe | `feature` | use a skill `ottoplan-feature` (lê o código antes, marca `delta`) |
| Migração / troca de tecnologia | `migracao` | como `feature`, com a seção de coexistência e rollback |
| Revisar um plano ou sistema | `auditoria` | só a skill `ottoplan-audit` |

## Fluxo

1. **Descobrir** (`ottoplan-discovery`): problema, atores, stack, restrições, fluxos, regras. Pergunte pouco por vez e sempre com a sua recomendação, para a pessoa corrigir em vez de redigir do zero.
2. **Decidir** (`ottoplan-decisions`): cada escolha estrutural vira uma decisão com 2 ou mais opções, prós e contras, e uma recomendação.
3. **Modelar o domínio e os dados** (`ottoplan-domain`): contextos delimitados, agregados, DER, máquinas de estado.
4. **Desenhar** (`ottoplan-diagrams`): macro, contexto, container, sequência, micro, estados, implantação, em Mermaid.
5. **Arquitetar** (`ottoplan-architecture`): TOGAF enxuto, opções, garantias (idempotência, consistência, segurança, observabilidade).
6. **Planejar a execução** (`ottoplan-roadmap`): fases com critério de saída e tarefas autocontidas.
7. **Auditar** (`ottoplan-audit`): procure gaps antes que a pessoa os encontre em produção.
8. **Entregar**: valide e renderize (abaixo), abra o HTML, mostre o que está em aberto.

Não é preciso rodar tudo em ordem nem de uma vez. Salve o JSON a cada etapa: o plano cresce, e o usuário pode interromper e voltar.

## Pasta de trabalho

Crie `<projeto>/plano/` (ou `docs/plano/` se já houver `docs/`). Rode os comandos abaixo (o caminho do script é resolvido para cada agente na instalação):

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs init <projeto>/plano     # cria ottoplan.json a partir do esqueleto
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs validate <projeto>/plano/ottoplan.json
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs render <projeto>/plano/ottoplan.json      # gera plano.html ao lado
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs stats <projeto>/plano/ottoplan.json
```

`validate` falha com exit 1 em erro (id duplicado, referência cruzada quebrada, ciclo de dependência, `;` em mensagem de sequência, regra "fato" sem fonte) e só avisa o que está incompleto. Corrija erros sempre; avisos são a lista do que ainda falta perguntar.

O HTML não tem servidor: abra o arquivo direto. Os diagramas carregam o Mermaid por CDN, então precisam de internet; sem ela o HTML mostra o código-fonte do diagrama.

## Regras que valem em todas as skills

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
- `references/aprendizados.md`: o que os planos reais (Plano A, Plano B, Plano C) ensinaram e o que ferramentas como spec-kit, OpenSpec, Kiro e BMAD fazem. Leia ao projetar uma etapa nova ou ao decidir o nível de detalhe.
- `${CLAUDE_PLUGIN_ROOT}/examples/exemplo-minimo.json`: plano pequeno mas completo, que passa no validador.
