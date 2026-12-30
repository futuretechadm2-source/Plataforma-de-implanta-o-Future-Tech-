import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const integration = readFileSync(resolve(root, 'server/portal.integration.test.ts'), 'utf8');
const safety = readFileSync(resolve(root, 'scripts/homologation-safety.mjs'), 'utf8');
const checks = [
  ['Suite de integração fica desativada por padrão', /const isolated = process\.env\.MANUS_WEBDEV_TEST_ACTIVE === "1";[\s\S]*const suite = isolated \? describe : describe\.skip/.test(integration)],
  ['Gravações E2E exigem confirmação explícita de ambiente isolado', /MANUS_WEBDEV_TEST_ALLOW_MUTATIONS !== '1'/.test(safety) && /MANUS_WEBDEV_TEST_ENV !== 'isolated'/.test(safety)],
  ['Origem de teste não pode coincidir com a origem de produção', /target\.origin === production\.origin/.test(safety)],
  ['Banco de teste precisa ter nome isolado', /isolatedName\.test\(databaseName\)/.test(safety)],
  ['Banco de teste é comparado com o banco de produção', /testDb\.host === productionDb\.host[\s\S]*testDb\.database === productionDb\.database/.test(safety)],
  ['Perfis administrativo e comum usam tokens distintos', /userToken === adminHeader\.trim\(\)\.replace/.test(safety)],
  ['Testes de integração cobrem clientes, implantações e artefatos', /portal\.deployments\.create\.mutate/.test(integration) && /portal\.deployments\.artifacts\.createUploadTarget\.mutate/.test(integration) && /portal\.customers\.files\.createUploadTarget\.mutate/.test(integration)],
  ['Testes verificam bloqueio de usuário sem perfil administrativo', /expectTrpcCode\(user\.portal\.deployments\.artifacts\.list\.query/.test(integration) && /expectTrpcCode\(user\.portal\.customers\.files\.list\.query/.test(integration)],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
