---
name: ottoplan-decisions
description: Transforma escolhas estruturais em decisões registráveis (estilo ADR) com opções, prós e contras, recomendação e impacto, e ajuda o usuário a responder. Use ao escolher stack, estilo de arquitetura, modelo de dados, política de erro, estratégia de deploy; quando o usuário pergunta "qual é melhor", "X ou Y", "o que você recomenda", "registrar decisão", "ADR"; e ao importar as respostas que o usuário deu no HTML do plano.
---

# Decisões

Uma decisão registrada evita que a mesma discussão volte na semana seguinte com outro nome. O formato obriga a comparar de verdade (2 ou mais opções, prós e contras) e a ter uma posição (recomendação), porque "depende" não ajuda quem está ocupado.

## O que vira decisão

Tudo que é caro de desfazer: linguagem e framework, banco, mensageria, monólito modular x serviços, modelagem de dados (ex.: ordem comum + extensões tipadas), política de erro (rejeitar o lote inteiro x aceitar as válidas), estratégia de deploy e rollback, observabilidade, onde vive o dado sensível, o que fica fora de escopo. Detalhe reversível a custo baixo não precisa de decisão; decida e siga.

## Como escrever cada uma

```json
{ "id": "D12", "titulo": "Política de erro no lote",
  "pergunta": "Uma linha inválida derruba o arquivo inteiro?",
  "opcoes": [
    { "nome": "Aceitar válidas e rejeitar inválidas", "vantagens": ["usuário avança", "crítica por linha"], "desvantagens": ["lote parcial exige tela de resultado"] },
    { "nome": "Tudo ou nada", "vantagens": ["simples"], "desvantagens": ["um erro trava 10 mil linhas"] } ],
  "recomendacao": "Aceitar válidas e rejeitar inválidas",
  "impacto": "muda o modelo do ticket (status PARCIAL) e a tela de resultado",
  "status": "aberta", "fonte": "recomendacao" }
```

- **Opções reais.** Se só existe uma opção, é restrição, não decisão: vá para `contexto.restricoes`.
- **Prós e contras específicos** do projeto (custo na VPS de 3,8 GB, equipe de uma pessoa), não genéricos.
- **Recomendação sempre**, com o motivo no `impacto` ou na própria opção.
- **Agrupe e priorize**: apresente primeiro as que bloqueiam o resto (stack, modelagem), depois as de detalhe.

## Capturar a resposta

Duas vias, as duas chegam ao mesmo JSON:

1. **Na conversa**: use a ferramenta de perguntas com as opções; grave `status: "decidida"`, `decisao: <texto>`, `fonte: "usuario"` (ou `"recomendacao"` se ele aceitou a sua).
2. **No HTML**: a aba "Decisões" tem caixas de texto e status por decisão; o botão "Baixar plano atualizado" gera o JSON já com as respostas, e "Exportar só as respostas" / "Importar respostas" movem só isso. Se o usuário colar um objeto de respostas na conversa (chave = id ou número, valor = texto), aplique no JSON: preencha `decisao`, marque `decidida`, `fonte: "usuario"`.

As respostas do HTML ficam no `localStorage` do navegador do usuário; o assistente não as vê até ele baixar o JSON ou colar. Diga isso uma vez, porque já causou confusão.

## Depois da resposta

- Reflita a decisão onde ela produz efeito: `stack`, `dominio`, `dados`, diagramas, tarefas. Uma decisão que não altera nada no plano é sinal de que ela não era uma decisão ou de que o plano ficou desatualizado.
- Se uma resposta contradiz uma regra ou outra decisão, aponte o conflito antes de seguir. Não reverta em silêncio nem ignore.
- Decisão aceita a partir de uma suposição sua, que depois muda, vira `status: "revisar"`.
- Quando restar `aberta` sem recomendação, o validador avisa: complete antes de entregar.
