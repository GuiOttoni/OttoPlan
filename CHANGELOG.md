# Changelog

## 0.5.0

- Aba **Tarefas**: ondas (o que roda em paralelo, a partir de `dependeDe`), rastreabilidade regra→tarefa (`tarefas[].regras`) e tarefas `proposta` (candidatas). Estilo Spec Kit/OpenSpec.
- Nova skill `ottoplan-integrations`. Comandos: `agent` (gera `ottoplan.agente.json`, visão compacta com as próximas tarefas prontas), `task` (grava status e evidência), `apply` (aplica respostas exportadas do HTML), `export tasks|openspec|adr|structurizr` (Spec Kit/OpenSpec, MADR para adr-tools/log4brains/adr-kit, `workspace.dsl` para Structurizr/erode). Formatos conforme a documentação conhecida, ainda não validados nas ferramentas.
- Validador: "fato" sem fonte agora é erro (como a documentação já dizia); URL de fonte precisa ser http(s); id de fonte duplicado; `tarefas[].regras` inexistente é erro; regra sem tarefa gera aviso quando a rastreabilidade está em uso.
- Corrigido: importar `ottoplan.mjs` sem `argv[1]` quebrava. Mermaid fixado em 11.17.2 e `securityLevel: strict`.
- Motor instalado só leva o template e o esqueleto (sem PNG e ícone). CI em `.github/workflows/test.yml`. Screenshot do README atualizado. 40 testes.

## 0.4.0

- HTML do plano com menu lateral fixo, agrupado por categoria (Visão, Projeto, Arquitetura, Domínio e dados, Segurança e qualidade, Execução, Dados brutos); em telas estreitas vira bloco no topo.
- GDD explicitamente só para jogos: regra no orquestrador, aba só aparece com `gdd`.

## 0.3.0

- 4 skills novas: `ottoplan-research` (pesquisa e benchmarks, usa o plugin Discovery em sistema existente), `ottoplan-structure` (monorepo/multirepo/modular/híbrido), `ottoplan-engineering` (estilo, padrão, patterns, princípios), `ottoplan-security` (OWASP Top 10, ASVS, STRIDE).
- Orquestrador pergunta verbosidade (`meta.verbosidade`) e escopo (`meta.escopo`: mvp, sistema, feature, migração) e tem novo fluxo de 10 passos.
- Schema, validador e HTML: seções opcionais `pesquisa`, `organizacao`, `engenharia`, `seguranca` e as abas correspondentes; avisos quando um sistema não as tem.
- `references/skills-externas.md`: levantamento de skills oficiais e populares (não auditadas) de TOGAF, arquitetura, patterns e OWASP.
- Auditoria cobra OWASP, engenharia e organização. 7 testes novos (31 no total).

## 0.2.0

- Instalável em Claude Code, GitHub Copilot e Antigravity: `scripts/install.mjs` (`--agent claude|copilot|agy [--global|--project] [--dry-run] [--target <dir>]`, idempotente) e `scripts/sync-agents.mjs` (gera as variantes a partir de `skills/`).
- Caminhos das skills portáveis: `${CLAUDE_PLUGIN_ROOT}` é resolvido por agente na instalação; no Claude Code via plugin nada muda.
- `.github/plugin/marketplace.json` gerado para o marketplace do Copilot CLI.
- Ícone (`assets/icon.svg`), screenshot, README reescrito, LICENSE MIT, CHANGELOG.
- Skill de descoberta com rodada de Deep Research; estilo objetivo nas regras comuns; template do HTML revisado.
- Exemplos e referências anonimizados (sem nomes de projetos internos).
- 7 testes novos do instalador (24 no total).

## 0.1.0

- Primeira versão: 10 skills, `ottoplan.mjs` (init, validate, render, stats, import), schema v1.0, exemplo e evals.
