import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'tsconfig.json', 'vitest.config.ts', 'vite.config.ts', 'drizzle.config.ts',
  'scripts/release-offline.mjs', 'scripts/homologation-evidence.mjs',
  'drizzle/meta/_journal.json',
];

export function runTechnicalAudit(base = root) {
  const checks = [];
  const alerts = [];
  const add = (name, ok, detail) => checks.push({ name, status: ok ? 'passed' : 'failed', detail });
  for (const file of requiredFiles) add(`Arquivo estrutural: ${file}`, existsSync(resolve(base, file)), existsSync(resolve(base, file)) ? 'presente' : 'ausente');

  let pkg, tsconfig, journal;
  try { pkg = JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8')); add('package.json válido', true, 'JSON interpretado'); }
  catch (error) { add('package.json válido', false, error.message); return { checks, alerts }; }
  try { tsconfig = JSON.parse(readFileSync(resolve(base, 'tsconfig.json'), 'utf8')); }
  catch (error) { tsconfig = {}; add('tsconfig.json válido', false, error.message); }
  if (Object.keys(tsconfig).length) {
    add('TypeScript strict habilitado', tsconfig.compilerOptions?.strict === true, `strict=${String(tsconfig.compilerOptions?.strict)}`);
    add('TypeScript sem emissão', tsconfig.compilerOptions?.noEmit === true, `noEmit=${String(tsconfig.compilerOptions?.noEmit)}`);
  }
  const scripts = pkg.scripts ?? {};
  for (const key of ['check', 'test', 'build', 'validate:offline', 'audit:homologation-evidence']) {
    add(`Script npm ${key}`, typeof scripts[key] === 'string' && scripts[key].trim().length > 0, scripts[key] ?? 'não definido');
  }
  try {
    journal = JSON.parse(readFileSync(resolve(base, 'drizzle/meta/_journal.json'), 'utf8'));
    const entries = journal.entries ?? [];
    const tags = entries.map((entry) => entry.tag);
    add('Journal Drizzle válido e não vazio', Array.isArray(entries) && entries.length > 0 && new Set(tags).size === tags.length, `${entries.length} entradas; tags únicas`);
    for (const entry of entries) {
      const index = String(entry.idx).padStart(4, '0');
      const snapshot = resolve(base, 'drizzle/meta', `${index}_snapshot.json`);
      if (!existsSync(snapshot)) alerts.push(`Snapshot ${index}_snapshot.json ausente para ${entry.tag}; revisar antes de gerar/aplicar novas migrations.`);
    }
  } catch (error) { add('Journal Drizzle válido e não vazio', false, error.message); }

  const failed = checks.filter((item) => item.status === 'failed').length;
  return { checks, alerts, summary: { passed: checks.length - failed, failed, alerts: alerts.length } };
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/technical-audit.mjs')) {
  const result = runTechnicalAudit();
  console.log(JSON.stringify(result, null, 2));
  if (result.summary.failed) process.exitCode = 1;
}
