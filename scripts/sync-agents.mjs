#!/usr/bin/env node
// Gera as variantes das skills por agente a partir de skills/ (fonte única). Sem dependências.
//   node scripts/sync-agents.mjs [--out dist]   escreve dist/<agente>/ no layout de projeto
// Usado também por install.mjs. A única adaptação: ${CLAUDE_PLUGIN_ROOT} vira o caminho do motor instalado.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const MOTOR = ['scripts/ottoplan.mjs', 'schema', 'assets/template.html', 'assets/plano.esqueleto.json', 'examples/exemplo-minimo.json'];

// Pastas por agente. Confirmadas em documentação (ver README): Copilot .github/skills e ~/.copilot/skills;
// Antigravity .agents/skills e ~/.gemini/config/skills; Claude Code .claude/skills e ~/.claude/skills.
export const AGENTES = {
  claude: { projeto: '.claude', global: '.claude' },
  copilot: { projeto: '.github', global: '.copilot' },
  agy: { projeto: '.agents', global: '.gemini/config' },
};

const percorrer = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? percorrer(p) : [p];
});

// Projeto: caminho relativo à raiz do projeto (portável, commitável). Global: absoluto.
export function destino(agente, escopo, base) {
  const pasta = AGENTES[agente]?.[escopo];
  if (!pasta) throw new Error(`agente/escopo inválido: ${agente}/${escopo}`);
  const motorDir = join(base, pasta, 'ottoplan');
  const ref = escopo === 'projeto' ? `${pasta}/ottoplan` : motorDir.replace(/\\/g, '/');
  return { skillsDir: join(base, pasta, 'skills'), motorDir, motorRef: ref };
}

// Retorna [{ caminho (absoluto no destino), conteudo (Buffer) }].
export function arquivos(agente, escopo, base) {
  const d = destino(agente, escopo, base);
  const saida = [];
  for (const f of percorrer(join(RAIZ, 'skills'))) {
    let c = readFileSync(f);
    if (f.endsWith('.md')) c = Buffer.from(c.toString('utf8').replaceAll('${CLAUDE_PLUGIN_ROOT}', d.motorRef));
    saida.push({ caminho: join(d.skillsDir, relative(join(RAIZ, 'skills'), f)), conteudo: c });
  }
  for (const m of MOTOR) {
    const abs = join(RAIZ, m);
    for (const f of statSync(abs).isDirectory() ? percorrer(abs) : [abs]) {
      saida.push({ caminho: join(d.motorDir, relative(RAIZ, f)), conteudo: readFileSync(f) });
    }
  }
  return saida;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--out');
  const out = resolve(i > 0 ? process.argv[i + 1] : join(RAIZ, 'dist'));
  for (const a of Object.keys(AGENTES)) {
    for (const f of arquivos(a, 'projeto', join(out, a))) {
      mkdirSync(dirname(f.caminho), { recursive: true });
      writeFileSync(f.caminho, f.conteudo);
    }
  }
  // Copilot CLI lê o marketplace em .github/plugin/marketplace.json: mesma fonte, sem cópia manual.
  const mk = readFileSync(join(RAIZ, '.claude-plugin', 'marketplace.json'));
  mkdirSync(join(RAIZ, '.github', 'plugin'), { recursive: true });
  writeFileSync(join(RAIZ, '.github', 'plugin', 'marketplace.json'), mk);
  console.log(`variantes geradas em ${out}`);
}
