# Changelog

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
