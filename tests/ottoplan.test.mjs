// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validar, estatisticas, gerarHtml, importarV1, ondas, agente, marcar, aplicar, exportar } from '../scripts/ottoplan.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const exemplo = () => JSON.parse(readFileSync(join(raiz, 'examples', 'exemplo-minimo.json'), 'utf8'));
const erros = (p) => validar(p).erros.join('\n');

test('o exemplo mínimo é válido e sem avisos', () => {
  const r = validar(exemplo());
  assert.deepEqual(r.erros, []);
  assert.deepEqual(r.avisos, []);
});

test('o esqueleto não tem erros (só avisos de preenchimento)', () => {
  const p = JSON.parse(readFileSync(join(raiz, 'assets', 'plano.esqueleto.json'), 'utf8'));
  assert.deepEqual(validar(p).erros, []);
});

test('id duplicado em tarefas é erro', () => {
  const p = exemplo(); p.fases[1].tarefas[0].id = 'F0.1';
  assert.match(erros(p), /id duplicado "F0.1"/);
});

test('fk para entidade inexistente é erro', () => {
  const p = exemplo(); p.dados.entidades[1].colunas[0].fk = 'fantasma.id';
  assert.match(erros(p), /fk para entidade inexistente "fantasma"/);
});

test('fk para coluna inexistente é erro', () => {
  const p = exemplo(); p.dados.entidades[1].colunas[0].fk = 'link.nao_existe';
  assert.match(erros(p), /fk para coluna inexistente/);
});

test('ciclo de dependência entre tarefas é erro', () => {
  const p = exemplo(); p.fases[0].tarefas[0].dependeDe = ['F1.2'];
  assert.match(erros(p), /ciclo de dependência/);
});

test('ciclo de dependência entre fases é erro', () => {
  const p = exemplo(); p.fases[0].dependeDe = ['F1'];
  assert.match(erros(p), /fases: ciclo/);
});

test('contexto de tarefa inexistente é erro', () => {
  const p = exemplo(); p.fases[1].tarefas[0].contexto = 'nada';
  assert.match(erros(p), /contexto "nada" inexistente/);
});

test('decisão decidida exige "decisao"', () => {
  const p = exemplo(); delete p.decisoes[0].decisao;
  assert.match(erros(p), /exige o campo "decisao"/);
});

test('";" em mensagem de sequência é erro', () => {
  const p = exemplo(); p.diagramas[2].mermaid += '\n  A->>P: confirma; segue';
  assert.match(erros(p), /";" dentro de mensagem/);
});

test('mermaid com tipo desconhecido é erro', () => {
  const p = exemplo(); p.diagramas[0].mermaid = 'isso não é mermaid';
  assert.match(erros(p), /deve começar por um tipo conhecido/);
});

test('transição para estado inexistente é erro', () => {
  const p = exemplo(); p.dados.estados[0].transicoes[0].para = 'NAO_EXISTE';
  assert.match(erros(p), /estado inexistente/);
});

test('regra "fato" sem fonte é erro', () => {
  const p = exemplo(); delete p.regras[0].fonte;
  assert.match(erros(p), /"fato" sem "fonte"/);
});

test('feature sem baseExistente gera aviso', () => {
  const p = exemplo(); p.meta.tipo = 'feature';
  assert.ok(validar(p).avisos.some((a) => /baseExistente/.test(a)));
});

test('estatísticas contam tarefas por status', () => {
  const s = estatisticas(exemplo());
  assert.equal(s.tarefas, 4); assert.equal(s.concluidas, 1); assert.equal(s.progressoPct, 25);
});

test('o HTML embute o plano e escapa </script>', () => {
  const p = exemplo(); p.contexto.problema = 'quebra </script><script>alert(1)</script> aqui';
  const html = gerarHtml(p);
  assert.ok(!html.includes('</script><script>alert(1)'));
  const bloco = html.match(/<script id="plano" type="application\/json">([\s\S]*?)<\/script>/)[1];
  assert.equal(JSON.parse(bloco).contexto.problema, p.contexto.problema);
  assert.ok(html.includes('<title>Encurtador de links · OttoPlan</title>'));
});

