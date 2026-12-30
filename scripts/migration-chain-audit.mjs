import { existsSync, lstatSync, readFileSync } from 'node:fs';
import { resolve, relative, sep, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function auditMigrationChain(journal, fileExists, fileIsRegular, fileSize) {
  const errors = [];
  const warnings = [];
  if (journal?.dialect !== 'mysql' || !Array.isArray(journal.entries)) return { errors: ['Journal MySQL inválido.'], warnings };
  const tags = new Set();
  journal.entries.forEach((entry, index) => {
    if (!entry || entry.idx !== index || typeof entry.tag !== 'string' || !/^\d{4}_[a-zA-Z0-9_-]+$/.test(entry.tag)) {
      errors.push(`Entrada de journal inválida ou fora de sequência no índice ${index}.`);
      return;
    }
    if (tags.has(entry.tag)) errors.push(`Tag duplicada no journal: ${entry.tag}.`);
    tags.add(entry.tag);
    const prefix = `drizzle/${entry.tag}`;
    if (!fileExists(`${prefix}.sql`)) errors.push(`Migration SQL ausente: ${entry.tag}.sql.`);
    else if (!fileIsRegular(`${prefix}.sql`) || fileSize(`${prefix}.sql`) === 0) errors.push(`Migration SQL não é arquivo regular ou está vazia: ${entry.tag}.sql.`);
    const snapshot = `drizzle/meta/${String(index).padStart(4, '0')}_snapshot.json`;
    if (!fileExists(snapshot)) warnings.push(`Snapshot Drizzle ausente: ${snapshot}.`);
    else if (!fileIsRegular(snapshot) || fileSize(snapshot) === 0) errors.push(`Snapshot não é arquivo regular ou está vazio: ${snapshot}.`);
    else {
      try {
        const parsed = JSON.parse(readFileSync(resolve(root, snapshot), 'utf8'));
        if (parsed.dialect !== 'mysql' || parsed.version !== '5' || typeof parsed.id !== 'string') errors.push(`Metadados inválidos no snapshot: ${snapshot}.`);
      } catch { errors.push(`Snapshot JSON inválido: ${snapshot}.`); }
    }
  });
  return { errors, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const journalPath = resolve(root, 'drizzle/meta/_journal.json');
  let journal;
  try { journal = JSON.parse(readFileSync(journalPath, 'utf8')); }
  catch (error) { console.error(`Journal indisponível ou inválido: ${error.message}`); process.exit(1); }
  const safePath = (path) => {
    const full = resolve(root, path);
    const rel = relative(root, full);
    if (rel.startsWith(`..${sep}`) || rel === '..') return false;
    try { const stat = lstatSync(full); return stat.isFile() && !stat.isSymbolicLink(); } catch { return false; }
  };
  const result = auditMigrationChain(journal, (path) => existsSync(resolve(root, path)), safePath, (path) => { try { return lstatSync(resolve(root, path)).size; } catch { return 0; } });
  result.errors.forEach((error) => console.error(`REPROVADO — ${error}`));
  result.warnings.forEach((warning) => console.warn(`ATENÇÃO — ${warning}`));
  if (result.errors.length) process.exitCode = 1;
  else console.log(`Cadeia SQL/journal aprovada: ${journal.entries.length} migrations; ${result.warnings.length} alerta(s) de metadados.`);
}
