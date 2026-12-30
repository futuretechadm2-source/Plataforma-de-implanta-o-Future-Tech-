import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function isWithinRoot(root, candidate) {
  const rel = relative(root, candidate);
  return rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..' && !isAbsolute(rel));
}

function isValidPackageName(name) {
  if (typeof name !== 'string' || !name || name.length > 214 || name !== name.toLowerCase()) return false;
  if (name.startsWith('.') || name.startsWith('_') || /\s|[\\%:]/.test(name)) return false;
  const value = name.startsWith('@') ? name.slice(1).split('/') : [name];
  if (name.startsWith('@') && value.length !== 2) return false;
  return value.every((part) => part.length > 0 && /^[a-z0-9~.-]+$/.test(part) && part !== '.' && part !== '..');
}

function isValidSemver(version) {
  if (typeof version !== 'string') return false;
  const match = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(version);
  if (!match) return false;
  return !match[4] || match[4].split('.').every((part) => !/^\d+$/.test(part) || part === '0' || !part.startsWith('0'));
}

function inspectRegularFile(root, relativePath, errors) {
  const candidate = resolve(root, relativePath);
  if (!isWithinRoot(root, candidate)) {
    errors.push(`Caminho estrutural fora da raiz do projeto: ${relativePath}.`);
    return false;
  }

  const segments = relative(root, candidate).split(sep).filter(Boolean);
  let current = root;
  try {
    for (let index = 0; index < segments.length; index += 1) {
      current = join(current, segments[index]);
      const stat = lstatSync(current);
      if (stat.isSymbolicLink()) {
        errors.push(`Caminho estrutural não pode conter link simbólico: ${relativePath}.`);
        return false;
      }
      if (index < segments.length - 1 && !stat.isDirectory()) {
        errors.push(`Diretório estrutural inválido no caminho: ${relativePath}.`);
        return false;
      }
      if (index === segments.length - 1 && !stat.isFile()) {
        errors.push(`Arquivo estrutural ausente ou não regular: ${relativePath}.`);
        return false;
      }
    }
    return true;
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
      errors.push(`Arquivo estrutural obrigatório ausente: ${relativePath}.`);
      return false;
    }
    errors.push(`Não foi possível inspecionar ${relativePath}: ${error.message}`);
    return false;
  }
}