test('importarV1 converte o formato v1 antigo e passa na validação', () => {
  const v1 = {
    projeto: { nome: 'Meu App Ótimo', descricao: 'd', estado: 'plano', stack: { back: '.NET' }, decisoes: [{ id: 'D1', titulo: 't', decisao: 'x', fonte: 'recomendacao-do-plano' }] },
    contextos: [{ id: 'api', nome: 'API', descricao: 'a', responsabilidades: ['r'], estado: 'pendente' }],
    fases: [{ id: 'F1', titulo: 'f', objetivo: 'o', dependeDe: [], tarefas: [{ id: 'F1.1', titulo: 't', contexto: 'api', estimativa: 'P', status: 'pendente', criterioDePronto: ['ok'] }] }],
    riscos: [{ id: 'R1', titulo: 'r', severidade: 'Média', mitigacao: 'm' }],
    perguntasAbertas: [{ id: 'Q1', pergunta: 'p' }],
    mcpTools: [{ nome: 'listar', contexto: 'api', descricao: 'lista', entrada: { a: 1 }, saida: 'x', somenteLeitura: true }],
  };
  const p = importarV1(v1);
  assert.equal(p.meta.id, 'meu-app-otimo');
  assert.equal(p.decisoes[0].fonte, 'recomendacao');
  assert.equal(p.riscos[0].severidade, 'media');
  assert.equal(p.interfaces[0].tipo, 'mcp');
  assert.deepEqual(validar(p).erros, []);
});

test('pesquisa: fonte que não é URL nem id de contexto.fontes é erro', () => {
  const p = exemplo(); p.pesquisa.achados[0].fonte = 'F-99';
  assert.match(erros(p), /fonte "F-99"/);
});

test('pesquisa: confiança inválida é erro', () => {
  const p = exemplo(); p.pesquisa.benchmarks[0].confianca = 'altissima';
  assert.match(erros(p), /confianca/);
});

test('engenharia: estilo sem escolha e sem recomendação gera aviso, não erro', () => {
  const p = exemplo(); delete p.engenharia.estilo.escolha; delete p.engenharia.estilo.recomendacao;
  const r = validar(p);
  assert.deepEqual(r.erros, []);
  assert.match(r.avisos.join('\n'), /engenharia\.estilo: sem escolha e sem "recomendacao"/);
});

test('seguranca: risco aplicável sem controle e cobertura incompleta geram aviso', () => {
  const p = exemplo(); delete p.seguranca.owasp[4].controle; p.seguranca.owasp.pop();
  const a = validar(p).avisos.join('\n');
  assert.match(a, /A05: risco aplicável sem "controle"/);
  assert.match(a, /menos de 10 categorias/);
});

test('sistema sem organizacao, engenharia e seguranca recebe avisos', () => {
  const p = exemplo(); delete p.organizacao; delete p.engenharia; delete p.seguranca;
  const a = validar(p).avisos.join('\n');
  for (const k of ['organizacao', 'engenharia', 'seguranca']) assert.match(a, new RegExp(`sem "${k}"`));
});

test('meta.verbosidade inválida é erro', () => {
  const p = exemplo(); p.meta.verbosidade = 'tudo';
  assert.match(erros(p), /meta\.verbosidade/);
});

test('o HTML traz as abas novas', () => {
  const h = gerarHtml(exemplo());
  for (const id of ['pesquisa', 'organizacao', 'engenharia', 'seguranca']) assert.ok(h.includes(`sec('${id}'`), id);
});

test('gdd é opcional: plano sem gdd não gera erro nem aviso sobre ele', () => {
  const p = exemplo(); assert.equal(p.gdd, undefined);
  assert.doesNotMatch(validar(p).erros.concat(validar(p).avisos).join('\n'), /gdd/i);
});

