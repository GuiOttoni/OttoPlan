# Aprendizados que moldaram o OttoPlan

## O que os três planos reais fizeram e por que funcionou

**Plano A** (portal financeiro: ingestão, validação, ordens, envio, status por webhook). Plano HTML de 15 abas, depois JSON. O que valeu a pena repetir:
- Aba de **decisões com resposta** (recomendação + opções): o usuário respondeu 29 decisões numa sessão e o plano mudou de verdade (política de erro do lote, ledger sem UPDATE, uma imagem para duas APIs fake).
- **Auditoria de gaps** depois do plano pronto: 34 achados, entre eles `rollout undo` não desfaz migração de banco, cookie `Secure` impossível em HTTP, venda concorrente da mesma posição, volume subestimado de uma tabela de rastreio. Nenhum estava no plano original.
- **Matriz de idempotência por salto** (chave, constraint, resultado do replay): transformou "garantir idempotência" em algo testável.
- **Regras de mercado marcadas como suposição** (`// regra-assumida:`). A pesquisa pública não cobria portais de gestoras; dizer isso evitou tratar chute como norma.
- Roadmap em **fases com primeiro fim-a-fim cedo** (F3a/F3b): o esqueleto andando antes de alargar para os vários mercados.

**Plano B** (plataforma de dev: wiki, E2E, diagnóstico, MCP, dashboards). Formalizou o **JSON como contrato**: `contextos[]`, `fases[].tarefas[]` com `criterioDePronto` e `evidencia`, `riscos[]`, `perguntasAbertas[]` com recomendação, `mcpTools[]`. Uma IA consegue pegar a tarefa e executar.

**Plano C** (portal de administração financeira): o plano mais completo em método. Trouxe **TOGAF ADM** (Preliminar, A a H), **C4 em 4 níveis** (contexto, containers, componentes, interfaces de código), **DDD** (subdomínios, contextos, mapa de contexto, agregados com invariantes, value objects), **máquina de estados com ranks monotônicos**, **DER por schema com funções de concorrência**, **opções de arquitetura com recomendada**, **remediações de auditoria** (must/should/nice, com "todos os must resolvidos"), **plano de verificação** com gate de CI.

## O que ferramentas próximas fazem (e o que o OttoPlan pegou)

| Ferramenta | Ideia central | No OttoPlan |
|---|---|---|
| **GitHub Spec Kit** | Cadeia constitution → specify → clarify → checklist → plan → tasks → analyze → implement. Constituição guarda princípios; `clarify` caça ambiguidade antes de planejar; `analyze` confere consistência entre artefatos. | `contexto.principios` (constituição); `ottoplan-discovery` faz o papel de clarify (perguntar com recomendação); `ottoplan-audit` faz o papel de analyze; `validate` confere referências cruzadas. |
| **OpenSpec** | Specs vivas do que o sistema faz hoje + pasta de mudança com **delta** (adicionado/modificado/removido) que, ao fechar, é mesclada nas specs. | Todo item pode ter `delta: novo|alterado|removido|existente`. `ottoplan-feature` marca o que muda sobre o sistema existente em vez de reescrever o que já existe. |
| **Kiro** | Três arquivos por feature (requirements, design, tasks), requisitos em **EARS** ("QUANDO ... O SISTEMA DEVE ..."), fluxo requirements-first ou design-first, tarefas com grafo de dependência executadas em ondas. | `regras[].ears` e `aceite` (testável); `fases[].tarefas[].dependeDe` com detecção de ciclo; o plano é lido por fases/ondas. |
| **BMAD-METHOD** | Agentes por papel (analista, PM, arquiteto, SM, dev, QA); documentos grandes são **fragmentados em histórias** que carregam o contexto necessário para o dev. | Tarefa autocontida: `contexto`, `artefatos`, `criterioDePronto`, `dependeDe`. O papel de arquiteto/analista/QA vira skills separadas. |

Diferença deliberada: essas ferramentas entregam Markdown para o agente. O OttoPlan entrega **o JSON que a IA lê e um HTML que a pessoa explora e responde**, porque o gargalo dos planos reais era a revisão humana (decisões, regras, auditoria), não a geração.

## Armadilhas já vividas (checar sempre)

- Dado de exemplo que contradiz a própria regra do sistema (ISIN sem dígito verificador, tipo `DEBENTURE` onde a regra aceita `DEB`). Gere dados de teste a partir das regras.
- Diagrama Mermaid que quebra: `;` dentro de mensagem de sequência, parênteses ou `:` soltos em rótulo, palavra reservada como id (`end`, `graph`). O validador pega os dois primeiros.
- Plano que supõe um sistema que não existe (o "banco" do OttoWikiMcp era busca por substring, não PostgreSQL). Em feature/migração, **leia o código antes de planejar**.
- Rollback que só cobre a aplicação, não o banco. Toda migração destrutiva precisa de estratégia expand/contract.
- Volume subestimado de tabela de eventos/rastreio; defina retenção e particionamento no plano.
- Deploy simultâneo atropelando o anterior: `concurrency` no CI.
- Segredo no chat ou no repositório: o plano deve dizer onde o segredo vive (Secret do cluster, cofre), nunca o valor.
