<p align="center"><img src="assets/icon.svg" width="128" height="128" alt="OttoPlan"></p>

<h1 align="center">OttoPlan</h1>
<p align="center"><b>Planeje antes de codar.</b> Um plano que a pessoa lê e responde, e que a IA executa.</p>
<p align="center">
  <img alt="licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-e11d2e">
  <img alt="Node 18+" src="https://img.shields.io/badge/node-%E2%89%A518-f5b82e">
  <img alt="sem dependências" src="https://img.shields.io/badge/depend%C3%AAncias-0-000">
  <img alt="schema 1.0" src="https://img.shields.io/badge/schema-1.0-000">
</p>

![plano.html gerado de examples/exemplo-minimo.json](assets/screenshot-plano.png)

## O problema

Planejar com IA costuma falhar de três jeitos: as **decisões ficam implícitas** e voltam como retrabalho, **regras de negócio inventadas parecem fatos**, e o plano vira texto que a IA seguinte não consegue executar.

O OttoPlan termina em dois arquivos com o mesmo conteúdo:

- **`plano.html`**: interativo, para a pessoa ler, filtrar, **responder as decisões**, acompanhar o roadmap e ver os diagramas.
- **`ottoplan.json`**: estruturado, para uma IA implementar tarefa por tarefa sem reabrir a conversa.

O JSON é a fonte; o HTML é gerado dele. Toda decisão tem opções, recomendação e dono; toda regra diz de onde vem; toda tarefa diz como saber que terminou.

## O fluxo

```text
descobrir -> decidir -> modelar -> desenhar -> arquitetar -> roadmap -> auditar -> entregar
```

| Skill | Faz |
|---|---|
| `ottoplan` | Orquestra: escolhe o tipo (sistema, feature, migração, auditoria) e as regras comuns |
| `ottoplan-discovery` | Entrevista com recomendação própria; valida regras de negócio e a **origem** de cada uma |
| `ottoplan-decisions` | Decisões estilo ADR: opções, prós e contras, recomendação; captura as respostas |
| `ottoplan-domain` | DDD (contextos, agregados, features) e dados (DER, ledger, máquinas de estado) |
| `ottoplan-diagrams` | Macro, contexto, container, sequência, micro, estados, implantação em Mermaid |
| `ottoplan-research` | Fase de pesquisa: alternativas, benchmarks com fonte e confiança; usa o **Discovery** se o sistema já existe |
| `ottoplan-structure` | Organização do projeto: monorepo, multirepo, modular, híbrido, com ganhos e custos |
| `ottoplan-engineering` | Estilo e padrão arquitetural, design patterns e princípios; mostra opções se o dev não decidiu |
| `ottoplan-security` | OWASP Top 10 mapeado ao sistema, ASVS, ameaças STRIDE e pontos críticos |
| `ottoplan-integrations` | Ponte para Spec Kit/OpenSpec (tasks), Structurizr/erode (workspace.dsl), adr-kit/log4brains (ADR em MADR) e visão compacta para agentes |
| `ottoplan-architecture` | TOGAF enxuto, opções, garantias (idempotência, consistência), qualidade, CI/CD |
| `ottoplan-roadmap` | Fases com critério de saída e tarefas autocontidas; primeiro fim-a-fim cedo |
| `ottoplan-audit` | Gaps MUST/SHOULD/NICE, o que vamos precisar, riscos |
| `ottoplan-feature` | Plano de feature/migração em sistema existente: lê o código, marca o **delta** |
| `ottoplan-render` | Valida, gera e confere o HTML; aplica as respostas do usuário |

## Instalar

Requisito: Node 18+ (o script que valida e renderiza não tem dependências). As skills são arquivos `SKILL.md` no formato aberto de Agent Skills; um instalador copia para a pasta de cada agente.

### Claude Code (verificado na documentação)

```text
/plugin marketplace add GuiOttoni/OttoPlan
/plugin install ottoplan@ottoplan
```

Alternativa sem marketplace, a partir de um clone: `node scripts/install.mjs --agent claude --global`.

### GitHub Copilot

Skills (documentado: VS Code, Copilot CLI, cloud agent e app leem `.github/skills` no projeto e `~/.copilot/skills` no usuário):

```bash
git clone https://github.com/GuiOttoni/OttoPlan && cd OttoPlan
node scripts/install.mjs --agent copilot --project --target /caminho/do/seu/projeto   # .github/skills + .github/ottoplan
node scripts/install.mjs --agent copilot --global                                     # ~/.copilot/skills + ~/.copilot/ottoplan
```

Copilot CLI como plugin (a documentação descreve `copilot plugin marketplace add OWNER/REPO` e lê o catálogo em `.github/plugin/marketplace.json`, que este repo traz; **não testei** este caminho):

```bash
copilot plugin marketplace add GuiOttoni/OttoPlan
copilot plugin install ottoplan@ottoplan
```

### Antigravity (AGY)

Documentado: skills em `<projeto>/.agents/skills/` (workspace) e `~/.gemini/config/skills/` (global).

```bash
node scripts/install.mjs --agent agy --project --target /caminho/do/seu/projeto   # .agents/skills + .agents/ottoplan
node scripts/install.mjs --agent agy --global                                     # ~/.gemini/config/skills + ~/.gemini/config/ottoplan
```

### Opções do instalador

