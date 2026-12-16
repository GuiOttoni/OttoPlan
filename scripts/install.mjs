#!/usr/bin/env node
// Instala as skills do OttoPlan em um agente. Sem dependências. Idempotente.
//   node scripts/install.mjs --agent claude|copilot|agy [--global|--project] [--dry-run] [--target <dir>]
// Padrão: --project, base = diretório atual. --global: base = home. --target <dir> substitui a base.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { arquivos, AGENTES, destino } from './sync-agents.mjs';

export function instalar({ agente, escopo = 'projeto', base, dryRun = false }) {
  if (!AGENTES[agente]) throw new Error(`--agent deve ser um de: ${Object.keys(AGENTES).join(', ')}`);
  base = resolve(base ?? (escopo === 'global' ? homedir() : process.cwd()));
  const r = { criado: 0, atualizado: 0, igual: 0, destino: destino(agente, escopo, base) };
  for (const f of arquivos(agente, escopo, base)) {
    const existe = existsSync(f.caminho);
    if (existe && readFileSync(f.caminho).equals(f.conteudo)) { r.igual++; continue; }
    r[existe ? 'atualizado' : 'criado']++;
    if (dryRun) continue;
    mkdirSync(dirname(f.caminho), { recursive: true });
    writeFileSync(f.caminho, f.conteudo);
  }
  return r;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  const val = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : undefined);
  try {
    const r = instalar({ agente: val('--agent'), escopo: a.includes('--global') ? 'global' : 'projeto', base: val('--target'), dryRun: a.includes('--dry-run') });
    console.log(`${a.includes('--dry-run') ? '[dry-run] ' : ''}skills em ${r.destino.skillsDir}\nmotor em ${r.destino.motorDir}\ncriados ${r.criado}, atualizados ${r.atualizado}, iguais ${r.igual}`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
