---
name: ottoplan-render
description: Valida, renderiza e confere o plano: roda o validador do ottoplan.json, gera o HTML interativo, abre no navegador para checar que todas as abas e diagramas renderizam, importa respostas do usuário e mostra o progresso. Use quando o usuário pedir "gerar o HTML do plano", "validar o JSON", "atualizar o plano com minhas respostas", "mostrar o progresso", "o diagrama não renderiza", ou ao final de qualquer etapa do OttoPlan.
---

# Validar e renderizar

O JSON é a fonte da verdade; o HTML é derivado. Nunca edite o HTML à mão: a próxima renderização apaga a mudança.

## Comandos

```bash
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs validate <plano>/ottoplan.json   # exit 1 se houver erro
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs render   <plano>/ottoplan.json [--out outro.html] [--force]
node ${CLAUDE_PLUGIN_ROOT}/scripts/ottoplan.mjs stats    <plano>/ottoplan.json
```

`render` valida antes e se recusa a gerar com erros (use `--force` só para inspecionar um plano em construção). O HTML é um arquivo único, sem build; abre por duplo clique. O Mermaid vem de CDN: sem internet, os diagramas aparecem como código-fonte.

## Conferir de verdade

Validar o JSON não prova que o HTML funciona. Depois de renderizar:
1. Abra o arquivo (`file://`) em um navegador controlável e passe por **todas as abas**. Ferramentas de navegador que bloqueiam `file://` podem precisar de um servidor estático local temporário (`python -m http.server <porta>` numa pasta só do plano; encerre apenas o processo que você abriu).
2. Procure blocos vermelhos de diagrama ("Erro de sintaxe") e mensagens no console. Corrija o `mermaid` no JSON e renderize de novo.
3. Cheque que a aba de decisões salva a resposta (recarregue a página e veja que permanece) e que "Baixar plano atualizado" gera um JSON válido (passe-o por `validate`).
4. Tire uma captura de tela das abas principais e mostre ao usuário o que foi conferido e o que não foi.

## Aplicar as respostas do usuário

As respostas dadas no HTML ficam no `localStorage` do navegador dele. Há três caminhos para chegar ao JSON:
- ele clica **Baixar plano atualizado** e você substitui o `ottoplan.json` pelo arquivo baixado (compare antes com `git diff` ou diff para não perder edição sua);
- ele clica **Exportar só as respostas** e você mescla `decisoes` e `perguntas` pelos ids;
- ele cola as respostas na conversa e você as grava (`decisao`, `status: "decidida"`, `fonte: "usuario"`).

Depois de aplicar, rode `validate`, ajuste o plano onde a decisão produz efeito (stack, dados, tarefas) e renderize de novo. Aumente `meta.versao` (0.1, 0.2, ...) a cada rodada que o usuário revisa.

## Progresso

`stats` imprime tarefas por status, progresso por fase, decisões e itens de auditoria em aberto. Use para responder "em que pé estamos" sem reler o plano.

## Se o renderizador não cobre algo

O `assets/template.html` é um arquivo só, em JavaScript puro. Para uma seção nova: acrescente um `sec('id', 'Rótulo', () => <tem dados?>, () => <html>)` no template, mantenha o campo opcional no schema e documente em `references/formato.md`. Não crie um segundo renderizador.

## Comandos de ciclo de vida

`task <plano> <id> <status> [--evidencia txt]` grava o status de uma tarefa; `apply <plano> respostas.json` aplica as respostas exportadas do HTML (decisões e perguntas); `agent <plano>` gera `ottoplan.agente.json`; `export <plano> tasks|openspec|adr|structurizr` gera as pontes (veja `ottoplan-integrations`). Prefira estes a editar o JSON à mão.
