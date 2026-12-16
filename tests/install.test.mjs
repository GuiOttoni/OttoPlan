// node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { instalar } from '../scripts/install.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = () => mkdtempSync(join(tmpdir(), 'ottoplan-'));
const pastas = { claude: '.claude', copilot: '.github', agy: '.agents' };

for (const [agente, pasta] of Object.entries(pastas)) {
  test(`${agente}: instala skills e motor, sem placeholder, idempotente`, () => {
    const d = tmp();
    try {
      const r = instalar({ agente, base: d });
      assert.ok(r.criado > 0 && r.igual === 0);
      assert.equal(readdirSync(join(d, pasta, 'skills')).length, 10);
      assert.ok(existsSync(join(d, pasta, 'ottoplan', 'scripts', 'ottoplan.mjs')));
      const md = readFileSync(join(d, pasta, 'skills', 'ottoplan', 'SKILL.md'), 'utf8');
      assert.ok(!md.includes('CLAUDE_PLUGIN_ROOT'));
      assert.ok(md.includes(`node ${pasta}/ottoplan/scripts/ottoplan.mjs init`));
      const r2 = instalar({ agente, base: d });
      assert.deepEqual([r2.criado, r2.atualizado], [0, 0]);
      writeFileSync(join(d, pasta, 'skills', 'ottoplan', 'SKILL.md'), 'alterado');
      assert.equal(instalar({ agente, base: d }).atualizado, 1);
    } finally { rmSync(d, { recursive: true, force: true }); }
  });
}

test('dry-run não escreve nada', () => {
  const d = tmp();
  try {
    assert.ok(instalar({ agente: 'copilot', base: d, dryRun: true }).criado > 0);
    assert.equal(readdirSync(d).length, 0);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('global usa pastas do agente e caminho absoluto', () => {
  const d = tmp();
  try {
    instalar({ agente: 'agy', escopo: 'global', base: d });
    const md = readFileSync(join(d, '.gemini', 'config', 'skills', 'ottoplan', 'SKILL.md'), 'utf8');
    assert.ok(md.includes(d.replace(/\\/g, '/') + '/.gemini/config/ottoplan/scripts/ottoplan.mjs'));
    instalar({ agente: 'copilot', escopo: 'global', base: d });
    assert.ok(existsSync(join(d, '.copilot', 'skills', 'ottoplan-roadmap', 'SKILL.md')));
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('motor instalado valida o exemplo; CLI rejeita agente inválido', () => {
  const d = tmp();
  try {
    instalar({ agente: 'claude', base: d });
    const mjs = join(d, '.claude', 'ottoplan', 'scripts', 'ottoplan.mjs');
    execFileSync(process.execPath, [mjs, 'validate', join(d, '.claude', 'ottoplan', 'examples', 'exemplo-minimo.json')]);
    const r = spawnSync(process.execPath, [join(raiz, 'scripts', 'install.mjs'), '--agent', 'xyz']);
    assert.equal(r.status, 1);
  } finally { rmSync(d, { recursive: true, force: true }); }
});

test('os 10 SKILL.md têm name igual à pasta e description', () => {
  for (const n of readdirSync(join(raiz, 'skills'))) {
    const t = readFileSync(join(raiz, 'skills', n, 'SKILL.md'), 'utf8');
    assert.match(t, new RegExp(`^---\\r?\\nname: ${n}\\r?\\n`));
    assert.match(t, /\ndescription: .{20,}/);
  }
});
