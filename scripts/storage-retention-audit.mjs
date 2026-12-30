import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const router = readFileSync(resolve(root, 'server/portalRouter.ts'), 'utf8');
const lifecycle = readFileSync(resolve(root, 'server/backupLifecycle.mjs'), 'utf8');
const checks = [
  ['Arquivamento de documento mantém objeto e muda apenas status', /\.set\(\{ status: "arquivada" \}\)/.test(router)],
  ['Cancelamento altera apenas uploads pendentes', /update\(customerFiles\)\.set\(\{ status: "cancelada" \}\)\.where\(and\(eq\(customerFiles\.id, input\.uploadId\), eq\(customerFiles\.status, "pendente"\)\)\)/.test(router)],
  ['Download de documentos exige status atual ou arquivado', /!isAvailableBackupStatus\(file\.status\)/.test(router) && /status === 'atual' \|\| status === 'arquivada'/.test(lifecycle)],
  ['Download de materiais exige status atual ou arquivado', /version\.status === "atual" \|\| version\.status === "arquivada"/.test(router)],
  ['Conclusão valida tamanho e existência antes de promover', /verifyPrivateObject\(file\.objectKey, file\.sizeBytes\)/.test(router) && /verifyPrivateObject\(pending\.objectKey, pending\.sizeBytes\)/.test(router)],
  ['Uploads possuem expiração de uma hora', (router.match(/60 \* 60 \* 1000/g) ?? []).length >= 3],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
