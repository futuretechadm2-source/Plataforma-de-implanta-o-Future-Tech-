import { readFileSync, existsSync, readdirSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, basename, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const journalPath = resolve(root, 'drizzle/meta/_journal.json');
const migrationsDir = resolve(root, 'drizzle');
const checks = [];
const add = (name, ok, detail, severity = 'error') => checks.push({ name, ok: Boolean(ok), detail, severity });
const safeTag = (tag) => typeof tag === 'string' && /^\d{4}_[a-zA-Z0-9_-]+$/.test(tag);

if (!existsSync(journalPath)) {
  console.error('FALHA — drizzle/meta/_journal.json não encontrado.');
  process.exit(1);
}
let journal;
try { journal = JSON.parse(readFileSync(journalPath, 'utf8')); }
catch (error) { console.error(`FALHA — Journal JSON inválido: ${error.message}`); process.exit(1); }
const entries = Array.isArray(journal?.entries) ? journal.entries : [];
const validEntries = entries.every((entry) => entry && Number.isInteger(entry.idx) && entry.idx >= 0 && safeTag(entry.tag));
const indexes = entries.map((entry) => entry?.idx);
const tags = entries.map((entry) => entry?.tag);
add('Journal MySQL', journal?.dialect === 'mysql' && Array.isArray(journal?.entries) && validEntries, 'Journal deve declarar dialeto MySQL e entradas com idx inteiro não negativo e tag segura.');
add('Metadados do journal', typeof journal?.version === 'string' && journal.version.length > 0, 'Versão do formato do journal deve estar declarada.');
add('Índices sequenciais', indexes.every((idx, i) => idx === i), 'Índices devem começar em zero e não possuir lacunas.');
add('Tags únicas', new Set(tags).size === tags.length, 'Cada migration deve possuir tag exclusiva.');

const unsafeTags = tags.filter((tag) => !safeTag(tag));
add('Tags seguras', unsafeTags.length === 0, unsafeTags.length ? `Tags fora do padrão seguro: ${unsafeTags.map(String).join(', ')}` : 'Todas as tags seguem o padrão de nome de migration.');
const missingSql = [];
const unsafeSql = [];
for (const tag of tags.filter(safeTag)) {
  const sqlPath = resolve(migrationsDir, `${tag}.sql`);
  const rel = relative(migrationsDir, sqlPath);
  if (rel.startsWith(`..${sep}`) || rel === '..' || !existsSync(sqlPath)) { missingSql.push(`${tag}.sql`); continue; }
  try {
    const stat = lstatSync(sqlPath);
    const actual = realpathSync(sqlPath);
    const actualRel = relative(migrationsDir, actual);
    if (!stat.isFile() || stat.isSymbolicLink() || actualRel.startsWith(`..${sep}`) || actualRel === '..') unsafeSql.push(`${tag}.sql`);
  } catch { unsafeSql.push(`${tag}.sql`); }
}
add('Arquivos SQL referenciados', missingSql.length === 0, missingSql.length ? `Ausentes: ${missingSql.join(', ')}` : 'Todos os arquivos SQL do journal existem.');
add('Arquivos SQL regulares', unsafeSql.length === 0, unsafeSql.length ? `Arquivos não regulares ou links simbólicos: ${unsafeSql.join(', ')}` : 'Nenhuma migration referenciada é link simbólico ou caminho externo.');

const sqlFiles = readdirSync(migrationsDir, { withFileTypes: true }).filter((entry) => entry.isFile() && /^\d{4}_.+\.sql$/.test(entry.name)).map((entry) => entry.name);
const untrackedSql = sqlFiles.filter((name) => !tags.includes(basename(name, '.sql')));
add('SQL sem registro no journal', untrackedSql.length === 0, untrackedSql.length ? `Não registrados: ${untrackedSql.join(', ')}` : 'Nenhum SQL órfão encontrado.', 'warning');

const missingSnapshots = entries.filter((entry) => Number.isInteger(entry?.idx) && !existsSync(resolve(root, `drizzle/meta/${String(entry.idx).padStart(4, '0')}_snapshot.json`))).map((entry) => entry.tag);
add('Snapshots Drizzle', missingSnapshots.length === 0, missingSnapshots.length ? `Snapshots ausentes: ${missingSnapshots.join(', ')}. Revisar geração Drizzle antes de nova migration.` : 'Snapshot correspondente encontrado para cada migration.', 'warning');

const checksum = createHash('sha256');
for (const tag of tags.filter(safeTag)) {
  const file = resolve(migrationsDir, `${tag}.sql`);
  if (!unsafeSql.includes(`${tag}.sql`) && existsSync(file)) checksum.update(tag).update('\0').update(readFileSync(file));
}
console.log(`SHA-256 do conjunto de migrations: ${checksum.digest('hex')}`);
for (const item of checks) console.log(`${item.ok ? 'APROVADO' : item.severity === 'warning' ? 'ATENÇÃO' : 'REPROVADO'} — ${item.name}\n  ${item.detail}`);
const errors = checks.filter((item) => !item.ok && item.severity === 'error');
const warnings = checks.filter((item) => !item.ok && item.severity === 'warning');
console.log(`\nResultado: ${checks.length - errors.length - warnings.length} aprovados; ${warnings.length} alertas; ${errors.length} falhas.`);
if (errors.length) process.exitCode = 1;
