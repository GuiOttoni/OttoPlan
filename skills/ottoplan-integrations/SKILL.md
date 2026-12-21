---
name: ottoplan-integrations
description: Liga o OttoPlan às ferramentas parecidas: exporta o plano para Spec Kit/OpenSpec (tasks), Structurizr (workspace.dsl), ADR (MADR, compatível com adr-tools, log4brains e adr-kit), gera a visão compacta para agentes, e usa o que estiver instalado (Discovery, Structurizr MCP, erode, adr-kit, skills de OWASP) como complemento. Use quando pedirem "exportar o plano", "gerar tasks.md", "ADRs", "workspace.dsl", "Structurizr", "OpenSpec", "Spec Kit", "erode", "drift entre plano e código", "visão para o agente", ou ao entregar o plano a quem vai implementar.
---

# Integrações e complementos

O plano tem duas saídas próprias: `plano.html` (para a pessoa) e `ottoplan.json` (fonte). Esta skill acrescenta uma terceira, **`ottoplan.agente.json`**, e as pontes para ferramentas que já existem. Nada aqui é obrigatório: sem as ferramentas externas, os comandos abaixo continuam funcionando porque só geram arquivos.

## Para o agente que vai implementar

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs agent <plano.json>            # grava ottoplan.agente.json ao lado
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs task <plano.json> F1.2 concluida --evidencia "commit abc123, teste X"
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs apply <plano.json> respostas.json   # respostas exportadas do HTML
```

`agent` entrega só o que decide e o que fazer agora: princípios, decisões já tomadas (uma linha cada), decisões abertas (não decidir sozinho), pontos críticos de segurança e `proximas`, as tarefas **prontas** (dependências concluídas) com as regras e os exemplos de aceite já resolvidos dentro da tarefa. O agente lê esse arquivo, não o plano inteiro. Ao terminar, grava com `task`; reexecute `agent` para a próxima rodada. Preencha `regras[]` nas tarefas para a rastreabilidade funcionar.

## Exportar

| Comando | Gera | Ferramenta |
|---|---|---|
| `export <plano> tasks` | `tasks.md`: checklist por fase, `[P]` nas paralelas, dependências e critério de pronto | Spec Kit (estilo) |
| `export <plano> openspec` | `openspec/changes/<id>/proposal.md`, `tasks.md`, `specs/<id>/spec.md` (ADDED/MODIFIED/REMOVED a partir de `regras[].delta`, cenários a partir de `aceite`) | OpenSpec |
| `export <plano> adr` | `docs/adr/NNNN-titulo.md` em MADR (aceitas e propostas) | adr-tools, log4brains, adr-kit |
| `export <plano> structurizr` | `workspace.dsl`: atores, sistema, um container por contexto, relações de `depende` | Structurizr, LikeC4 (importa DSL), erode |

Use `--out <pasta>` para escolher o destino. Os formatos seguem a documentação das ferramentas como as conheço; ao usar uma pela primeira vez, rode o validador dela (`structurizr validate`, `openspec validate`) e corrija as divergências no exportador, não à mão.

## Complementos (use se estiverem instalados; nunca instale sem pedido)

Veja os nomes na lista de skills e plugins do agente.

| Ferramenta | Como o OttoPlan a usa | Quando |
|---|---|---|
| **Discovery** | Mapeia o sistema existente antes do plano (`ottoplan-research`, Passo 0) | `feature`/`migracao` |
| **Structurizr** (MCP de validação do DSL, se houver) | Valide o `workspace.dsl` exportado; ele é a fonte do diagrama C4 oficial | sistema com C4 formal |
| **erode** | Depois da obra, aponta no código dependências que o modelo (`workspace.dsl`) não declara: é a verificação "plano contra código". Registre o resultado em `auditoria` | fase de verificação |
| **adr-kit** (MCP) | Importe `docs/adr/` exportado; antes de cada tarefa, consulte o contexto de planejamento dele para não contradizer ADR antigo | projeto com ADRs |
| **Spec Kit / OpenSpec** | O plano alimenta `tasks.md` e `proposal.md`; o agente executa por lá e devolve com `task` | time que já usa |
| **OWASP secure-agent-playbook, owasp-security** | Revisão do código contra o `seguranca.owasp` do plano | `ottoplan-security` |
| **Skills de TOGAF, patterns, DDD** | Ver `ottoplan/references/skills-externas.md` | arquitetura e engenharia |

Regra de convivência: **o `ottoplan.json` continua sendo a fonte**. Exportações são derivadas e descartáveis; se alguém editar `tasks.md` à mão, traga a mudança de volta com `task` ou edite o JSON, e reexporte.

## Fechar o laço (depois da obra)

1. `task` registra cada tarefa concluída com evidência.
2. Rode erode (ou a revisão manual) contra `workspace.dsl`; cada deriva vira item `SHOULD` ou `MUST` em `auditoria`.
3. Decisão que mudou na obra: edite `decisoes` com `status: "revisar"` e reexporte os ADRs. Nunca altere um ADR aceito em silêncio.
