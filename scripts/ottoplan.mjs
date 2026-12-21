#!/usr/bin/env node
// OttoPlan CLI — sem dependências. Node >= 18.
//   node ottoplan.mjs init <pasta>            cria <pasta>/ottoplan.json a partir do esqueleto
//   node ottoplan.mjs validate <plano.json>   valida estrutura e referências cruzadas (exit 1 se houver erro)
//   node ottoplan.mjs render <plano.json> [--out plano.html] [--force]   valida e gera o HTML interativo
//   node ottoplan.mjs stats <plano.json>      progresso do roadmap
//   node ottoplan.mjs import <plano-v1.json>  converte o formato v1 antigo
//   node ottoplan.mjs export <plano.json> tasks|openspec|adr|structurizr [--out pasta]
//   node ottoplan.mjs agent <plano.json>      visão compacta para agentes (próximas tarefas prontas)
//   node ottoplan.mjs task <plano.json> <id> <status> [--evidencia txt]   fecha o laço
//   node ottoplan.mjs apply <plano.json> <respostas.json>   aplica as respostas exportadas pelo HTML
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ENUM = {
  tipo: ['sistema', 'feature', 'migracao', 'auditoria'],
  fonteDecisao: ['usuario', 'recomendacao', 'proposta'],
  statusDecisao: ['aberta', 'decidida', 'revisar'],
  origemRegra: ['fato', 'inferencia', 'assumida', 'nao-confirmada'],
  estimativa: ['P', 'M', 'G'],
  statusTarefa: ['proposta', 'pendente', 'em_andamento', 'concluida', 'bloqueada'],
  severidadeRisco: ['baixa', 'media', 'alta', 'critica'],
  severidadeAuditoria: ['MUST', 'SHOULD', 'NICE'],
  statusAuditoria: ['aberto', 'resolvido', 'aceito'],
  tipoDiagrama: ['macro', 'contexto', 'container', 'componente', 'sequencia', 'micro', 'estados', 'fluxo', 'implantacao', 'er', 'outro'],
  delta: ['novo', 'alterado', 'removido', 'existente'],
  tipoDependencia: ['sincrono', 'assincrono', 'compartilhado'],
  verbosidade: ['detalhada', 'objetiva'],
  escopo: ['mvp', 'sistema', 'feature', 'migracao'],
  confianca: ['alta', 'media', 'baixa'],
  statusOwasp: ['aberto', 'mitigado', 'aceito'],
  statusPattern: ['recomendado', 'adotado', 'opcional', 'descartado'],
};
const MERMAID_INICIO = /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(-v2)?|erDiagram|journey|gantt|pie|mindmap|timeline|gitGraph|C4Context|C4Container|C4Component|C4Dynamic|C4Deployment|quadrantChart|requirementDiagram|block-beta|architecture-beta|sankey-beta|xychart-beta)\b/;

const ler = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const arr = (v) => (Array.isArray(v) ? v : []);

