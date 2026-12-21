---
name: ottoplan-structure
description: Define como o projeto será organizado: monorepo, multirepo (polyrepo), monorepo modular, híbrido; estrutura de pastas, convenções e ferramentas. Se o desenvolvedor não opinou, mostra as opções com ganhos e custos de cada e recomenda uma. Preenche `organizacao` (aba Organização do projeto). Use quando falarem de "monorepo", "multirepo", "estrutura de pastas", "como organizar o projeto/repositórios", ou quando o plano ainda não disser onde o código vai morar.
---

# Organização do projeto

## Passo 1: o desenvolvedor já disse?

Procure no pedido, no `contexto` e no código existente (Discovery/`baseExistente`). Disse: grave `escolha` com `fonte: "usuario"`, preencha estrutura e convenções, e mostre ainda assim 1 linha do que se ganha e do que se paga. Não disse: apresente as opções e deixe `escolha` vazio até ele responder (o plano mostra "em aberto" com a sua recomendação).

## Passo 2: opções (adapte, não copie)

| Opção | Ganhos | Custos | Costuma servir quando |
|---|---|---|---|
| **Monorepo** | Mudança atômica entre pacotes, um só lugar de CI e lint, refatoração e reuso fáceis, versão única de dependências | Build e CI crescem sem cache e "affected" (Nx, Turborepo, Bazel), permissões grossas, histórico ruidoso | Poucos times, código muito compartilhado, stack única |
| **Multirepo** | Isolamento e ownership claros, pipelines e releases independentes, permissão fina, repos pequenos | Mudança entre repos exige PRs coordenados, drift de dependências, duplicação de CI, descoberta difícil | Times autônomos, serviços com ciclos de vida diferentes, fronteira legal ou de segurança |
| **Monorepo modular** (um repo, módulos com fronteira) | Fronteiras de domínio sem o custo operacional de vários deploys, caminho fácil para extrair depois | Exige disciplina e verificação das fronteiras (analyzers, dependency-cruiser, ArchUnit) | Monólito modular, equipe pequena que quer poder crescer |
| **Híbrido** | Um monorepo por domínio ou produto, bibliotecas compartilhadas publicadas | Duas regras para explicar | Organizações grandes com produtos distintos |

Sinais que mudam a recomendação: nº de times e de pessoas, nº de linguagens, necessidade de deploy independente, requisitos de acesso (código sensível), maturidade de CI, estilo arquitetural escolhido (monólito modular tende a monorepo; microsserviços de times distintos tendem a multirepo). Afirmações como "monorepo só a partir de N pessoas" são folclore: a literatura e a documentação das ferramentas dizem que a escolha é mais organizacional que técnica. Use `ottoplan-research` para o que for decisivo e marque benchmarks como `confianca: "baixa"` se vierem de fornecedor.

## Passo 3: gravar

```json
"organizacao": {
  "recomendacao": "Monorepo modular", "escolha": "", "fonte": "proposta", "porque": "",
  "opcoes": [{ "nome": "Monorepo", "paraQuando": "...", "ganhos": ["..."], "custos": ["..."] }],
  "estrutura": [{ "caminho": "src/Contexts/Ordering", "papel": "contexto delimitado" }, { "caminho": "tests/", "papel": "unit, integração, contrato" }],
  "convencoes": ["um contexto = uma pasta; dependência só via interface pública", "commits convencionais"],
  "ferramentas": ["Nx ou Turborepo para cache e affected", "CODEOWNERS por pasta"] }
```

A `estrutura` deve refletir os contextos de `dominio.contextos` (uma pasta por contexto). Inclua pastas de teste, infra, docs e `plano/`.

## Verbosidade

`objetiva`: 2 a 3 opções, uma linha de ganho e de custo cada, estrutura até 2 níveis. `detalhada`: todas as 4, critérios de escolha, política de branching, versionamento e CI por caso.
