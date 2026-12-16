---
name: ottoplan-domain
description: Modela o domínio e os dados de um sistema: subdomínios, contextos delimitados (DDD), mapa de contexto, agregados com invariantes, features por contexto, DER do banco com chaves e constraints, e máquinas de estado. Use quando o usuário pedir visão de DDD, bounded contexts, separar domínios e pastas, "modelar o banco", DER, entidades, ledger/histórico de status, ou organizar o código por domínio e feature.
---

# Domínio e dados

Dois produtos, ligados: `dominio` (como o sistema se divide) e `dados` (como ele guarda). Os diagramas de mapa de contextos, DER e estados são gerados dessas listas pelo renderizador, então preencha os dados com cuidado em vez de desenhar à mão.

## 1. Subdomínios e contextos

- Separe **core** (o que diferencia o negócio e merece o melhor design), **suporte** e **genérico** (comprar ou usar pronto, ex.: identidade).
- Um **contexto** tem um vocabulário próprio e uma razão para mudar. Dê a ele `responsabilidades` (3 a 6 verbos), `features` (casos de uso, uma pasta cada) e as `camadas`.
- `depende` declara quem chama quem, com `tipo`: `sincrono` (referência direta), `assincrono` (mensagem em fila/evento: o contexto não referencia o outro) ou `compartilhado` (núcleo comum). Prefira assíncrono entre contextos de ritmos diferentes. Comunicação por contrato (mensagens num pacote `Contracts`) mantém os contextos sem referência entre si.
- **Estrutura de pastas** que se mostrou boa: `src/BuildingBlocks/*` (técnico e transversal: mensageria, persistência, observabilidade, kernel), `src/Contexts/<Contexto>/{Domain,Application/Features/<Feature>,Infrastructure}`, `src/Hosts/*` (composição: API, workers). Hosts só montam; regra de negócio mora nos contextos. Registre a estrutura em `dominio.padroes` e proteja com teste de arquitetura (dependências proibidas).

## 2. Agregados e invariantes

Para cada agregado importante: o que garante em toda transação ("status só avança", "saldo não fica negativo", "um ticket por chave"). Invariantes viram teste, constraint no banco ou as duas coisas. Se a invariante atravessa agregados (venda concorrente da mesma posição), diga qual mecanismo a protege (lock, constraint, serialização) em `arquitetura.garantias`.

## 3. Padrões

Registre só os que de fato aparecem, com onde e por quê: Strategy (regra por mercado/tipo), Template Method (fluxo comum, passos variáveis), Outbox (mensagem e dado na mesma transação), Inbox/idempotent consumer, Repository/Unit of Work, Anti-corruption layer (integração externa), State (ciclo de vida), CQRS leve. Um padrão sem problema concreto é enfeite: se não consegue dizer o "porquê", tire.

## 4. Dados (DER)

- `entidades[]` com `colunas` (`pk`, `fk: "entidade.coluna"`, `unico`, `nulo`, `nota`), `indices`, `constraints`, `schema`, `contexto` dono. Toda tabela pertence a um contexto; só ele escreve nela.
- `relacoes[]` com cardinalidade (`1:1`, `1:N`, `N:M`). FKs sem relação declarada são inferidas no diagrama.
- **Histórico em vez de UPDATE** quando o valor muda com o tempo e a trilha importa (status, saldo, posição): tabela de eventos append-only, última linha é o estado atual. Se for volumosa, particione (ex.: por mês). Cuidado: no PostgreSQL, UNIQUE em tabela particionada precisa conter a chave de partição; escolha uma chave de partição estável (mês de criação do ticket, não do evento).
- **Idempotência no banco**: chave natural com UNIQUE (`ticket_id`, `chave_idempotencia`), `INSERT ... ON CONFLICT DO NOTHING`, IDs determinísticos (UUIDv5) quando o reprocessamento deve gerar o mesmo id.
- **Precisão**: dinheiro e quantidades em `numeric(p,s)`, nunca float; defina arredondamento.
- Escolha os tipos pelo motor de `dados.motor`, e diga o que é extensão específica dele.
- Defina **retenção** de tabelas de volume (eventos, rastreio, log) já no plano.

## 5. Máquinas de estado

Para tudo que tem ciclo de vida (ticket, lote, ordem, pagamento): liste `estados` com `rank` e `terminal`, e `transicoes` com `gatilho`. Se mensagens podem chegar fora de ordem ou duplicadas (webhook), o rank permite a regra "o estado só avança, nunca retrocede; evento atrasado é registrado mas não altera o estado atual". Isso gera o diagrama de estados sozinho e vira teste de propriedade.

## Saída

`dominio` e `dados` preenchidos. Rode `validate`: ele acusa FK para entidade inexistente, contexto inexistente, transição com estado inexistente e entidade sem PK. Mostre ao usuário o mapa de contextos e o DER do HTML antes de seguir.
