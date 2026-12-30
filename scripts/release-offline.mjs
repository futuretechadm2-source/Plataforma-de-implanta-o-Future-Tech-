import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const nativeTests = [
  'scripts/access-control-audit.test.mjs',
  'scripts/database-integrity.test.mjs',
  'scripts/data-model-audit.test.mjs',
  'scripts/file-integrity-audit.test.mjs',
  'scripts/release-preflight.test.mjs',
  'scripts/release-offline.test.mjs',
  'scripts/storage-recovery.test.mjs',
  'scripts/storage-retention-audit.test.mjs',
  'scripts/storage-security-boundaries.test.mjs',
  'scripts/homologation-safety.test.mjs',
  'scripts/homologation-evidence.test.mjs',
  'scripts/production-release-gate.test.mjs',
  'server/_core/publicOrigin.test.mjs',
  'server/_core/storageProxyDiagnostics.test.mjs',
  'server/_core/storageProxyPath.test.mjs',
  'scripts/dependency-lock-audit.test.mjs',
  'scripts/migration-chain-audit.test.mjs',
  'scripts/technical-audit.test.mjs',
];
const checks = [
  ['Testes nativos', ['--test', ...nativeTests]],
  ['Controle de acesso e recuperação', ['scripts/access-control-audit.mjs']],
  ['Integridade do banco', ['scripts/database-integrity.mjs']],
  ['Modelo de dados', ['scripts/data-model-audit.mjs']],
  ['Segurança do armazenamento', ['scripts/storage-controls-audit.mjs']],
  ['Ciclo de vida do armazenamento', ['scripts/storage-retention-audit.mjs']],
  ['Auditoria de segurança da aplicação', ['scripts/security-audit.mjs']],
  ['Pré-verificação estrutural', ['scripts/release-preflight.mjs']],
  ['Auditoria técnica', ['scripts/technical-audit.mjs']],
  ['Controle de release e rollback', ['scripts/production-release-gate.mjs']],
  ['Consistência do lockfile', ['scripts/dependency-lock-audit.mjs']],
  ['Cadeia de migrations', ['scripts/migration-chain-audit.mjs']],
];
let failed = false;
for (const [label, args] of checks) {
  console.log(`\n===== ${label} =====`);
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit', env: process.env });
  if (result.error || result.status !== 0) {
    failed = true;
    console.error(`${label}: FALHOU${result.error ? ` — ${result.error.message}` : ''}`);
  }
}
console.log(failed
  ? '\nValidação offline reprovada. Não publique até revisar as falhas e alertas.'
  : '\nValidação offline concluída. TypeScript, testes Vitest, build e serviços externos ainda precisam de validação no ambiente completo.');
if (failed) process.exitCode = 1;
