# Formato do `ottoplan.json` (v1.0)

Schema formal: `${CLAUDE_PLUGIN_ROOT}/schema/ottoplan.schema.json`. Regras que o schema não expressa (referências cruzadas, ciclos, mermaid) ficam em `scripts/ottoplan.mjs validate`. Ids: letras, números, `.`, `_`, `-`; únicos dentro da lista.

## Raiz

`schemaVersion` ("1.0"), `meta`, `contexto`, `gdd` (opcional, jogos), `pesquisa`, `organizacao`, `engenharia`, `seguranca` (opcionais), `stack`, `decisoes`, `regras`, `dominio`, `dados`, `diagramas`, `arquitetura`, `interfaces`, `fases`, `riscos`, `perguntasAbertas`, `verificacao`, `auditoria`. Listas obrigatórias podem ser vazias; seções que ainda não existem podem ficar de fora.

## meta
```json
{ "id": "meu-sistema", "nome": "Meu Sistema", "descricao": "...", "tipo": "sistema|feature|migracao|auditoria",
  "estado": "rascunho|em-revisao|aprovado|em-execucao|concluido", "verbosidade": "objetiva|detalhada", "escopo": "mvp|sistema|feature|migracao", "versao": "0.3", "geradoEm": "2026-12-12",
  "baseExistente": { "resumo": "...", "repo": "...", "caminho": "...", "stack": "..." } }
```
`baseExistente` é obrigatório (aviso) em `feature` e `migracao`.

## contexto
`problema`, `objetivos[]`, `naoObjetivos[]`, `atores[{nome,papel,objetivos[]}]`, `principios[{titulo,texto}]` (a "constituição": o que nunca se quebra), `restricoes[]`, `premissas[]`, `glossario[{termo,definicao}]`, `fontes[{id,titulo,url,tipo}]`.

## decisoes
```json
{ "id": "D07", "titulo": "Front-end", "pergunta": "Next.js ou Nuxt?",
  "opcoes": [{ "nome": "Next.js", "vantagens": ["..."], "desvantagens": ["..."] }, { "nome": "Nuxt", "vantagens": [], "desvantagens": [] }],
  "recomendacao": "Next.js", "impacto": "o que muda se errar", "status": "aberta|decidida|revisar",
  "decisao": "texto da escolha (obrigatório quando decidida)", "observacao": "", "fonte": "usuario|recomendacao|proposta" }
```
Fontes: `usuario` (a pessoa decidiu), `recomendacao` (a pessoa aceitou a sugestão), `proposta` (você decidiu e ela não revisou).

## regras
```json
{ "id": "R-12", "area": "liquidação", "enunciado": "Resgate liquida em D+1 no máximo para RF pública.",
  "ears": "QUANDO a ordem for de RF_PUBLICA, O SISTEMA DEVE rejeitar liquidação acima de D+1.",
  "origem": "fato|inferencia|assumida|nao-confirmada", "fonte": "F-03", "aceite": ["linha com D+2 é rejeitada com RF_LIQ_PRAZO"], "delta": "novo" }
```
`fato` exige `fonte` (id de `contexto.fontes` ou URL). `aceite` são exemplos verificáveis; viram teste.

## dominio
```json
{ "subdominios": [{ "nome": "Ordens", "tipo": "core|suporte|generico" }],
  "contextos": [{ "id": "ordering", "nome": "Ordering", "descricao": "...", "estado": "pendente|em_andamento|concluido",
                  "responsabilidades": [], "features": ["CriarOrdem"], "camadas": ["Domain","Application","Infrastructure"],
                  "depende": [{ "id": "catalog", "tipo": "sincrono|assincrono|compartilhado", "rotulo": "consulta de fundo" }] }],
  "agregados": [{ "contexto": "ordering", "nome": "Ordem", "invariantes": ["status só avança"] }],
  "padroes": [{ "nome": "Outbox", "onde": "Processor", "porque": "mensagem e linha na mesma transação" }] }
```
`depende[].id` precisa existir em `contextos`. Seta cheia = sincrono, tracejada = assincrono, tripla = compartilhado (no mapa gerado).

## dados
```json
{ "motor": "PostgreSQL 17",
  "entidades": [{ "id": "ordem", "schema": "boleta", "nome": "ordem", "contexto": "ordering", "descricao": "", "delta": "novo",
     "colunas": [{ "nome": "id", "tipo": "uuid", "pk": true }, { "nome": "lote_id", "tipo": "uuid", "fk": "lote.id", "nulo": false, "nota": "" }],
     "indices": [], "constraints": [] }],
  "relacoes": [{ "de": "lote", "para": "ordem", "cardinalidade": "1:N", "rotulo": "contém" }],
  "estados": [{ "id": "ordem-status", "nome": "Status da ordem", "entidade": "ordem",
     "estados": [{ "nome": "CRIADA", "rank": 1, "terminal": false, "descricao": "" }],
     "transicoes": [{ "de": "CRIADA", "para": "ENVIADA", "gatilho": "sender publica" }] }],
  "regrasDeIntegridade": [] }
```
`fk` é `entidade.coluna` e precisa existir. O DER em Mermaid sai sozinho de `entidades` + `relacoes` + `fk`; o diagrama de estados sai de `estados`.