export function validar(p) {
  const erros = [], avisos = [];
  const E = (m) => erros.push(m), W = (m) => avisos.push(m);
  const obrig = (obj, campos, onde) => campos.forEach((c) => { if (obj?.[c] == null || obj[c] === '') E(`${onde}: campo obrigatório ausente "${c}"`); });
  const enumOk = (v, lista, onde) => { if (v != null && !lista.includes(v)) E(`${onde}: valor "${v}" inválido (use ${lista.join(' | ')})`); };
  const ids = (lista, onde) => {
    const s = new Set();
    arr(lista).forEach((x, i) => {
      if (!x?.id) return E(`${onde}[${i}]: sem "id"`);
      if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(x.id)) E(`${onde}: id "${x.id}" com caracteres inválidos`);
      if (s.has(x.id)) E(`${onde}: id duplicado "${x.id}"`);
      s.add(x.id);
    });
    return s;
  };

  if (p.schemaVersion !== '1.0') E('schemaVersion deve ser "1.0"');
  obrig(p.meta, ['id', 'nome', 'tipo'], 'meta');
  enumOk(p.meta?.tipo, ENUM.tipo, 'meta.tipo');
  const tipo = p.meta?.tipo ?? 'sistema';
  obrig(p.contexto, ['problema'], 'contexto');
  for (const k of ['decisoes', 'fases', 'riscos']) if (!Array.isArray(p[k])) E(`"${k}" deve ser uma lista (pode ser vazia)`);

  // decisões
  const dec = ids(p.decisoes, 'decisoes');
  arr(p.decisoes).forEach((d) => {
    obrig(d, ['titulo'], `decisoes.${d.id}`);
    enumOk(d.status, ENUM.statusDecisao, `decisoes.${d.id}.status`);
    enumOk(d.fonte, ENUM.fonteDecisao, `decisoes.${d.id}.fonte`);
    if (d.status === 'decidida' && !d.decisao) E(`decisoes.${d.id}: status "decidida" exige o campo "decisao"`);
    if (d.status !== 'decidida' && !d.recomendacao) W(`decisoes.${d.id}: decisão aberta sem "recomendacao" (quem decide precisa de uma sugestão)`);
    if (arr(d.opcoes).length < 2 && d.status !== 'decidida') W(`decisoes.${d.id}: menos de 2 opções`);
  });

  // regras
  ids(p.regras, 'regras');
  arr(p.regras).forEach((r) => {
    obrig(r, ['enunciado', 'origem'], `regras.${r.id}`);
    enumOk(r.origem, ENUM.origemRegra, `regras.${r.id}.origem`);
    enumOk(r.delta, ENUM.delta, `regras.${r.id}.delta`);
    if (r.origem === 'fato' && !r.fonte) E(`regras.${r.id}: "fato" sem "fonte" (cite a fonte ou rebaixe para inferencia)`);
  });

  // domínio
  const ctx = ids(p.dominio?.contextos, 'dominio.contextos');
  arr(p.dominio?.contextos).forEach((c) => {
    obrig(c, ['nome', 'descricao'], `dominio.contextos.${c.id}`);
    arr(c.depende).forEach((d) => {
      enumOk(d.tipo, ENUM.tipoDependencia, `dominio.contextos.${c.id}.depende`);
      if (!ctx.has(d.id)) E(`dominio.contextos.${c.id}: depende de "${d.id}" que não existe`);
    });
  });
  arr(p.dominio?.agregados).forEach((a) => { if (a.contexto && !ctx.has(a.contexto)) E(`dominio.agregados "${a.nome}": contexto "${a.contexto}" inexistente`); });

  // dados
  const ent = ids(p.dados?.entidades, 'dados.entidades');
  const col = new Map();
  arr(p.dados?.entidades).forEach((e) => {
    obrig(e, ['nome'], `dados.entidades.${e.id}`);
    if (e.contexto && !ctx.has(e.contexto)) E(`dados.entidades.${e.id}: contexto "${e.contexto}" inexistente`);
    enumOk(e.delta, ENUM.delta, `dados.entidades.${e.id}.delta`);
    col.set(e.id, new Set(arr(e.colunas).map((c) => c.nome)));
    if (!arr(e.colunas).length) W(`dados.entidades.${e.id}: sem colunas`);
    if (arr(e.colunas).length && !arr(e.colunas).some((c) => c.pk)) W(`dados.entidades.${e.id}: sem coluna pk`);
  });
  arr(p.dados?.entidades).forEach((e) => arr(e.colunas).forEach((c) => {
    if (!c.fk) return;
    const [alvo, campo] = String(c.fk).split('.');
    if (!ent.has(alvo)) E(`dados.entidades.${e.id}.${c.nome}: fk para entidade inexistente "${alvo}"`);
    else if (campo && !col.get(alvo).has(campo)) E(`dados.entidades.${e.id}.${c.nome}: fk para coluna inexistente "${c.fk}"`);
  }));
  arr(p.dados?.relacoes).forEach((r, i) => {
    if (!ent.has(r.de) || !ent.has(r.para)) E(`dados.relacoes[${i}]: "${r.de}" -> "${r.para}" referencia entidade inexistente`);
    if (!['1:1', '1:N', 'N:M'].includes(r.cardinalidade)) E(`dados.relacoes[${i}]: cardinalidade deve ser 1:1, 1:N ou N:M`);
  });
  arr(p.dados?.estados).forEach((m) => {
    const nomes = new Set(arr(m.estados).map((s) => s.nome));
    if (nomes.size < 2) W(`dados.estados.${m.id}: máquina de estados com menos de 2 estados`);
    arr(m.transicoes).forEach((t) => { if (!nomes.has(t.de) || !nomes.has(t.para)) E(`dados.estados.${m.id}: transição ${t.de} -> ${t.para} usa estado inexistente`); });
  });

  // diagramas
  ids(p.diagramas, 'diagramas');
  arr(p.diagramas).forEach((d) => {
    obrig(d, ['titulo', 'tipo', 'mermaid'], `diagramas.${d.id}`);
    enumOk(d.tipo, ENUM.tipoDiagrama, `diagramas.${d.id}.tipo`);
    const m = String(d.mermaid ?? '').trim();
    if (!m) return;
    if (!MERMAID_INICIO.test(m)) E(`diagramas.${d.id}: o mermaid deve começar por um tipo conhecido (flowchart, sequenceDiagram, ...)`);
    if (/^sequenceDiagram/.test(m) && m.split('\n').some((l) => /:.*;/.test(l))) E(`diagramas.${d.id}: ";" dentro de mensagem de sequência quebra o Mermaid (troque por vírgula ou "e")`);
    if (/\t/.test(m)) W(`diagramas.${d.id}: tabulação no mermaid; prefira espaços`);
  });

  // roadmap
  const fases = ids(p.fases, 'fases');
  const tarefas = new Map();
  arr(p.fases).forEach((f) => {
    obrig(f, ['titulo', 'objetivo'], `fases.${f.id}`);
    if (!arr(f.saida).length) W(`fases.${f.id}: sem critérios de saída ("saida")`);
    arr(f.dependeDe).forEach((d) => { if (!fases.has(d)) E(`fases.${f.id}: dependeDe "${d}" inexistente`); });
    arr(f.tarefas).forEach((t) => {
      if (!t?.id) return E(`fases.${f.id}: tarefa sem id`);
      if (tarefas.has(t.id)) E(`tarefas: id duplicado "${t.id}"`);
      tarefas.set(t.id, t);
      obrig(t, ['titulo', 'status'], `tarefa ${t.id}`);
      enumOk(t.status, ENUM.statusTarefa, `tarefa ${t.id}.status`);
      enumOk(t.estimativa, ENUM.estimativa, `tarefa ${t.id}.estimativa`);
      enumOk(t.delta, ENUM.delta, `tarefa ${t.id}.delta`);
      if (!arr(t.criterioDePronto).length) W(`tarefa ${t.id}: sem criterioDePronto (a IA não saberá quando parar)`);
      if (t.contexto && ctx.size && !ctx.has(t.contexto)) E(`tarefa ${t.id}: contexto "${t.contexto}" inexistente em dominio.contextos`);
      if (t.status === 'concluida' && !t.evidencia) W(`tarefa ${t.id}: concluída sem "evidencia"`);
    });
  });
  arr(p.fases).forEach((f) => arr(f.tarefas).forEach((t) => arr(t.dependeDe).forEach((d) => { if (!tarefas.has(d)) E(`tarefa ${t.id}: dependeDe "${d}" inexistente`); })));
  // rastreabilidade (opt-in: só cobra quando alguma tarefa já declara "regras")
  const regraIds = new Set(arr(p.regras).map((r) => r.id)), cobertas = new Set();
  tarefas.forEach((t) => arr(t.regras).forEach((r) => { cobertas.add(r); if (!regraIds.has(r)) E(`tarefa ${t.id}: regra "${r}" inexistente`); }));
  if (cobertas.size) arr(p.regras).forEach((r) => { if (!cobertas.has(r.id)) W(`regras.${r.id}: nenhuma tarefa a implementa (use "regras" na tarefa)`); });
  const ciclo = (grafo, nome) => {
    const cor = new Map();
    const visita = (n, trilha) => {
      if (cor.get(n) === 2) return;
      if (cor.get(n) === 1) return E(`${nome}: ciclo de dependência (${[...trilha, n].join(' -> ')})`);
      cor.set(n, 1);
      for (const m of grafo.get(n) ?? []) visita(m, [...trilha, n]);
      cor.set(n, 2);
    };
    [...grafo.keys()].forEach((n) => visita(n, []));
  };
  ciclo(new Map(arr(p.fases).map((f) => [f.id, arr(f.dependeDe)])), 'fases');
  ciclo(new Map([...tarefas].map(([id, t]) => [id, arr(t.dependeDe)])), 'tarefas');

  // riscos, perguntas, auditoria
  ids(p.riscos, 'riscos');
  arr(p.riscos).forEach((r) => { obrig(r, ['titulo', 'severidade'], `riscos.${r.id}`); enumOk(r.severidade, ENUM.severidadeRisco, `riscos.${r.id}.severidade`); if (!r.mitigacao) W(`riscos.${r.id}: sem mitigacao`); });
  ids(p.perguntasAbertas, 'perguntasAbertas');
  ids(p.auditoria?.itens, 'auditoria.itens');
  arr(p.auditoria?.itens).forEach((a) => { obrig(a, ['achado', 'severidade'], `auditoria.${a.id}`); enumOk(a.severidade, ENUM.severidadeAuditoria, `auditoria.${a.id}.severidade`); enumOk(a.status, ENUM.statusAuditoria, `auditoria.${a.id}.status`); });

  // verbosidade, pesquisa, organização, engenharia, segurança (todos opcionais)
  enumOk(p.meta?.verbosidade, ENUM.verbosidade, 'meta.verbosidade'); enumOk(p.meta?.escopo, ENUM.escopo, 'meta.escopo');
  const fontes = ids(p.contexto?.fontes, 'contexto.fontes');
  arr(p.contexto?.fontes).forEach((f) => { if (f.url && !/^https?:\/\//i.test(f.url)) E(`contexto.fontes.${f.id}: url deve começar por http:// ou https://`); });
  const fonteOk = (f) => !f || fontes.has(f) || /^https?:\/\//.test(f);
  ids(p.pesquisa?.achados, 'pesquisa.achados'); ids(p.pesquisa?.benchmarks, 'pesquisa.benchmarks');
  [...arr(p.pesquisa?.achados), ...arr(p.pesquisa?.benchmarks)].forEach((x) => {
    enumOk(x.confianca, ENUM.confianca, `pesquisa.${x.id}.confianca`);
    if (!x.fonte) W(`pesquisa.${x.id}: sem "fonte"`); else if (!fonteOk(x.fonte)) E(`pesquisa.${x.id}: fonte "${x.fonte}" não é URL nem id de contexto.fontes`);
  });
  const escolha = (d, onde) => {
    if (!d) return;
    if (d.escolha) enumOk(d.fonte, ENUM.fonteDecisao, `${onde}.fonte`);
    else if (arr(d.opcoes).length < 2) W(`${onde}: sem escolha e com menos de 2 opções (mostre as alternativas ao desenvolvedor)`);
    else if (!d.recomendacao) W(`${onde}: sem escolha e sem "recomendacao"`);
    if (d.escolha && arr(d.opcoes).length && !arr(d.opcoes).some((o) => o.nome === d.escolha)) W(`${onde}: "escolha" não está entre as opcoes`);
  };
  escolha(p.organizacao, 'organizacao'); escolha(p.engenharia?.estilo, 'engenharia.estilo'); escolha(p.engenharia?.padrao, 'engenharia.padrao');
  ids(p.engenharia?.patterns, 'engenharia.patterns');
  arr(p.engenharia?.patterns).forEach((x) => { obrig(x, ['nome', 'problema'], `engenharia.patterns.${x.id}`); enumOk(x.status, ENUM.statusPattern, `engenharia.patterns.${x.id}.status`); });
  ids(p.seguranca?.owasp, 'seguranca.owasp');
  arr(p.seguranca?.owasp).forEach((x) => {
    obrig(x, ['categoria'], `seguranca.owasp.${x.id}`); enumOk(x.status, ENUM.statusOwasp, `seguranca.owasp.${x.id}.status`);
    if (x.aplica !== false && !x.controle) W(`seguranca.owasp.${x.id}: risco aplicável sem "controle"`);
    if (x.aplica !== false && x.controle && !x.verificacao) W(`seguranca.owasp.${x.id}: controle sem "verificacao" (teste ou checagem)`);
    if (x.aplica === false && !x.risco) W(`seguranca.owasp.${x.id}: "aplica": false precisa de justificativa em "risco"`);
  });

  // completude por tipo (avisos, não erros: o plano pode estar em construção)
  if (tipo === 'sistema') {
    if (!arr(p.regras).length) W('sem "regras" de negócio (cada uma com origem: fato | inferencia | assumida | nao-confirmada)');
    if (!ctx.size) W('sem "dominio.contextos"');
    if (!ent.size) W('sem "dados.entidades" (DER)');
    if (!p.arquitetura?.togaf) W('sem "arquitetura.togaf"');
    if (!arr(p.arquitetura?.garantias).length) W('sem "arquitetura.garantias" (idempotência, observabilidade, segurança...)');
    if (!arr(p.verificacao?.suites).length) W('sem "verificacao.suites"');
    if (!p.organizacao) W('sem "organizacao" (monorepo, multirepo ou híbrido, com os ganhos de cada um)');
    if (!p.engenharia) W('sem "engenharia" (estilo, padrão arquitetural, patterns e princípios)');
    if (!p.seguranca) W('sem "seguranca" (mapeamento OWASP Top 10 e nível ASVS)');
    else if (arr(p.seguranca.owasp).length < 10) W('seguranca.owasp cobre menos de 10 categorias (as que não se aplicam entram com "aplica": false e justificativa)');
  }
  if (tipo === 'feature' && !p.meta?.baseExistente) W('plano de feature sem "meta.baseExistente" (descreva o sistema que já existe)');
  const dg = arr(p.diagramas);
  if (tipo !== 'auditoria' && !dg.some((d) => d.tipo === 'sequencia')) W('nenhum diagrama de sequência');
  if (tipo !== 'auditoria' && !dg.some((d) => ['macro', 'contexto', 'container'].includes(d.tipo))) W('nenhum diagrama macro/contexto/container');
  const marcadores = JSON.stringify(p).match(/\[A_CONFIRMAR\]/g)?.length ?? 0;
  if (marcadores) W(`${marcadores} marcador(es) [A_CONFIRMAR] ainda no texto`);
  if (!arr(p.perguntasAbertas).length && arr(p.decisoes).some((d) => d.status === 'aberta')) W('há decisões abertas; confira se não deveriam virar perguntasAbertas');

  return { erros, avisos };
}

export function estatisticas(p) {
  const t = arr(p.fases).flatMap((f) => arr(f.tarefas));
  const por = (s) => t.filter((x) => x.status === s).length;
  return {
    tarefas: t.length, concluidas: por('concluida'), emAndamento: por('em_andamento'), pendentes: por('pendente'), bloqueadas: por('bloqueada'),
    progressoPct: t.length ? Math.round((por('concluida') / t.length) * 100) : 0,
    fases: arr(p.fases).map((f) => ({ id: f.id, titulo: f.titulo, tarefas: arr(f.tarefas).length, concluidas: arr(f.tarefas).filter((x) => x.status === 'concluida').length })),
    decisoesAbertas: arr(p.decisoes).filter((d) => d.status !== 'decidida').length,
    auditoriaAberta: arr(p.auditoria?.itens).filter((a) => (a.status ?? 'aberto') === 'aberto').length,
  };
}

export function gerarHtml(p) {
  const modelo = readFileSync(join(RAIZ, 'assets', 'template.html'), 'utf8');
  const json = JSON.stringify(p).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));
  return modelo.replace('__TITULO__', String(p.meta?.nome ?? 'Plano').replace(/[<>&"]/g, '')).replace('__PLANO_JSON__', () => json);
}


// Converte o "Plano estruturado Otto v1.0" (formato antigo) para o formato OttoPlan.
export function importarV1(v1) {
  const pr = v1.projeto ?? {};
  const slug = String(pr.nome ?? 'plano').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const sev = { baixa: 'baixa', media: 'media', média: 'media', alta: 'alta', critica: 'critica', crítica: 'critica' };
  return {
    schemaVersion: '1.0',
    meta: { id: slug, nome: pr.nome, descricao: pr.descricao, tipo: 'sistema', estado: pr.estado, versao: '1.0', geradoEm: v1.geradoEm },
    contexto: { problema: pr.descricao ?? '' },
    stack: pr.stack ?? {},
    decisoes: arr(pr.decisoes).map((d) => ({ id: d.id, titulo: d.titulo, decisao: d.decisao, observacao: d.observacao, status: 'decidida',
      fonte: d.fonte === 'usuario' ? 'usuario' : d.fonte === 'proposta' ? 'proposta' : 'recomendacao' })),
    dominio: { contextos: arr(v1.contextos).map((c) => ({ id: c.id, nome: c.nome, descricao: c.descricao, responsabilidades: c.responsabilidades, estado: c.estado })) },
    interfaces: arr(v1.mcpTools).map((t) => ({ nome: t.nome, tipo: 'mcp', contexto: t.contexto, descricao: `${t.descricao ?? ''}${t.somenteLeitura ? ' (somente leitura)' : ''}`, entrada: typeof t.entrada === 'string' ? t.entrada : JSON.stringify(t.entrada ?? ''), saida: typeof t.saida === 'string' ? t.saida : JSON.stringify(t.saida ?? '') })),
    fases: arr(v1.fases),
    riscos: arr(v1.riscos).map((r) => ({ id: r.id, titulo: r.titulo, descricao: r.descricao, severidade: sev[String(r.severidade).toLowerCase()] ?? 'media', mitigacao: r.mitigacao })),
    perguntasAbertas: arr(v1.perguntasAbertas),
    diagramas: [], verificacao: { gates: [], suites: [] },
  };
}

// ---------- ondas, exportações e visão para agentes ----------
const slug = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
const todasTarefas = (p) => arr(p.fases).flatMap((f) => arr(f.tarefas).map((t) => ({ ...t, fase: f.id })));

// Onda = 1 + a maior onda das dependências; tarefas da mesma onda podem rodar em paralelo.
export function ondas(p) {
  const por = new Map(todasTarefas(p).map((t) => [t.id, t])), memo = new Map();
  const nivel = (t, vis = new Set()) => {
    if (memo.has(t.id)) return memo.get(t.id);
    if (vis.has(t.id)) return 1; // ciclo: o validador já reporta
    vis.add(t.id);
    const n = 1 + Math.max(0, ...arr(t.dependeDe).map((d) => (por.has(d) ? nivel(por.get(d), vis) : 0)));
    memo.set(t.id, n); return n;
  };
  return new Map([...por.values()].map((t) => [t.id, nivel(t)]));
}

// Visão compacta para agentes: só o que decide e o que fazer agora, com as regras já resolvidas na tarefa.
export function agente(p) {
  const regras = new Map(arr(p.regras).map((r) => [r.id, r])), onda = ondas(p), ts = todasTarefas(p);
  const feita = new Set(ts.filter((t) => t.status === 'concluida').map((t) => t.id));
  const pronta = (t) => ['pendente', 'em_andamento'].includes(t.status ?? 'pendente') && arr(t.dependeDe).every((d) => feita.has(d));
  const resumo = (t) => ({
    id: t.id, titulo: t.titulo, fase: t.fase, onda: onda.get(t.id), contexto: t.contexto, descricao: t.descricao,
    regras: arr(t.regras).map((id) => ({ id, enunciado: regras.get(id)?.enunciado, aceite: regras.get(id)?.aceite })),
    criterioDePronto: t.criterioDePronto, artefatos: t.artefatos, dependeDe: t.dependeDe,
  });
  return {
    leiaPrimeiro: 'Execute só "proximas". Ao terminar: node ottoplan.mjs task <plano.json> <id> concluida --evidencia "<teste/commit>". Não decida o que está em "decisoesAbertas": pergunte.',
    projeto: { id: p.meta?.id, nome: p.meta?.nome, tipo: p.meta?.tipo, verbosidade: p.meta?.verbosidade },
    principios: arr(p.contexto?.principios).map((x) => `${x.titulo}: ${x.texto}`),
    restricoes: arr(p.contexto?.restricoes),
    stack: p.stack,
    decisoes: Object.fromEntries(arr(p.decisoes).filter((d) => d.status === 'decidida').map((d) => [d.id, `${d.titulo}: ${d.decisao}`])),
    decisoesAbertas: arr(p.decisoes).filter((d) => d.status !== 'decidida').map((d) => ({ id: d.id, pergunta: d.pergunta ?? d.titulo, recomendacao: d.recomendacao })),
    seguranca: arr(p.seguranca?.criticos),
    proximas: ts.filter(pronta).map(resumo),
    bloqueadas: ts.filter((t) => t.status === 'bloqueada').map((t) => ({ id: t.id, titulo: t.titulo })),
    propostas: ts.filter((t) => t.status === 'proposta').map((t) => ({ id: t.id, titulo: t.titulo })),
    progresso: estatisticas(p),
  };
}

export function marcar(p, id, status, evidencia) {
  if (!ENUM.statusTarefa.includes(status)) throw new Error(`status inválido "${status}" (use ${ENUM.statusTarefa.join(' | ')})`);
  const t = arr(p.fases).flatMap((f) => arr(f.tarefas)).find((x) => x.id === id);
  if (!t) throw new Error(`tarefa "${id}" não existe`);
  t.status = status; if (evidencia) t.evidencia = evidencia;
  return t;
}

// Aplica o respostas.json exportado pelo HTML (decisoes e perguntas por id).
export function aplicar(p, r) {
  let n = 0;
  for (const [id, v] of Object.entries(r.decisoes ?? {})) {
    const d = arr(p.decisoes).find((x) => x.id === id); if (!d) continue;
    if (v.decisao != null) { d.decisao = v.decisao; d.status = 'decidida'; d.fonte = 'usuario'; n++; }
    if (v.observacao != null) d.observacao = v.observacao;
    if (v.status) d.status = v.status;
  }
  for (const [id, v] of Object.entries(r.perguntas ?? {})) {
    const q = arr(p.perguntasAbertas).find((x) => x.id === id);
    if (q && v.resposta != null) { q.resposta = v.resposta; n++; }
  }
  return n;
}

// Retorna { caminhoRelativo: texto }.
export function exportar(p, formato) {
  const nome = p.meta?.nome ?? 'Plano', ts = todasTarefas(p), onda = ondas(p), L = (...x) => x.join('\n') + '\n';
  const tamanhoOnda = (f, t) => ts.filter((x) => x.fase === f && onda.get(x.id) === onda.get(t.id)).length;
  const lista = (t, paralelo) => `- [${t.status === 'concluida' ? 'x' : ' '}] ${t.id}${paralelo && tamanhoOnda(t.fase, t) > 1 ? ' [P]' : ''}${t.contexto ? ` [${t.contexto}]` : ''} ${t.titulo}${t.descricao ? ` — ${t.descricao}` : ''}${arr(t.dependeDe).length ? ` (depende de ${t.dependeDe.join(', ')})` : ''}${arr(t.criterioDePronto).length ? ` · pronto quando: ${t.criterioDePronto.join('; ')}` : ''}`;
  const porFase = (paralelo) => arr(p.fases).map((f) => L(`## ${f.id}: ${f.titulo}`, '', f.objetivo ?? '', '', ...ts.filter((t) => t.fase === f.id).map((t) => lista(t, paralelo)))).join('\n');
  if (formato === 'tasks') return { 'tasks.md': L(`# Tasks: ${nome}`, '', '`[P]` = pode rodar em paralelo na fase.', '') + '\n' + porFase(true) };
  if (formato === 'openspec') {
    const base = `openspec/changes/${p.meta?.id ?? slug(nome)}`;
    const grupos = { ADDED: [], MODIFIED: [], REMOVED: [] };
    arr(p.regras).forEach((r) => grupos[{ alterado: 'MODIFIED', removido: 'REMOVED' }[r.delta] ?? 'ADDED'].push(r));
    const spec = Object.entries(grupos).filter(([, l]) => l.length).map(([k, l]) => L(`## ${k} Requirements`, '', ...l.map((r) => L(`### Requirement: ${r.id} ${r.area ?? ''}`.trim(), '', r.ears ?? r.enunciado, '', ...arr(r.aceite).map((a) => `#### Scenario: ${a}\n`))))).join('\n');
    return {
      [`${base}/proposal.md`]: L(`# ${nome}`, '', '## Why', '', p.contexto?.problema ?? '', '', '## What Changes', '', ...arr(p.contexto?.objetivos).map((o) => `- ${o}`)),
      [`${base}/tasks.md`]: L('# Tasks', '', ...ts.map((t) => lista(t, false))),
      [`${base}/specs/${slug(p.meta?.id ?? nome)}/spec.md`]: spec || '## ADDED Requirements\n',
    };
  }
  if (formato === 'adr') {
    const out = {}; let n = 0;
    arr(p.decisoes).forEach((d) => {
      n++; const num = String(n).padStart(4, '0'), aceita = d.status === 'decidida';
      out[`docs/adr/${num}-${slug(d.titulo)}.md`] = L(`# ${num}. ${d.titulo}`, '', `* Status: ${aceita ? 'accepted' : 'proposed'}`, `* Deciders: ${d.fonte ?? 'a definir'}`, `* Plano: ${d.id}`, '',
        '## Context and Problem Statement', '', d.pergunta ?? d.titulo, '', '## Considered Options', '', ...arr(d.opcoes).map((o) => `* ${o.nome}`), '',
        '## Decision Outcome', '', aceita ? `Chosen option: "${d.decisao}"${d.observacao ? `, because ${d.observacao}` : ''}.` : `Em aberto. Recomendação: ${d.recomendacao ?? 'nenhuma'}.`, '',
        ...(d.impacto ? ['### Consequences', '', d.impacto, ''] : []),
        ...(arr(d.opcoes).length ? ['## Pros and Cons of the Options', '', ...arr(d.opcoes).flatMap((o) => [`### ${o.nome}`, '', ...arr(o.vantagens).map((x) => `* Good, because ${x}`), ...arr(o.desvantagens).map((x) => `* Bad, because ${x}`), '']) ] : []));
    });
    return out;
  }
  if (formato === 'structurizr') {
    const q = (t) => `"${String(t ?? '').replace(/"/g, "'").replace(/\n/g, ' ')}"`, id = (pre, t) => `${pre}_${String(t).replace(/[^A-Za-z0-9]/g, '_')}`;
    const atores = arr(p.contexto?.atores), ctx = arr(p.dominio?.contextos), sis = id('sys', p.meta?.id ?? 'sistema');
    return { 'workspace.dsl': L(`workspace ${q(nome)} ${q(p.meta?.descricao)} {`, '  model {',
      ...atores.map((a) => `    ${id('p', a.nome)} = person ${q(a.nome)} ${q(a.papel)}`),
      `    ${sis} = softwareSystem ${q(nome)} ${q(p.meta?.descricao)} {`,
      ...ctx.map((c) => `      ${id('c', c.id)} = container ${q(c.nome)} ${q(c.descricao)}`), '    }',
      ...atores.map((a) => `    ${id('p', a.nome)} -> ${sis} "usa"`),
      ...ctx.flatMap((c) => arr(c.depende).map((d) => `    ${id('c', c.id)} -> ${id('c', d.id)} ${q(d.rotulo ?? d.tipo)} ${q(d.tipo)}`)),
      '  }', '  views {', `    systemContext ${sis} { include * autoLayout }`, ctx.length ? `    container ${sis} { include * autoLayout }` : '', '    theme default', '  }', '}') };
  }
  throw new Error('formato deve ser: tasks | openspec | adr | structurizr');
}

function imprimir({ erros, avisos }, arquivo) {
  erros.forEach((m) => console.error(`  ERRO   ${m}`));
  avisos.forEach((m) => console.warn(`  aviso  ${m}`));
  console.log(`${erros.length ? 'INVÁLIDO' : 'OK'}: ${arquivo} — ${erros.length} erro(s), ${avisos.length} aviso(s)`);
}

const [cmd, alvo, ...resto] = process.argv.slice(2);
const opt = (n) => { const i = resto.indexOf(n); return i >= 0 ? resto[i + 1] : undefined; };

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (cmd === 'init') {
      const pasta = resolve(alvo ?? 'plano');
      const dest = join(pasta, 'ottoplan.json');
      if (existsSync(dest)) { console.error(`Já existe: ${dest}`); process.exit(1); }
      mkdirSync(pasta, { recursive: true });
      writeFileSync(dest, readFileSync(join(RAIZ, 'assets', 'plano.esqueleto.json'), 'utf8'));
      console.log(`Criado ${dest}`);
    } else if (cmd === 'validate' && alvo) {
      const r = validar(ler(alvo)); imprimir(r, alvo); process.exit(r.erros.length ? 1 : 0);
    } else if (cmd === 'render' && alvo) {
      const p = ler(alvo); const r = validar(p); imprimir(r, alvo);
      if (r.erros.length && !resto.includes('--force')) { console.error('Corrija os erros (ou use --force) antes de gerar o HTML.'); process.exit(1); }
      const out = resolve(opt('--out') ?? join(dirname(resolve(alvo)), 'plano.html'));
      writeFileSync(out, gerarHtml(p));
      console.log(`HTML gerado: ${out}`);
    } else if (cmd === 'import' && alvo) {
      const out = resolve(opt('--out') ?? join(dirname(resolve(alvo)), 'ottoplan.json'));
      writeFileSync(out, JSON.stringify(importarV1(ler(alvo)), null, 2));
      console.log(`Importado: ${out}`);
    } else if (cmd === 'export' && alvo && resto[0]) {
      const dir = resolve(opt('--out') ?? dirname(resolve(alvo)));
      for (const [rel, txt] of Object.entries(exportar(ler(alvo), resto[0]))) { const f = join(dir, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, txt); console.log(`escrito: ${f}`); }
    } else if (cmd === 'agent' && alvo) {
      const out = resolve(opt('--out') ?? join(dirname(resolve(alvo)), 'ottoplan.agente.json'));
      writeFileSync(out, JSON.stringify(agente(ler(alvo)), null, 2)); console.log(`Visão para agentes: ${out}`);
    } else if (cmd === 'task' && alvo && resto[0] && resto[1]) {
      const p = ler(alvo); marcar(p, resto[0], resto[1], opt('--evidencia')); writeFileSync(alvo, JSON.stringify(p, null, 2) + '\n'); console.log(`${resto[0]} -> ${resto[1]}`);
    } else if (cmd === 'apply' && alvo && resto[0]) {
      const p = ler(alvo); const n = aplicar(p, ler(resto[0])); writeFileSync(alvo, JSON.stringify(p, null, 2) + '\n'); console.log(`${n} resposta(s) aplicada(s)`);
    } else if (cmd === 'stats' && alvo) {
      console.log(JSON.stringify(estatisticas(ler(alvo)), null, 2));
    } else {
      console.log('Uso: ottoplan.mjs init <pasta> | validate <plano.json> | render <plano.json> [--out f.html] [--force] | stats <plano.json> | import <plano-v1.json> [--out f.json]\n     export <plano.json> tasks|openspec|adr|structurizr [--out pasta] | agent <plano.json> [--out f.json] | task <plano.json> <id> <status> [--evidencia txt] | apply <plano.json> <respostas.json>');
      process.exit(cmd ? 2 : 0);
    }
  } catch (e) { console.error(`Falha: ${e.message}`); process.exit(2); }
}
