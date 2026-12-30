import { readFileSync, readdirSync, existsSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const schemaPath = resolve(root, 'drizzle/schema.ts');
const journalPath = resolve(root, 'drizzle/meta/_journal.json');
const sqlDir = resolve(root, 'drizzle');
const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });
const safeTag = (tag) => typeof tag === 'string' && /^\d{4}_[a-zA-Z0-9_-]+$/.test(tag);

if (!existsSync(schemaPath) || !existsSync(journalPath)) {
  console.error('Falha: schema.ts ou journal ausente.'); process.exit(1);
}
let journal;
try { journal = JSON.parse(readFileSync(journalPath, 'utf8')); }
catch (error) { console.error(`Falha: journal JSON inválido: ${error.message}`); process.exit(1); }
const schema = readFileSync(schemaPath, 'utf8');
const entries = Array.isArray(journal?.entries) ? journal.entries : [];
const validEntries = entries.every((entry, index) => entry && Number.isInteger(entry.idx) && entry.idx === index && safeTag(entry.tag));
check('Journal estruturalmente válido', journal?.dialect === 'mysql' && typeof journal?.version === 'string' && validEntries, 'Dialeto, versão, índices sequenciais e tags seguras são obrigatórios.');

const tables = [...schema.matchAll(/mysqlTable\(\s*["'`]([^"'`]+)["'`]/g)].map(m => m[1]);
check('Schema não vazio', schema.length > 1000, `schema.ts: ${schema.length} bytes.`);
check('Tabelas nomeadas sem duplicidade', new Set(tables).size === tables.length, `${tables.length} declarações encontradas; ${new Set(tables).size} nomes únicos.`);
check('Journal com migrations', entries.length > 0, `${entries.length} entradas registradas.`);

const migrationFiles = [];
const unsafeFiles = [];
for (const entry of entries.filter((item) => item && safeTag(item.tag))) {
  const file = resolve(sqlDir, `${entry.tag}.sql`);
  if (!existsSync(file)) continue;
  try {
    const stat = lstatSync(file);
    const real = realpathSync(file);
    const rel = relative(sqlDir, real);
    if (!stat.isFile() || stat.isSymbolicLink() || rel.startsWith(`..${sep}`) || rel === '..') { unsafeFiles.push(entry.tag); continue; }
    migrationFiles.push(readFileSync(file, 'utf8'));
  } catch { unsafeFiles.push(entry.tag); }
}
const sql = migrationFiles.join('\n');
check('Migrations sem links ou caminhos externos', unsafeFiles.length === 0, unsafeFiles.length ? `Referências inseguras: ${unsafeFiles.join(', ')}` : 'Todas as migrations lidas são arquivos regulares dentro de drizzle/.');
check('Migrations não contêm DROP TABLE', !/\bDROP\s+TABLE\b/i.test(sql), 'Busca estática por DROP TABLE nos SQL registrados; não substitui revisão manual.');
check('Migrations não contêm TRUNCATE', !/\bTRUNCATE\s+(TABLE\s+)?/i.test(sql), 'Busca estática por TRUNCATE nos SQL registrados.');
const missingFiles = entries.filter((entry) => !entry || !safeTag(entry.tag) || !existsSync(resolve(sqlDir, `${entry.tag}.sql`))).map((entry) => entry?.tag ?? '(entrada inválida)');
check('Arquivos de migration presentes', missingFiles.length === 0, missingFiles.length ? missingFiles.join(', ') : 'Todos os arquivos registrados estão presentes.');
for (const c of checks) console.log(`${c.ok ? 'APROVADO' : 'REPROVADO'} — ${c.name}: ${c.detail}`);
console.log(`Resultado: ${checks.filter(c => c.ok).length}/${checks.length} aprovados.`);
if (checks.some(c => !c.ok)) process.exitCode = 1;
