import { createHash } from 'node:crypto';
import { lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REQUIRED = [
  'typescript', 'vitest', 'productionBuild', 'drizzleSnapshot',
  'migrationOnHomologation', 'backupRestore', 'e2eFlows',
  'externalIntegrations', 'observability', 'releaseApproval',
];

function within(root, candidate) {
  const rel = relative(root, candidate);
  return rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..' && !isAbsolute(rel));
}

export function validateEvidence(manifestPath, root = projectRoot) {
  const errors = [];
  const base = resolve(root);
  const manifest = resolve(base, manifestPath);
  if (!within(base, manifest)) return ['Manifesto de evidências fora da raiz do projeto.'];
  let data;
  try {
    const stat = lstatSync(manifest);
    if (!stat.isFile() || stat.isSymbolicLink()) return ['Manifesto deve ser arquivo regular, sem link simbólico.'];
    data = JSON.parse(readFileSync(manifest, 'utf8'));
  } catch (error) {
    return [`Manifesto indisponível ou inválido: ${error.message}`];
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['Manifesto deve conter um objeto JSON.'];
  if (data.version !== 1) errors.push('Versão do manifesto deve ser 1.');
  if (!data.evidence || typeof data.evidence !== 'object' || Array.isArray(data.evidence)) {
    errors.push('Campo evidence deve ser um objeto.');
    return errors;
  }
  for (const key of REQUIRED) {
    const item = data.evidence[key];
    if (!item || typeof item !== 'object' || item.status !== 'passed') {
      errors.push(`Evidência pendente ou sem aprovação: ${key}.`);
      continue;
    }
    if (typeof item.artifact !== 'string' || !item.artifact.trim() || isAbsolute(item.artifact)) {
      errors.push(`Artefato relativo obrigatório para: ${key}.`);
      continue;
    }
    const artifact = resolve(base, item.artifact);
    if (!within(base, artifact)) {
      errors.push(`Artefato fora da raiz do projeto: ${key}.`);
      continue;
    }
    try {
      const stat = lstatSync(artifact);
      if (!stat.isFile() || stat.isSymbolicLink() || stat.size === 0) {
        errors.push(`Artefato deve ser arquivo regular, não vazio e sem link simbólico: ${key}.`);
        continue;
      }
      const real = realpathSync(artifact);
      if (!within(realpathSync(base), real)) errors.push(`Artefato resolve fora da raiz do projeto: ${key}.`);
      if (item.sha256 !== undefined) {
        const digest = createHash('sha256').update(readFileSync(artifact)).digest('hex');
        if (item.sha256 !== digest) errors.push(`SHA-256 divergente para: ${key}.`);
      }
    } catch (error) {
      errors.push(`Artefato ausente ou ilegível para ${key}: ${error.message}`);
    }
  }
  if (typeof data.approver !== 'string' || !data.approver.trim()) errors.push('Aprovação deve identificar o responsável em approver.');
  if (typeof data.approvedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(data.approvedAt) || Number.isNaN(Date.parse(data.approvedAt))) {
    errors.push('approvedAt deve ser uma data ISO 8601 válida.');
  }
  return [...new Set(errors)];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = process.argv[2] ?? 'homologation/evidence.json';
  const errors = validateEvidence(manifest);
  if (errors.length) {
    console.error('Gate de evidências de homologação BLOQUEADO:');
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log('Gate de evidências aprovado. A liberação ainda depende dos demais controles operacionais.');
  }
}
