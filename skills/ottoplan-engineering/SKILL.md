---
name: ottoplan-engineering
description: Define a engenharia de software do plano: estilo arquitetural (monólito modular, microsserviços, event-driven, serverless), padrão arquitetural (camadas, hexagonal, clean, CQRS, event sourcing), design patterns (GoF e de integração como Outbox e Saga) e princípios (SOLID, DRY, KISS, YAGNI, Law of Demeter). Se o desenvolvedor não disse, mostra opções e recomenda. Preenche `engenharia` (aba Engenharia de Software). Use quando pedirem "arquitetura", "padrões", "design patterns", "SOLID", "clean architecture", "hexagonal", "microsserviços ou monólito".
---

# Engenharia de software

Quatro níveis, do mais amplo ao mais local. Cada um responde "o que e por quê", e o desenvolvedor decide.

| Nível | Pergunta | Exemplos |
|---|---|---|
| **Estilo arquitetural** | Qual a forma geral do sistema? | Monólito, monólito modular, microsserviços, event-driven, serverless, pipeline, SOA |
| **Padrão arquitetural** | Como o código de cada parte se organiza? | Camadas, hexagonal (ports and adapters), clean/onion, CQRS, event sourcing, MVC/MVVM, vertical slice |
| **Design patterns** | Qual solução reutilizável para este problema local? | GoF: Strategy, Factory, Adapter, Decorator, Observer, State, Command. Integração e dados: Outbox, Saga, Circuit Breaker, Retry, Idempotent Consumer, Repository, Unit of Work, Anti-Corruption Layer, CQRS read model |
| **Princípios** | Que regra guia as escolhas? | SOLID, DRY, KISS, YAGNI, separação de preocupações, Law of Demeter, composição sobre herança, módulos profundos |

## Passo 1: ler o que já foi dito

Busque no pedido, em `contexto.principios`, `stack` e (sistema existente) no código. O que o usuário disse vira `escolha` com `fonte: "usuario"`. O que falta fica em aberto com `recomendacao`.

## Passo 2: escolher com critério, não com moda

Parta dos atributos de qualidade (`arquitetura.qualidade`) e do tamanho do time, não do catálogo:

- **Estilo.** Time pequeno, domínio ainda em descoberta: monólito modular costuma ganhar; microsserviços cobram em operação, consistência e observabilidade, e só se pagam com times e ciclos de deploy independentes. Eventos entram onde há desacoplamento temporal real. Diga o que se paga em cada um.
- **Padrão.** Domínio rico (regras que mudam): hexagonal/clean com agregados. CRUD simples: camadas ou vertical slice, sem cerimônia. CQRS só com leitura e escrita de perfis muito diferentes; event sourcing só com necessidade de auditoria/temporalidade, porque custa caro.
- **Patterns.** Um pattern por problema nomeado: escreva o `problema` primeiro, depois o pattern. Sem problema, sem pattern (YAGNI). Para cada um, dê `onde` (módulo ou contexto) e `alternativas` mais simples.
- **Princípios.** Escolha poucos e diga como se aplicam aqui (`aplicacao`), com uma regra verificável quando der ("domínio não referencia infraestrutura", checado por analyzer).

Use `dominio.contextos` e `padroes` já levantados pela skill de domínio; não duplique, referencie.

## Passo 3: skills de apoio

Se instaladas, consulte as de `references/skills-externas.md` (arquitetura limpa, hexagonal, GoF, `mattpocock-skills:codebase-design`) e extraia só o que decide. Ausentes: siga esta tabela.

## Passo 4: gravar

```json
"engenharia": {
  "estilo": { "recomendacao": "Monólito modular", "escolha": "", "fonte": "proposta", "porque": "",
     "opcoes": [{ "nome": "Monólito modular", "paraQuando": "...", "pros": ["..."], "contras": ["..."] }, { "nome": "Microsserviços", "paraQuando": "...", "pros": [], "contras": [] }] },
  "padrao": { "recomendacao": "Hexagonal por contexto", "opcoes": [] },
  "patterns": [{ "id": "PT1", "nome": "Outbox", "categoria": "integração", "onde": "Ordering", "problema": "publicar evento e gravar no banco de forma atômica", "status": "recomendado", "alternativas": ["CDC", "dual write (rejeitado)"] }],
  "principios": [{ "nome": "Dependências apontam para dentro", "aplicacao": "Domain não referencia Infrastructure; analyzer no CI" }] }
```

Cada escolha estrutural também vira uma decisão em `decisoes` (ADR) via `ottoplan-decisions`, para o usuário responder no HTML.

## Verbosidade

`objetiva`: recomendação e uma linha de porquê por item; no máximo 5 patterns, 5 princípios. `detalhada`: opções comparadas, trade-offs, exemplo de aplicação e como verificar cada princípio.
