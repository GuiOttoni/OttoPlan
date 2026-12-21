---
name: ottoplan-research
description: Fase de pesquisa do plano: levanta o estado da arte sobre o assunto, compara alternativas, confere benchmarks e registra achados com fonte e confiança em `pesquisa`. Em sistema já existente, usa o plugin Discovery quando instalado. Use depois do discovery e antes de decidir, ou quando o usuário pedir "pesquisa", "deep research", "benchmark", "o que o mercado usa", "compare X com Y", "qual o estado da arte".
---

# Pesquisa

Decisão sem pesquisa vira opinião. Esta fase alimenta `decisoes`, `organizacao`, `engenharia` e `seguranca` com fatos que têm fonte.

## Passo 0: o sistema já existe?

Se `meta.tipo` é `feature`/`migracao` ou o usuário aponta código existente:

1. Procure o plugin **Discovery** (skills `discovery`, `discovery-inventory`, `discovery-scan`, `discovery-map` na lista de skills). Instalado: invoque `discovery` com a pasta do código e `--modo metadados`, salvo se o usuário liberar ler código. Use o pacote que ele gera (`CONTEXT.md`, grafo, C4, DER) como base de `meta.baseExistente`, `dominio`, `dados` e `diagramas`; mantenha a evidência arquivo:linha nas notas.
2. Não instalado: avise numa linha que o Discovery acelera isso e siga com `ottoplan-feature` lendo o código à mão.
3. Nunca rode scan de código sem o usuário ter dito a política de dados (o Discovery pergunta).

## Passo 1: perguntas de pesquisa

Liste de 3 a 8 perguntas que, se respondidas, mudam uma decisão: alternativas viáveis, riscos conhecidos, limites de escala, custo, maturidade, licença, norma aplicável. Cada pergunta aponta a decisão que ela destrava.

## Passo 2: buscar

- Use o buscador do agente (no Claude Code, `WebSearch`; modo padrão para fatos simples, estendido para o que é recente, de nicho ou comparativo). Skills `research`/`deep-research` instaladas valem como atalho.
- Prefira fonte primária: documentação oficial, RFC, norma, post de engenharia de quem opera em escala, repositório. Blog agregador e "top 10" só como pista.
- Rode buscas independentes em paralelo. Pare quando a decisão estiver clara, não quando a lista de links acabar.

## Passo 3: benchmarks

Todo número recebe `contexto` (hardware, carga, versão, data) e `confianca`:

| Confiança | Quando |
|---|---|
| `alta` | Fonte primária, metodologia aberta ou reproduzível |
| `media` | Fonte séria sem metodologia completa |
| `baixa` | Fornecedor comparando a si mesmo, sem metodologia, ou número que não bate com o próprio texto |

Benchmark `baixa` não decide nada sozinho. Se for decisivo, proponha uma tarefa de roadmap: medir no stack e na carga do usuário (prova de conceito). Dado de benchmark que você não conseguiu abrir fica de fora; não cite o que só viu num resumo de busca como se tivesse lido.

## Passo 4: gravar

```json
"pesquisa": { "resumo": "...", "executadaEm": "2026-12-21",
  "achados": [{ "id": "P1", "tema": "Repositório", "achado": "...", "fonte": "https://...", "confianca": "media" }],
  "benchmarks": [{ "id": "B1", "metrica": "build CI", "valor": "25m32s vs 21m56s", "contexto": "1 máquina, repo grande", "fonte": "https://...", "confianca": "baixa" }],
  "lacunas": ["não achei benchmark independente de X"] }
```

`fonte` é URL ou id de `contexto.fontes`. Registre também em `contexto.fontes`. Ligue cada achado à decisão que ele altera (cite o id na `observacao` da decisão). `lacunas` é obrigatório de preencher com honestidade: o que ficou sem resposta.

## Verbosidade

`objetiva`: máximo 5 achados e 3 benchmarks, só os que mudam decisão. `detalhada`: todos os relevantes, com comparativo de alternativas.
