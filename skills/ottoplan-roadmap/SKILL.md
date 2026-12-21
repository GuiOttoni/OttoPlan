---
name: ottoplan-roadmap
description: Quebra o plano em fases e tarefas autocontidas que uma IA ou pessoa consegue executar, cada uma com critério de pronto, dependências, artefatos e evidência, começando por um fim-a-fim fino. Use quando o usuário pedir roadmap, plano de implementação, fases, backlog, "quebrar em tarefas", ordem de construção, "o que fazemos primeiro", ou quiser acompanhar o progresso da obra.
---

# Roadmap

O roadmap é o que a IA seguinte realmente executa. Se uma tarefa exige reler a conversa para ser entendida, ela está mal escrita. O formato abaixo vem de planos que foram implementados de ponta a ponta.

## Fases

- **F0 de fundação** pequena: repositório, estrutura de pastas, convenções, CI mínimo, teste de arquitetura. Evita que cada tarefa decida a estrutura de novo.
- **Primeiro fim-a-fim cedo** (esqueleto andando): o menor caminho que atravessa todos os motores/camadas com um único caso (um mercado, um tipo). Só depois alargue (mais mercados, mais telas). Isso expõe os erros de integração enquanto ainda são baratos; nos planos reais, quase todos os bugs graves apareceram aqui e não nos testes unitários.
- **Deploy e observabilidade antes do fim**, não depois: CI/CD e rastreio entram numa fase própria, antes de "polimento".
- Cada fase tem `objetivo`, `dependeDe` e `saida` (critérios verificáveis: "ticket de ponta a ponta termina CONCLUIDO no smoke", não "backend pronto").
- Fases independentes podem ir em paralelo (ondas); marque a dependência só onde existe.

## Tarefas autocontidas

```json
{ "id": "F3.2", "titulo": "Processor grava ordens e outbox na mesma transação",
  "descricao": "Consome ChunkParaProcessar, valida de novo, grava ordens + ordem_status inicial + outbox em 1 tx. Replay do mesmo chunk não duplica.",
  "contexto": "ordering", "estimativa": "M", "status": "pendente", "dependeDe": ["F3.1"],
  "criterioDePronto": ["teste de integração: o mesmo chunk 5x em paralelo gera N ordens, não 5N", "outbox publica 1 mensagem por ordem"],
  "artefatos": ["src/Contexts/Ordering/Application/Features/ProcessarChunk/", "tests/Ordering.Tests/ProcessarChunkTests.cs"] }
```

Regras de escrita:
- **Uma tarefa = um resultado verificável** em até ~1 dia de trabalho (`P` horas, `M` meio dia a 1 dia, `G` acima disso: divida).
- `descricao` diz **o quê e onde**, e cita as decisões/regras que a governam por id (`D07`, `R-12`) em vez de repetir texto.
- `criterioDePronto` em forma de teste ou comando observável. Se não dá para escrever, a tarefa é vaga.
- `contexto` aponta o contexto de domínio (o validador confere). `artefatos` são caminhos esperados, para a IA saber onde mexer.
- `dependeDe` com ids de tarefas (o validador reprova inexistentes e ciclos).
- Inclua tarefas de **teste, migração, seed e documentação** como tarefas de verdade, não notas de rodapé.
- **Feature em sistema existente**: marque `delta` (`novo`, `alterado`) e cite os arquivos existentes que serão tocados.

## Durante a obra

Atualize o JSON ao concluir: `status: "concluida"` e `evidencia` (commit, teste, captura). Rode `stats` para o progresso por fase. Registre o que o roadmap descobriu e não previa em `riscos` ou `perguntasAbertas`; o plano que não aprende com a obra apodrece.

## Riscos

Em `riscos[]`, severidade e mitigação concreta (ação, dono, quando). Os que se repetem: capacidade da máquina, dependência de terceiro sem sandbox, regra de negócio assumida, migração sem rollback, segredo exposto, escopo que cresce.

## Saída

`fases`, `riscos`, `perguntasAbertas`. Rode `validate` e `stats`. Depois, `ottoplan-audit`.

## Tarefas, propostas e rastreabilidade

Tarefa com `status: "proposta"` é candidata (vinda da auditoria, de pesquisa ou de segurança) e ainda não aceita: aparece na aba Tarefas, fora das ondas; o usuário a promove para `pendente`. Preencha `regras: ["R-01"]` em cada tarefa para ligar regra a tarefa; assim a aba Tarefas mostra regra sem tarefa e o validador avisa. A aba também calcula as **ondas** (o que roda em paralelo) a partir de `dependeDe`, então declare dependências reais e não deixe tudo em série.
