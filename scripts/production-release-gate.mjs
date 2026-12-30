import { existsSync, lstatSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const within = (base, candidate) => {
  const rel = relative(base, candidate);
  return rel === '' || (!rel.startsWith(`..${sep}`) && rel !== '..' && !isAbsolute(rel));
};

export function validateProductionEnvironment(env = process.env) {
  const errors = [];
  for (const key of ['DATABASE_URL', 'MANUS_JWT_SECRET', 'OWNER_OPEN_ID']) {
    if (typeof env[key] !== 'string' || !env[key].trim()) errors.push(`Variável obrigatória ausente: ${key}.`);
  }
  if (env.NODE_ENV !== 'production') errors.push('NODE_ENV deve ser exatamente production.');
  if (env.MANUS_JWT_SECRET && env.MANUS_JWT_SECRET.length < 32) errors.push('MANUS_JWT_SECRET deve ter pelo menos 32 caracteres.');
  if (env.DATABASE_URL) {
    try {
      const url = new URL(env.DATABASE_URL);
      if (!['mysql:', 'mysql2:'].includes(url.protocol) || !url.hostname || !url.pathname.replace(/^\//, '')) {
        errors.push('DATABASE_URL deve ser uma URL MySQL válida com host e banco.');
      }
      if (url.searchParams.has('ssl') && !['true', '1', 'preferred'].includes(url.searchParams.get('ssl'))) {
        errors.push('Parâmetro ssl de DATABASE_URL possui valor não reconhecido.');
      }
    } catch {
      errors.push('DATABASE_URL deve ser uma URL MySQL absoluta válida.');
    }
  }
  if (env.MANUS_API_KEY && !env.MANUS_API_URL) errors.push('MANUS_API_URL é obrigatória quando MANUS_API_KEY está configurada.');
  if (env.MANUS_API_URL) {
    try {
      const apiUrl = new URL(env.MANUS_API_URL);
      if (apiUrl.protocol !== 'https:' || !apiUrl.hostname || apiUrl.username || apiUrl.password) {
        errors.push('MANUS_API_URL deve usar HTTPS, possuir host e não conter credenciais embutidas.');
      }
    } catch {
      errors.push('MANUS_API_URL deve ser uma URL HTTPS absoluta válida.');
    }
  }
  if (env.PORT !== undefined && (!/^\d+$/.test(String(env.PORT)) || Number(env.PORT) < 1 || Number(env.PORT) > 65535)) {
    errors.push('PORT deve ser um número entre 1 e 65535.');
  }
  return errors;
}

export function validateRollbackEvidence(manifestPath, base = root) {
  const errors = [];
  const project = resolve(base);
  const target = resolve(project, manifestPath);
  if (!within(project, target)) return ['Plano de rollback fora da raiz do projeto.'];
  try {
    const stat = lstatSync(target);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size === 0) return ['Plano de rollback deve ser arquivo regular, não vazio e sem link simbólico.'];
    const real = realpathSync(target);
    if (!within(realpathSync(project), real)) return ['Plano de rollback resolve fora da raiz do projeto.'];
    const plan = JSON.parse(readFileSync(target, 'utf8'));
    for (const field of ['backupArtifact', 'restoreProcedure', 'rollbackOwner', 'verifiedAt']) {
      if (typeof plan[field] !== 'string' || !plan[field].trim()) errors.push(`Plano de rollback sem campo obrigatório: ${field}.`);
    }
    if (plan.backupArtifact) {
      const artifact = resolve(project, plan.backupArtifact);
      if (!within(project, artifact)) errors.push('Artefato de backup fora da raiz do projeto.');
      else if (!existsSync(artifact)) errors.push('Artefato de backup ausente, vazio ou não regular.');
      else {
        const artifactStat = lstatSync(artifact);
        if (!artifactStat.isFile() || artifactStat.isSymbolicLink() || artifactStat.size === 0) {
          errors.push('Artefato de backup ausente, vazio ou não regular.');
        } else {
          const realArtifact = realpathSync(artifact);
          if (!within(realpathSync(project), realArtifact)) errors.push('Artefato de backup resolve fora da raiz do projeto.');
        }
      }
    }
    if (plan.verifiedAt && Number.isNaN(Date.parse(plan.verifiedAt))) errors.push('verifiedAt deve ser uma data válida.');
  } catch (error) {
    errors.push(`Plano de rollback indisponível ou inválido: ${error.message}`);
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const production = process.argv.includes('--production');
  if (!production) {
    console.log('Gate local de release: execução somente de leitura; nenhuma migration, gravação ou publicação foi iniciada.');
    console.log('Para validar variáveis do ambiente de produção, execute com --production. Os valores nunca são exibidos.');
  } else {
    const errors = validateProductionEnvironment();
    if (errors.length) {
      console.error('Gate de ambiente de produção BLOQUEADO:');
      for (const error of errors) console.error(`- ${error}`);
      process.exitCode = 1;
    } else console.log('Variáveis obrigatórias do ambiente de produção validadas. Isso não aprova backup, migrations, build ou publicação.');
  }
}
