import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const router = readFileSync(resolve(root, 'server/portalRouter.ts'), 'utf8');
const storage = readFileSync(resolve(root, 'server/storage.ts'), 'utf8');
const lifecycle = readFileSync(resolve(root, 'server/backupLifecycle.mjs'), 'utf8');
const checks = [
  ['Pacotes de implantação são armazenados no namespace privado', /private\/portal\/customers\/\$\{deployment\.customerId\}\/deployments\/\$\{deployment\.id\}\/Backups\//.test(router)],
  ['Upload exige tamanho inteiro positivo e limita a 1 GiB', /fileSize: z\.number\(\)\.int\(\)\.positive\(\)\.max\(1024 \* 1024 \* 1024\)/.test(router)],
  ['Upload pendente expira após uma hora', /expiresAt: new Date\(Date\.now\(\) \+ 60 \* 60 \* 1000\)/.test(router)],
  ['Expiração é aplicada inclusive no instante exato do limite', /expiry <= now/.test(lifecycle) && /isUploadExpired\(pending\.expiresAt\)/.test(router) && /isUploadExpired\(file\.expiresAt\)/.test(router)],
  ['Somente pacotes atuais ou arquivados são elegíveis para recuperação', /status === 'atual' \|\| status === 'arquivada'/.test(lifecycle) && /isAvailableBackupStatus\(artifact\.status\)/.test(router)],
  ['Conclusão rejeita upload expirado', /isUploadExpired\(pending\.expiresAt\)/.test(router)],
  ['Conclusão verifica o objeto e seu tamanho antes de ativar', /verifyPrivateObject\(pending\.objectKey, pending\.sizeBytes\)/.test(router) && /O pacote não foi localizado no armazenamento ou o tamanho recebido não corresponde/.test(router)],
  ['Pacote anterior é arquivado após ativação do novo', /\.set\(\{ status: "arquivada" \}\)[\s\S]{0,220}eq\(deploymentArtifacts\.status, "atual"\)/.test(router)],
  ['Download gera URL assinada temporária', /storageGetSignedUrl\(artifact\.objectKey, 300\)/.test(router)],
  ['URL assinada só é emitida para pacote atual ou arquivado', /!isAvailableBackupStatus\(artifact\.status\)/.test(router)],
  ['Armazenamento valida HTTPS das URLs assinadas', /isSafeSignedStorageUrl\(body\.url\)/.test(storage)],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