`--agent claude|copilot|agy` (obrigatório), `--project` (padrão, base = pasta atual) ou `--global` (base = home), `--target <dir>` (substitui a base), `--dry-run` (só mostra). Rodar de novo só reescreve o que mudou. No escopo de projeto os caminhos dentro das skills são relativos à raiz do projeto; no global, absolutos.

## Usar

Peça em linguagem natural; a skill `ottoplan` entra sozinha:

> "Quero montar um portal de agendamento para clínicas veterinárias. Faz o plano completo com DER, diagramas e o que preciso decidir."
> "Planeja a feature de cancelamento de ordem no sistema que está em `~/projetos/loja-api`."
> "Audita esse plano e me diz o que falta."

Você recebe a pasta `plano/` com `ottoplan.json` e `plano.html`. No HTML, responda as decisões e baixe o plano atualizado; devolva o JSON à IA para continuar.

## O script

```bash
node scripts/ottoplan.mjs init     <pasta>                 # cria ottoplan.json a partir do esqueleto
node scripts/ottoplan.mjs validate <plano.json>            # erros (exit 1) e avisos de lacuna
node scripts/ottoplan.mjs render   <plano.json> [--out f]  # gera o HTML interativo
node scripts/ottoplan.mjs stats    <plano.json>            # progresso do roadmap
node scripts/ottoplan.mjs import   <plano-v1.json>         # converte o formato v1 antigo
```

`validate` confere o que o schema não alcança: ids duplicados, FK para entidade ou coluna inexistente, dependências e ciclos, transições para estado inexistente, `;` em mensagem de sequência (quebra o Mermaid), decisão "decidida" sem texto, regra "fato" sem fonte. Veja [`examples/exemplo-minimo.json`](examples/exemplo-minimo.json) e [`schema/ottoplan.schema.json`](schema/ottoplan.schema.json).

## Formato do JSON

Schema v1.0, descrito em [`skills/ottoplan/references/formato.md`](skills/ottoplan/references/formato.md). Mudanças incompatíveis sobem `schemaVersion`.

## O HTML

Arquivo único, sem build, abre por duplo clique. Só aparecem as abas com conteúdo: visão geral, regras, decisões, domínio, dados e estados, diagramas, arquitetura, roadmap, riscos, auditoria, verificação, interfaces, JSON. Respostas e status ficam no `localStorage`; **Baixar plano atualizado** exporta o JSON. Os diagramas carregam o Mermaid por CDN (sem internet, aparece o código).

## Estrutura

```text
.claude-plugin/   plugin.json, marketplace.json (Claude Code)
.github/plugin/   marketplace.json gerado (Copilot CLI)
skills/           15 skills, fonte única
scripts/          ottoplan.mjs, install.mjs, sync-agents.mjs
schema/ assets/ examples/ evals/ tests/
```

## Limites honestos

- As skills **não foram medidas contra um baseline**; os `evals/` descrevem cenários e consultas de disparo, mas **não foram executados**.
- Testado de verdade: motor (validador, renderizador, importador) e instalador, com 24 testes automatizados (`node --test tests/*.test.mjs`). Instalação foi exercitada em pastas temporárias; **não** abri Copilot nem Antigravity para confirmar que as skills aparecem lá.
- Compatibilidade com Copilot e Antigravity vem da documentação (pastas e formato de `SKILL.md`). O plugin do Copilot CLI e o catálogo `.github/plugin/marketplace.json` são **não verificados**. O formato de workflows do Antigravity e arquivos como `AGENTS.md` ou `copilot-instructions.md` **não foram usados**.
- Caminhos com espaços podem exigir aspas nos comandos que a IA gera.
- A edição no HTML é por navegador: as respostas só chegam ao assistente quando você devolve o JSON.
- Não há importador de planos do OttoAsset; `import` cobre só o formato v1 antigo.
- `validate` não renderiza o Mermaid; o teste real é abrir o HTML.

## Segurança

Sem dependências, sem rede no motor (só o HTML busca o Mermaid em CDN), nada é enviado a lugar nenhum. O instalador só escreve nas pastas do agente dentro da base escolhida. Nunca coloque segredos no plano: ele deve dizer onde o segredo vive, não o valor.

## English (short)

OttoPlan is an agent-skills plugin for planning systems and features. It ends in an interactive `plano.html` (humans answer decisions, track the roadmap) and a structured `ottoplan.json` (AI executes). Install in Claude Code with `/plugin marketplace add GuiOttoni/OttoPlan`; for Copilot or Antigravity run `node scripts/install.mjs --agent copilot|agy [--global]`. Requires Node 18+, zero dependencies. Skills are not benchmarked against a baseline; Copilot/Antigravity support is based on documentation, not on running those agents.

## Licença

[MIT](LICENSE), GuiOttoni.

## Novidades da 0.3.0 e 0.4.0

Pergunta de **verbosidade** (`objetiva` ou `detalhada`) e de **escopo** (MVP, sistema, feature, migração) no início; abas **Pesquisa**, **Organização do projeto**, **Engenharia de Software** e **Segurança (OWASP)**; catálogo de skills externas em `skills/ottoplan/references/skills-externas.md`.

## Novidades da 0.5.0

Aba **Tarefas** (ondas paralelas, rastreabilidade regra→tarefa, tarefas `proposta`); comandos `agent`, `task`, `apply` e `export tasks|openspec|adr|structurizr`; `ottoplan.agente.json` para quem implementa; CI no GitHub Actions; validador mais estrito (fato sem fonte e URL não-http são erros). Detalhes no CHANGELOG.