export function validateProject(inputRoot = projectRoot) {
  const errors = [];
  let root;
  const requestedRoot = resolve(inputRoot);
  try {
    const rootStat = lstatSync(requestedRoot);
    if (rootStat.isSymbolicLink()) return ['A raiz do projeto não pode ser um link simbólico.'];
    if (!rootStat.isDirectory()) return ['A raiz do projeto precisa ser um diretório.'];
    root = realpathSync(requestedRoot);
  } catch (error) {
    return [`Raiz do projeto indisponível: ${error.message}`];
  }

  const packagePath = join(root, 'package.json');
  if (!inspectRegularFile(root, 'package.json', errors)) return errors;

  let pkg;
  try {
    pkg = JSON.parse(readFileSync(packagePath, 'utf8'));
  } catch (error) {
    return [`package.json inválido: ${error.message}`];
  }
  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
    errors.push('package.json deve conter um objeto JSON na raiz.');
    return errors;
  }

  if (!isValidPackageName(pkg.name)) {
    errors.push('package.json deve declarar um nome de pacote válido (minúsculo, sem espaços e com formato npm).');
  }
  if (!isValidSemver(pkg.version)) {
    errors.push('package.json deve declarar uma versão semântica estrita válida (X.Y.Z, com prerelease/build opcionais).');
  }
  if (!pkg.scripts || typeof pkg.scripts !== 'object' || Array.isArray(pkg.scripts)) {
    errors.push('scripts deve ser um objeto JSON.');
  }

  const manager = /^pnpm@(.+)$/.exec(pkg.packageManager ?? '');
  if (manager && !isValidSemver(manager[1])) errors.push('packageManager deve usar uma versão semântica estrita do pnpm.');
  if (!manager) errors.push('packageManager deve declarar uma versão exata no formato pnpm@X.Y.Z.');
  const managerMajor = manager && isValidSemver(manager[1]) ? Number(manager[1].split('.')[0]) : null;

  const lockPath = join(root, 'pnpm-lock.yaml');
  const hasLock = inspectRegularFile(root, 'pnpm-lock.yaml', errors);
  if (hasLock) {
    const lock = readFileSync(lockPath, 'utf8');
    if (!lock.trim()) errors.push('pnpm-lock.yaml está vazio; instalação reproduzível não pode ser verificada.');
    if (/^[ \t]*\t/m.test(lock)) errors.push('pnpm-lock.yaml contém tabulação em indentação; YAML exige espaços.');
    const lockfileHeaders = [...lock.matchAll(/^lockfileVersion:\s*[\"']?[^\r\n]+$/gm)];
    if (lockfileHeaders.length !== 1) errors.push('pnpm-lock.yaml deve declarar exatamente um lockfileVersion no nível superior.');
    const topLevelSections = [...lock.matchAll(/^([A-Za-z][A-Za-z0-9_-]*):\s*(?:#.*)?$/gm)].map((match) => match[1]);
    for (const section of ['settings', 'importers', 'packages', 'snapshots']) {
      const occurrences = topLevelSections.filter((entry) => entry === section).length;
      if (occurrences === 0) errors.push(`Seção obrigatória ausente no pnpm-lock.yaml: ${section}.`);
      else if (occurrences > 1) errors.push(`Seção duplicada no pnpm-lock.yaml: ${section}.`);
    }
    const patchSectionCount = topLevelSections.filter((entry) => entry === 'patchedDependencies').length;
    if (patchSectionCount > 1) errors.push('Seção patchedDependencies duplicada no pnpm-lock.yaml.');
    const importerBlock = /^importers:\s*(?:#.*)?\r?\n((?:(?:[ \t]+.*|\s*)\r?\n)*)/m.exec(lock)?.[1] ?? '';
    if (!/^  \.:\s*$/m.test(importerBlock)) {
      errors.push('pnpm-lock.yaml não contém o importer raiz (.) dentro da seção importers.');
    }
    const patchedBlock = /^patchedDependencies:\s*(?:#.*)?\r?\n((?:(?:[ \t]+.*|[ \t]*)\r?\n)*)/m.exec(lock)?.[1] ?? '';
    const patchEntries = [];
    let currentPatch = null;
    for (const line of patchedBlock.split(/\r?\n/)) {
      const entryMatch = /^  (.+):\s*$/.exec(line);
      if (entryMatch) {
        currentPatch = { key: entryMatch[1], hash: [], path: [] };
        patchEntries.push(currentPatch);
        continue;
      }
      if (!currentPatch) continue;
      const fieldMatch = /^    (hash|path):\s*["']?([^\s"']*)["']?\s*$/.exec(line);
      if (fieldMatch) currentPatch[fieldMatch[1]].push(fieldMatch[2]);
    }
    const seenPatchPaths = new Set();
    for (const entry of patchEntries) {
      if (entry.hash.length !== 1 || !/^[a-f0-9]{64}$/.test(entry.hash[0])) {
        errors.push(`Hash inválido ou ausente para patch ${entry.key} no pnpm-lock.yaml; esperado SHA-256 hexadecimal de 64 caracteres.`);
      }
      if (entry.path.length !== 1 || !entry.path[0]) {
        errors.push(`Caminho ausente ou duplicado para patch ${entry.key} no pnpm-lock.yaml.`);
        continue;
      }
      const patchPath = entry.path[0];
      if (isAbsolute(patchPath) || patchPath.includes('\\') || patchPath.split('/').includes('..') || patchPath.split('/').includes('.')) {
        errors.push(`Caminho de patch inseguro ou não normalizado no pnpm-lock.yaml: ${patchPath}.`);
        continue;
      }
      if (seenPatchPaths.has(patchPath)) errors.push(`Caminho de patch reutilizado por mais de uma dependência: ${patchPath}.`);
      seenPatchPaths.add(patchPath);
      if (inspectRegularFile(root, patchPath, errors)) {
        try {
          if (lstatSync(join(root, patchPath)).size === 0) errors.push(`Arquivo de patch vazio: ${patchPath}.`);
        } catch (error) {
          errors.push(`Não foi possível verificar o arquivo de patch ${patchPath}: ${error.message}`);
        }
      }
    }
    const version = /^lockfileVersion:\s*[\"']?(\d+)(?:\.\d+)?[\"']?\s*$/m.exec(lock)?.[1];
    if (!version) errors.push('Cabeçalho lockfileVersion válido não encontrado em pnpm-lock.yaml.');
    else if (managerMajor !== null && managerMajor >= 9 && version !== '9') {
      errors.push(`Lockfile incompatível com pnpm ${manager[1]}: esperado lockfileVersion 9, encontrado ${version}.`);
    }
  }

  for (const section of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    const entries = pkg[section];
    if (entries === undefined) continue;
    if (!entries || typeof entries !== 'object' || Array.isArray(entries)) {
      errors.push(`${section} deve ser um objeto JSON quando declarado.`);
      continue;
    }
    for (const [name, specifier] of Object.entries(entries)) {
      if (!isValidPackageName(name)) errors.push(`Nome de pacote inválido em ${section}: ${name || '(nome vazio)'}.`);
      if (typeof specifier !== 'string' || !specifier.trim() || specifier !== specifier.trim() || /[\r\n\0]/.test(specifier)) {
        errors.push(`Dependência inválida em ${section}: ${name || '(nome vazio)'}.`);
      }
    }
  }

  if (pkg.peerDependenciesMeta !== undefined) {
    if (!pkg.peerDependenciesMeta || typeof pkg.peerDependenciesMeta !== 'object' || Array.isArray(pkg.peerDependenciesMeta)) {
      errors.push('peerDependenciesMeta deve ser um objeto JSON.');
    } else {
      for (const [name, metadata] of Object.entries(pkg.peerDependenciesMeta)) {
        if (!Object.hasOwn(pkg.peerDependencies ?? {}, name)) errors.push(`peerDependenciesMeta referencia peer inexistente: ${name}.`);
        if (!metadata || typeof metadata !== 'object' || Array.isArray(metadata) || Object.keys(metadata).some((key) => key !== 'optional') || (metadata.optional !== undefined && typeof metadata.optional !== 'boolean')) {
          errors.push(`Metadados inválidos para peer dependency: ${name}.`);
        }
      }
    }
  }

  if (pkg.scripts && typeof pkg.scripts === 'object' && !Array.isArray(pkg.scripts)) {
    for (const [name, command] of Object.entries(pkg.scripts)) {
      if (!name.trim() || typeof command !== 'string' || !command.trim()) {
        errors.push(`Comando inválido no script ${name || '(nome vazio)'}.`);
      }
    }
  }

  for (const script of ['check', 'test', 'build']) {
    if (typeof pkg.scripts?.[script] !== 'string' || !pkg.scripts[script].trim()) {
      errors.push(`Script obrigatório ausente ou vazio: ${script}.`);
    }
  }

  for (const file of [
    'client/src/App.tsx',
    'server/_core/index.ts',
    'drizzle/meta/_journal.json',
  ]) inspectRegularFile(root, file, errors);

  return [...new Set(errors)];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validateProject(projectRoot);
  if (errors.length) {
    console.error('Pré-verificação de release reprovada:');
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log('Pré-verificação estrutural aprovada. Isso não substitui check, testes ou build.');
  }
}
