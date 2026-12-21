# Skills externas que o OttoPlan pode usar

Levantamento de 2026-12-21. **Nenhuma foi auditada por nós.** Uma skill é instrução que o agente obedece: leia o `SKILL.md` antes de instalar, desconfie de hooks e scripts. O OttoPlan funciona sem elas; se estiverem instaladas, as skills `ottoplan-*` indicadas abaixo as consultam como segunda opinião. Contagens de estrelas variam entre listagens e não são critério.

## Oficiais (mantidas por quem define o padrão)

| Fonte | O que traz | Usada por |
|---|---|---|
| `OWASP/secure-agent-playbook` (`/plugin marketplace add OWASP/secure-agent-playbook`, depois `code-security-skills`) | `code-review-security` (Top 10 + ASVS), `sca-audit`, `secrets-scan`, `mobile-code-review` (MASVS). A listagem cita Top 10 **2021**: confira a versão no `SKILL.md`. | `ottoplan-security`, `ottoplan-audit` |
| OWASP Agentic Skills Top 10 (owasp.org/www-project-agentic-skills-top-10) | Riscos das próprias skills de agente. Leitura antes de instalar qualquer item desta lista. | todas |
| OWASP Top 10, ASVS 5.0, Cheat Sheet Series (owasp.org, cheatsheetseries.owasp.org) | Fonte primária dos controles | `ottoplan-security` |
| AWS Well-Architected (6 pilares), Azure Architecture Center (estilos e cloud design patterns), The Open Group TOGAF | Catálogos de referência, não skills | `ottoplan-architecture`, `ottoplan-engineering` |

## Comunitárias mais usadas

| Tema | Skill | Nota |
|---|---|---|
| TOGAF | `melodic-software/claude-code-plugins`: `togaf-guidance`, `togaf-phase` | ADM Preliminar a H, uma fase por vez |
| TOGAF / EA | `omer-metin/skills-for-antigravity`: `enterprise-architecture` | exige arquivos de referência junto |
| TOGAF | `majiayu000/claude-skill-registry`: `togaf-architecture` | curta |
| Arquitetura limpa, SOLID | `lobbi-docs/claude`: `clean-architecture` | |
| Hexagonal, DDD | `secondsky/claude-skills`: `architecture-patterns` | |
| Padrões de arquitetura | `davila7/claude-code-templates`: `architecture-patterns` | backend |
| GoF + enterprise (CQRS, DDD) | `aradotso/design-skills`: `awesome-software-design-patterns` | 23 padrões GoF |
| Design patterns | `ratacat/claude-skills`: `design-patterns` | |
| Clean code, princípios | `neversight/skills_feed`: `clean-code-principles` | |
| ADR | `architecture-decision-records` (vários autores) | o OttoPlan já tem `decisoes` |
| OWASP | `agamm/claude-code-owasp`: `owasp-security` | Top 10:2025, ASVS 5.0, LLM e Agentic; cada listagem mostra um número de estrelas diferente |
| Segurança | `mgiovani/cc-arsenal`: `review-security` | |
| Já neste ambiente | `mattpocock-skills:domain-modeling`, `:codebase-design` | domínio e módulos profundos |
| Pesquisa | `mattpocock-skills:research`, `anthropic-skills:deep-research` | fase de pesquisa |

Repositório que usa hooks (executam código sozinhos): `yonatangross/skillforge-claude-plugin`. Não recomendado sem leitura.

## Como o plano as usa

1. Ao começar uma fase, veja quais skills da lista estão instaladas (nomes na lista de skills do agente).
2. Instalada: invoque-a, copie só os achados úteis para o JSON e registre-a em `contexto.fontes` (`tipo: "skill"`).
3. Ausente: siga o roteiro da skill `ottoplan-*`; **não** instale nada sem o usuário pedir, só sugira.

## Ferramentas de arquitetura e planejamento (complementos)

| Fonte | Para quê | Usada por |
|---|---|---|
| Structurizr (docs.structurizr.com; tem MCP de validação do DSL), LikeC4 | C4 como modelo em código | `ottoplan-integrations` (`export structurizr`) |
| erode (listado na comunidade do Structurizr) | Deriva entre o código e o modelo | `ottoplan-integrations`, fase de verificação |
| adr-kit (MCP), log4brains, adr-tools, `adrs` | ADRs e contexto de planejamento para agentes | `ottoplan-integrations` (`export adr`) |
| GitHub Spec Kit, OpenSpec, BMAD-METHOD, Kiro | Desenvolvimento guiado por spec | `ottoplan-integrations` (`export tasks`/`openspec`) |

O nível de verificação desses itens: conhecidos por buscas, nenhum foi executado aqui.