test('url de fonte que não é http(s) é erro e id de fonte duplicado também', () => {
  const p = exemplo(); p.contexto.fontes[0].url = 'javascript:alert(1)'; p.contexto.fontes.push({ id: 'F-01', titulo: 'dup' });
  const e = erros(p);
  assert.match(e, /url deve começar por http/); assert.match(e, /id duplicado "F-01"/);
});

test('tarefa com regra inexistente é erro; regra sem tarefa gera aviso', () => {
  const p = exemplo(); p.fases[1].tarefas[0].regras = ['R-99'];
  assert.match(erros(p), /regra "R-99" inexistente/);
  const q = exemplo(); q.fases[1].tarefas[1].regras = []; q.fases[1].tarefas[2].regras = [];
  assert.match(validar(q).avisos.join('\n'), /regras\.R-02: nenhuma tarefa/);
});

test('ondas: dependência empurra a tarefa para a onda seguinte', () => {
  const o = ondas(exemplo());
  assert.equal(o.get('F0.1'), 1); assert.equal(o.get('F1.1'), 2); assert.equal(o.get('F1.2'), 3); assert.equal(o.get('F1.3'), 2);
});

test('agent: só devolve tarefas prontas, com a regra resolvida; proposta fica à parte', () => {
  const a = agente(exemplo());
  assert.deepEqual(a.proximas.map((t) => t.id), ['F1.1']);
  assert.match(a.proximas[0].regras[0].enunciado, /http/);
  assert.deepEqual(a.propostas.map((t) => t.id), ['F1.3']);
});

test('task e apply gravam status, evidência e respostas', () => {
  const p = exemplo(); marcar(p, 'F1.1', 'concluida', 'commit abc');
  assert.equal(agente(p).proximas[0].id, 'F1.2');
  assert.throws(() => marcar(p, 'F1.1', 'feito'), /status inválido/);
  assert.throws(() => marcar(p, 'X9', 'concluida'), /não existe/);
  const d = p.decisoes[0]; d.status = 'aberta'; delete d.decisao;
  assert.equal(aplicar(p, { decisoes: { [d.id]: { decisao: 'Postgres' } } }), 1);
  assert.equal(d.status, 'decidida'); assert.equal(d.fonte, 'usuario');
});

test('export: tasks, openspec, adr e structurizr geram os arquivos esperados', () => {
  const p = exemplo();
  assert.match(exportar(p, 'tasks')['tasks.md'], /- \[x\] F0\.1/);
  const os = Object.keys(exportar(p, 'openspec')).join('\n');
  assert.match(os, /proposal\.md/); assert.match(os, /specs\/.*spec\.md/);
  const adr = Object.entries(exportar(p, 'adr'));
  assert.equal(adr.length, p.decisoes.length); assert.match(adr[0][0], /^docs\/adr\/0001-/);
  const dsl = exportar(p, 'structurizr')['workspace.dsl'];
  assert.match(dsl, /^workspace /); assert.match(dsl, /container /); assert.equal(dsl.split('{').length, dsl.split('}').length);
  assert.throws(() => exportar(p, 'xml'), /formato/);
});

test('importar o módulo sem argv[1] não quebra', () => {
  const r = spawnSync(process.execPath, ['-e', `import('file:///${join(raiz, 'scripts', 'ottoplan.mjs').replace(/\\/g, '/')}').then(() => console.log('ok'))`], { encoding: 'utf8' });
  assert.match(r.stdout, /ok/);
});

test('o schema conhece todas as chaves de topo do exemplo', () => {
  const sc = JSON.parse(readFileSync(join(raiz, 'schema', 'ottoplan.schema.json'), 'utf8'));
  Object.keys(exemplo()).filter((k) => k !== '$schema').forEach((k) => assert.ok(sc.properties[k], `schema sem "${k}"`));
});
