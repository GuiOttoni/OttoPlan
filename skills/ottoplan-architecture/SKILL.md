---
name: ottoplan-architecture
description: Define a arquitetura do sistema com TOGAF enxuto (fases Preliminar, A a H), opções de arquitetura comparadas, garantias (idempotência, consistência, resiliência), atributos de qualidade, segurança, observabilidade, infraestrutura e CI/CD. Use quando o usuário pedir arquitetura, TOGAF, "desenho técnico", estratégia de deploy, observabilidade, idempotência, requisitos não funcionais, ou revisar se a arquitetura sustenta o que foi prometido.
---

# Arquitetura

Aqui o plano deixa de ser "o que" e vira "como se sustenta". O erro típico é descrever componentes e esquecer as garantias: todo plano promete idempotência, rastreio e segurança, e quase nenhum diz o mecanismo e como se prova.

## TOGAF, na medida certa

Use o ADM como **lista de perguntas**, não como cerimônia. Preencha `arquitetura.togaf` com um parágrafo e poucos entregáveis por fase. Em sistemas pequenos, várias fases cabem em uma frase.

| Fase | Pergunta | Onde cai |
|---|---|---|
| Preliminar | Quais princípios e restrições? Que capacidade a equipe tem? | `contexto.principios`, `restricoes` |
| A. Visão | Qual o problema, os stakeholders, o escopo e o critério de sucesso? | `contexto`, `meta` |
| B. Negócio | Quais processos, papéis e regras? | `regras`, fluxos, `contexto.atores` |
| C. Dados | Quais entidades, donos, ciclo de vida, retenção? | `dados` |
| C. Aplicações | Quais contextos/serviços e como se integram? | `dominio`, `interfaces` |
| D. Tecnologia | Onde roda, com que stack, rede, segurança, observabilidade? | `stack`, `infra` |
| E/F. Oportunidades e migração | O que entra em que ordem, o que pode ser adiado? | `fases` |
| G. Governança | Como garantir que a obra segue o plano (testes de arquitetura, revisão, gates)? | `verificacao.gates` |
| H. Mudança | Como o plano evolui (versão, gatilhos de revisão)? | `meta.versao`, `perguntasAbertas` |

## Opções de arquitetura

Para a decisão estrutural (ex.: monólito modular x microsserviços x serverless), liste 2 a 3 `opcoes` com `paraQuando`, prós, contras e **uma `recomendada`**, ajustada ao contexto real (equipe, máquina, prazo). Recomende o mais simples que sustenta os requisitos; microsserviço por reflexo custa operação que a equipe não tem.

## Garantias: mecanismo e prova

Uma linha por tema em `arquitetura.garantias[{tema, objetivo, mecanismo, verificacao}]`. Os temas que quase sempre precisam existir:

- **Idempotência por salto**: para cada ponto onde algo pode ser repetido (upload, mensagem, chamada ao parceiro, webhook), diga a **chave** (de onde vem), a **constraint** (onde o banco a impõe) e o **resultado do replay** (não duplica, devolve o mesmo resultado). Prova: teste que reenvia 2 a 8 vezes em paralelo e verifica uma só linha.
- **Consistência entre banco e fila**: Outbox (a mensagem nasce na mesma transação que a linha) + relay + consumidor idempotente. Diga o que acontece se o relay cair no meio.
- **Ordem e duplicidade de eventos**: ranks, evento atrasado vira histórico sem mexer no estado.
- **Resiliência**: timeouts, retries com backoff e limite, DLQ, circuit breaker onde couber, o que é perdido se o parceiro nunca responde (reconciliação).
- **Concorrência**: onde dois usuários podem disputar o mesmo recurso (saldo, posição) e qual lock/constraint resolve.
- **Segurança**: autenticação, autorização por papel/organização, validação na borda, HMAC de webhook, segredos fora do repositório e do chat, o que **não** é protegido por ser protótipo (diga, não esconda).
- **Observabilidade**: um identificador de correlação que atravessa tudo (ex.: ticket, lote, ordem), logs estruturados com esses ids, tabela/trace de eventos por salto, métricas e uma tela para seguir o caminho. Defina retenção e volume.
- **Migração e rollback**: rollback de aplicação não desfaz banco; use expand/contract (migração compatível com a versão anterior) e diga como reverter.

Cada garantia sem `verificacao` é só intenção. Ligue-a a uma suíte em `verificacao.suites`.

## Qualidade, infraestrutura e entrega

- `qualidade[{atributo, meta, como}]`: metas mensuráveis (p95, vazão, RPO/RTO, capacidade da máquina), não adjetivos.
- `infra`: ambientes, como implanta (cluster, namespaces, recursos, limites de memória: some e compare com a máquina real), `cicd` (testes, build, publicação, deploy, smoke, rollback, `concurrency` para dois pushes não se atropelarem).
- **Capacidade**: some os limites dos pods e compare com a RAM da máquina antes de aprovar. Já aconteceu de o plano não caber.

## Saída

`arquitetura` preenchida e `verificacao` ligada às garantias. Em seguida, `ottoplan-roadmap`.
