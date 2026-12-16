---
name: ottoplan-discovery
description: Entrevista guiada para levantar o que é preciso antes de planejar: problema, atores, stack, restrições, fluxos principais, regras de negócio e fontes, sempre com recomendação própria para o usuário só corrigir. Use no início de qualquer plano, quando o pedido está vago ("quero um portal de...", "preciso de uma plataforma que..."), ou quando o usuário diz "me faça as perguntas certas", "levante requisitos", "validar regra de negócio", "o que falta definir".
---

# Descoberta

O objetivo é encher `meta`, `contexto`, `stack`, `regras` e `perguntasAbertas` do `ottoplan.json` com o mínimo de perguntas. Quem responde é uma pessoa ocupada: cada pergunta chega com a sua recomendação, e ela só confirma ou corrige. Isso também descobre, cedo, o que ela ainda não decidiu.

## Antes de perguntar

Extraia tudo que já existe: a conversa, documentos que o usuário citou, o repositório (se for feature), planos anteriores. Pergunte só o que falta. Se o pedido cita um documento ou pasta, leia antes.

## Deep Research (Inteligência de Domínio)

Antes de fechar o escopo ou propor decisões, execute uma rodada de **Deep Research** sempre que houver domínio regulado, APIs externas ou concorrentes/ferramentas de mercado:
- **Fontes locais:** busque repositórios irmãos, wikis, PDFs/MDs de documentação e planos anteriores no workspace.
- **Fontes externas (web):** pesquise documentação oficial de APIs, normas regulatórias vigentes (ex.: CVM, BACEN, ANBIMA), limites, formatos de arquivo e *gotchas* de produção (auth, webhooks, idempotência, rate limits).
- **Registro obrigatório:** toda descoberta factual entra em `contexto.fontes` e alimenta `regras` (com `origem: "fato"`), `riscos` e `decisoes` com trade-offs reais.

## Roteiro (adapte; pule o que já está claro)

Faça no máximo 4 a 6 perguntas por rodada, agrupadas, e use a ferramenta de perguntas com opções quando houver escolha fechada.

1. **Tipo e escopo**: sistema novo, feature, migração? Primeira entrega (o menor fim-a-fim útil)? O que fica de fora?
2. **Problema e atores**: quem usa, o que quer fazer, o que dói hoje. Um ator por linha, com objetivo.
3. **Fluxo principal**: peça o caminho feliz passo a passo e os 2 ou 3 desvios mais importantes (erro, duplicidade, cancelamento). Isso vira o diagrama de sequência.
4. **Stack**: front, back, banco, mensageria, infra, CI. Para cada camada ainda aberta, ofereça 2 opções com a sua recomendação e o motivo. Considere o que o usuário já opera (não proponha um cluster novo se ele já tem um).
5. **Restrições**: prazo, orçamento, máquina onde vai rodar (RAM, CPU), compliance, equipe, o que não pode mudar.
6. **Dados e volume**: o que é guardado, quanto por dia, por quanto tempo, o que é sensível.
7. **Integrações**: sistemas externos, protocolos, ambientes (há sandbox? será simulado?).
8. **Qualidade**: o que não pode falhar (consistência, idempotência, auditoria, latência), como se observa, quem acessa o quê.
9. **Segurança e acesso**: autenticação, papéis, exposição pública, segredos (diga onde vivem, nunca o valor).

## Validação de negócio

Regras de domínio são o ponto onde planos mais mentem. Para cada regra que entra em `regras`:

- Pergunte a fonte. Se a pessoa cita norma, documento ou sistema, registre em `contexto.fontes` e use `origem: "fato"` com `fonte`.
- Se você mesmo a deduziu (de uma pesquisa, de um padrão do mercado), use `origem: "inferencia"` ou `"assumida"` e diga na resposta: "isso é suposição minha, precisa de revisão de quem opera".
- Se nem você sabe, `origem: "nao-confirmada"` e crie uma `perguntasAbertas` com a sua recomendação.
- Escreva a forma testável em `ears` ("QUANDO ..., O SISTEMA DEVE ...") e 1 a 2 exemplos em `aceite`. Uma regra sem exemplo de entrada e saída não é testável.

Se faltar conhecimento de domínio, pesquise em fontes primárias (norma, documentação oficial) e cite. Quando a busca não achar nada público, registre a lacuna como `perguntasAbertas`, não como regra.

## Saída desta etapa

`meta` e `contexto` preenchidos, `stack` com o que já foi escolhido, `regras` com origem em todas, e `perguntasAbertas` com o que ficou. Rode `validate` e mostre ao usuário os avisos como a lista de pendências. Em seguida, siga para `ottoplan-decisions` com o que for escolha estrutural.