## diagramas
```json
{ "id": "seq-boletagem", "titulo": "Boletagem completa", "tipo": "sequencia", "descricao": "", "mermaid": "sequenceDiagram\n  ...", "notas": [] }
```
Tipos: `macro, contexto, container, componente, sequencia, micro, estados, fluxo, implantacao, er, outro`. O `mermaid` é texto puro (use `\n`). O validador reprova início inválido e `;` em mensagem de sequência.

## arquitetura
`togaf` (`preliminar, visao, negocio, dados, aplicacao, tecnologia, migracao, governanca`, cada um `{resumo, entregaveis[], decisoes[]}` ou texto), `opcoes[{nome,recomendada,paraQuando,pros[],contras[]}]`, `garantias[{tema,objetivo,mecanismo,verificacao}]`, `qualidade[{atributo,meta,como}]`, `seguranca[]`, `observabilidade[]`, `infra{ambientes[],implantacao,cicd[]}`.

## interfaces
`[{ nome, tipo: "rest|evento|fila|mcp|cli|webhook", contexto, descricao, entrada, saida }]`.

## fases e tarefas
```json
{ "id": "F3", "titulo": "Primeiro fim-a-fim", "objetivo": "...", "dependeDe": ["F2"], "saida": ["ticket vira CONCLUIDO no smoke"],
  "tarefas": [{ "id": "F3.1", "titulo": "...", "descricao": "...", "contexto": "ingestion", "estimativa": "P|M|G",
     "status": "proposta|pendente|em_andamento|concluida|bloqueada", "dependeDe": ["F2.4"], "regras": ["R-12"],
     "criterioDePronto": ["teste X passa", "endpoint responde 202"], "artefatos": ["src/.../Handler.cs"], "evidencia": "commit abc123", "delta": "novo" }] }
```
`tarefas[].regras` precisam existir em `regras` e ligam regra a tarefa (rastreabilidade); `proposta` = tarefa candidata ainda não aceita. `tarefas[].contexto` precisa existir em `dominio.contextos` (se houver contextos). Ciclos de dependência são erro.

## riscos, perguntasAbertas
`riscos[{id,titulo,descricao,severidade: baixa|media|alta|critica,mitigacao}]`, `perguntasAbertas[{id,pergunta,recomendacao,impacto,resposta}]`.

## verificacao
`gates[]` (o que bloqueia o merge), `suites[{nome,tipo,cobre[]}]`.

## auditoria
`{ executadaEm, itens: [{ id, area, achado, severidade: MUST|SHOULD|NICE, acao, status: aberto|resolvido|aceito }] }`. Todo MUST aberto bloqueia a implementação.

## gdd (opcional, para jogos)
Gera a aba **GDD**. `secoes[]` viram sub-abas; use para história, personagens, chefes, mecânicas, mundo, arte, áudio.
```json
{ "logline": "...", "genero": "JRPG por turnos", "perspectiva": "top-down 3/4", "referencias": ["Sea of Stars"],
  "pilares": [{ "titulo": "Inversão de expectativas", "texto": "..." }],
  "secoes": [{ "id": "historia", "titulo": "História", "intro": "", "itens": [{ "titulo": "Ato 1", "texto": "...", "pontos": [], "tags": ["MVP"] }] }] }
```

## pesquisa, organizacao, engenharia, seguranca (opcionais)
Cada uma gera uma aba. Exemplos completos estão nas skills `ottoplan-research`, `-structure`, `-engineering` e `-security`.
- `pesquisa`: `{ resumo, executadaEm, achados[{id,tema,achado,fonte,confianca}], benchmarks[{id,metrica,valor,contexto,fonte,confianca}], lacunas[] }`. `confianca`: `alta|media|baixa`; `fonte` é URL ou id de `contexto.fontes`.
- `organizacao`: `{ escolha, fonte, porque, recomendacao, opcoes[{nome,paraQuando,ganhos[],custos[]}], estrutura[{caminho,papel}], convencoes[], ferramentas[] }`. Sem `escolha`, a aba mostra "em aberto" com a recomendação.
- `engenharia`: `{ estilo, padrao }` (cada um `{escolha,fonte,porque,recomendacao,opcoes[{nome,paraQuando,pros[],contras[]}]}`), `patterns[{id,nome,categoria,onde,problema,status,alternativas[]}]`, `principios[{nome,aplicacao}]`.
- `seguranca`: `{ resumo, asvsNivel: 1|2|3, owasp[{id,categoria,aplica,risco,controle,verificacao,status}], ameacas[{ativo,ameaca,stride,mitigacao}], criticos[] }`. Categoria que não se aplica: `aplica: false` com a justificativa em `risco`.
