import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function auditDependencyLock(packageJson, lockText) {
  const errors = [];
  if (!packageJson || typeof packageJson !== 'object' || Array.isArray(packageJson)) return ['package.json inválido.'];
  if (typeof lockText !== 'string' || !lockText.trim()) return ['pnpm-lock.yaml ausente ou vazio.'];
  const manager = /^pnpm@(\d+)\.(\d+)\.(\d+)$/.exec(packageJson.packageManager ?? '');
  if (!manager) errors.push('packageManager deve fixar uma versão exata do pnpm.');
  const lockVersion = /^lockfileVersion:\s*["']?([\d.]+)/m.exec(lockText)?.[1];
  if (!lockVersion) errors.push('lockfileVersion ausente ou inválido.');
  else if (manager && Number(manager[1]) >= 9 && !lockVersion.startsWith('9')) errors.push(`Lockfile ${lockVersion} incompatível com pnpm ${manager[1]}.`);

  const importer = /^  \.\:\s*\r?\n([\s\S]*?)(?=^  [^ \r\n]|^snapshots:|\Z)/m.exec(lockText)?.[1];
  if (!importer) return [...errors, 'Importer raiz (.) não encontrado no lockfile.'];
  const sections = ['dependencies', 'devDependencies', 'optionalDependencies'];
  for (const section of sections) {
    const declared = packageJson[section] ?? {};
    const block = new RegExp(`^    ${section}:\\s*\\r?\\n((?:(?:      .+|\\s*)\\r?\\n)*)`, 'm').exec(importer)?.[1] ?? '';
    for (const [name, specifier] of Object.entries(declared)) {
      const escaped = name.replace(/[.*+?^${}()|[\\]\\]/g, '\\$&');
      const match = new RegExp(`^      ['"]?${escaped}['"]?:\\s*\\r?\\n        specifier: ['"]?([^\\r\\n'"]+)`, 'm').exec(block);
      if (!match) errors.push(`Dependência declarada não encontrada no lockfile (${section}): ${name}.`);
      else if (match[1].trim() !== specifier) errors.push(`Specifier divergente para ${name}: package.json=${specifier}; lock=${match[1].trim()}.`);
    }
  }
  return [...new Set(errors)];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const pkg = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
  const lock = readFileSync(resolve(root, 'pnpm-lock.yaml'), 'utf8');
  const errors = auditDependencyLock(pkg, lock);
  if (errors.length) {
    console.error('Auditoria de dependências reprovada:');
    errors.forEach((error) => console.error(`- ${error}`));
    process.exitCode = 1;
  } else console.log('Auditoria de dependências aprovada: versão do pnpm, lockfile e specifiers declarados conferem. Instalação não executada.');
}
