# Changelog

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
