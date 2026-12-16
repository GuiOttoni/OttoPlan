---
name: ottoplan-feature
description: Planeja uma feature, correção grande ou migração dentro de um sistema que já existe: lê o código real, descreve o que já está lá, e produz um plano só com o delta (novo, alterado, removido), com impacto, compatibilidade, rollback e tarefas que apontam os arquivos existentes. Use quando o usuário pedir "plano para adicionar X ao sistema Y", "nova feature", "evoluir o módulo", "migrar de A para B", "RAG no sistema que já temos", ou qualquer planejamento sobre código que já existe.
---

# Feature em sistema existente

O plano de um sistema novo parte do zero; o de uma feature parte do que existe, e a maior fonte de erro é supor errado o que existe. Já aconteceu: o plano falava em "usar o PostgreSQL do wiki" e o wiki nunca teve PostgreSQL (era busca por substring em memória). Por isso a primeira etapa é **ler**, não planejar.

## 1. Entender a base (obrigatório antes de qualquer decisão)

Leia e registre em `meta.baseExistente` (`resumo`, `repo`, `caminho`, `stack`):
- Estrutura de pastas, projetos, camadas e convenções (como as features são organizadas).
- Dependências e versões; como se roda, testa, builda e implanta.
- Os pontos exatos que a feature toca: tipos, tabelas, endpoints, mensagens, telas.
- Testes que já existem e o que cobrem; o que quebra se mudar.
- Estado real (rodando em produção? dados que não podem se perder? usuários?).

Cite arquivos reais (`caminho:linha`). Se algo na pergunta do usuário contradiz o código, diga logo e corrija a premissa.

## 2. Descoberta enxuta

Aplique `ottoplan-discovery` só ao que é novo: o problema da feature, quem usa, regras novas (com `origem`), restrições de compatibilidade. Não reentreviste o sistema inteiro.

## 3. Delta

Todo item do plano que toca o existente leva `delta`:
- `existente`: já está lá e fica (liste só o que é relevante para entender o impacto).
- `novo`: será criado.
- `alterado`: existe e muda. Diga **o quê** muda e o que depende disso.
- `removido`: sai. Diga o que o substitui e como migrar.

Isso vale em `regras`, `dados.entidades`, `dominio.contextos`, `diagramas` (um diagrama "antes" e outro "depois" valem muito) e `fases[].tarefas`. O HTML mostra o selo de delta em cada item.

## 4. Compatibilidade e risco

Em `arquitetura.garantias` e `riscos`, responda explicitamente:
- **Dados**: migração é compatível com a versão anterior rodando junto (expand/contract)? Há backfill? Quanto tempo bloqueia?
- **Contratos**: APIs, mensagens e schemas mudam de forma incompatível? Versione, ou aceite os dois formatos durante a transição.
- **Rollback**: como volta, **inclusive o banco**? Qual é o ponto sem retorno?
- **Deploy**: ordem (primeiro a migração, depois o código novo, depois o antigo some). Pode ser feito por feature flag?
- **Desempenho**: a feature adiciona carga a um caminho quente?
- **Teste**: que testes existentes precisam mudar e que testes novos provam a feature sem quebrar o resto.

## 5. Tarefas

Siga `ottoplan-roadmap`, com `artefatos` apontando arquivos que já existem e `delta` em cada tarefa. Coloque **antes** das tarefas de mudança a que estabelece a rede de segurança (teste que caracteriza o comportamento atual), principalmente em refatorações e migrações.

## 6. Entregar

`meta.tipo: "feature"` (ou `"migracao"`), `validate`, `render`, e mostre as decisões abertas. Se o sistema tem uma base de documentação, registre o plano lá depois da aprovação.
