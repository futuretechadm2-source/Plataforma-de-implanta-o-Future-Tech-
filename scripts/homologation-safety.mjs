import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const isolatedName = /(^|[_-])(test|testing|sandbox|homolog)([_-]|$)/i;

function parseDatabaseUrl(value, label, errors) {
  try {
    const parsed = new URL(value ?? '');
    if (!['mysql:', 'mysql2:'].includes(parsed.protocol)) {
      errors.push(`${label} deve usar o protocolo MySQL.`);
      return null;
    }
    const database = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
    if (!parsed.hostname || !database) {
      errors.push(`${label} deve informar host e nome do banco.`);
      return null;
    }
    return { host: parsed.hostname.toLowerCase(), port: parsed.port || '3306', database };
  } catch {
    errors.push(`${label} deve ser uma URL MySQL absoluta válida.`);
    return null;
  }
}

export function validateHomologationConfig(env = process.env, root = process.cwd()) {
  const errors = [];
  if (env.MANUS_WEBDEV_TEST_ACTIVE !== '1') errors.push('MANUS_WEBDEV_TEST_ACTIVE deve ser 1 para habilitar testes E2E.');
  if (env.MANUS_WEBDEV_TEST_ALLOW_MUTATIONS !== '1') errors.push('MANUS_WEBDEV_TEST_ALLOW_MUTATIONS deve ser 1 para autorizar gravações de teste.');
  if (env.MANUS_WEBDEV_TEST_ENV !== 'isolated') errors.push('MANUS_WEBDEV_TEST_ENV deve ser exatamente isolated.');

  let target;
  try {
    target = new URL(env.MANUS_WEBDEV_TEST_BASE_URL ?? '');
    if (!['https:', 'http:'].includes(target.protocol)) errors.push('A URL de homologação deve usar HTTP(S).');
    if (target.username || target.password) errors.push('A URL de homologação não pode conter credenciais embutidas.');
  } catch {
    errors.push('MANUS_WEBDEV_TEST_BASE_URL deve ser uma URL absoluta válida.');
  }

  let production;
  if (!env.MANUS_PRODUCTION_URL?.trim()) {
    errors.push('MANUS_PRODUCTION_URL é obrigatória para comparar e bloquear a origem produtiva.');
  } else {
    try {
      production = new URL(env.MANUS_PRODUCTION_URL);
      if (!['https:', 'http:'].includes(production.protocol)) errors.push('MANUS_PRODUCTION_URL deve usar HTTP(S).');
      if (target && target.origin === production.origin) errors.push('A URL de teste aponta para a mesma origem de produção; execução bloqueada.');
    } catch {
      errors.push('MANUS_PRODUCTION_URL configurada não é uma URL válida.');
    }
  }

  const databaseName = env.MANUS_WEBDEV_TEST_DATABASE_NAME ?? '';
  if (!isolatedName.test(databaseName)) errors.push('MANUS_WEBDEV_TEST_DATABASE_NAME deve identificar explicitamente um banco isolado (test, sandbox ou homolog).');
  const testDb = parseDatabaseUrl(env.DATABASE_URL, 'DATABASE_URL de teste', errors);
  const productionDb = parseDatabaseUrl(env.MANUS_PRODUCTION_DATABASE_URL, 'MANUS_PRODUCTION_DATABASE_URL', errors);
  if (testDb && databaseName && testDb.database !== databaseName) {
    errors.push('O nome do banco em DATABASE_URL não corresponde a MANUS_WEBDEV_TEST_DATABASE_NAME.');
  }
  if (testDb && productionDb && testDb.host === productionDb.host && testDb.port === productionDb.port && testDb.database === productionDb.database) {
    errors.push('DATABASE_URL aponta para o mesmo host e banco de produção; execução bloqueada.');
  }

  const adminHeader = env.MANUS_E2E_AUTH_HEADER ?? '';
  if (!/^Bearer\s+\S+$/i.test(adminHeader.trim())) errors.push('MANUS_E2E_AUTH_HEADER deve conter um token Bearer administrativo exclusivo de homologação.');
  if (!env.MANUS_E2E_USER_TOKEN_FILE?.trim()) {
    errors.push('MANUS_E2E_USER_TOKEN_FILE para perfil não administrativo ausente.');
  } else {
    const tokenPath = resolve(root, env.MANUS_E2E_USER_TOKEN_FILE);
    if (!existsSync(tokenPath)) errors.push('Arquivo do token de usuário de teste não encontrado.');
    else {
      const userToken = readFileSync(tokenPath, 'utf8').trim();
      if (!userToken) errors.push('Arquivo do token de usuário de teste está vazio.');
      else if (userToken === adminHeader.trim().replace(/^Bearer\s+/i, '')) errors.push('Tokens administrativo e não administrativo devem ser diferentes.');
    }
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = validateHomologationConfig();
  if (errors.length) {
    console.error('Configuração E2E bloqueada:');
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } else {
    console.log('Configuração E2E isolada validada. Execute os testes somente no ambiente autorizado.');
  }
}
