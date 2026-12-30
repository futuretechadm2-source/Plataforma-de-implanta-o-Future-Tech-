import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readProjectFile = (path) => readFileSync(resolve(root, path), 'utf8');
const storage = readProjectFile('server/storage.ts');
const security = readProjectFile('server/_core/storageSecurity.mjs');
const router = readProjectFile('server/portalRouter.ts');
const checks = [
  ['Chaves privadas validadas antes de presign', /isSafePrivateStorageKey\(key\)/.test(storage)],
  ['URLs de upload exigem HTTPS seguro', /isSafeSignedStorageUrl\(body\.url\)/.test(storage)],
  ['URLs de download exigem HTTPS seguro', /isSafeSignedStorageUrl\(body\.url\)/.test(storage)],
  ['Download privado limita validade', /Math\.min\(3600,Math\.max\(60/.test(storage)],
  ['Verificação de objeto valida tamanho', /actualSize === expectedSize/.test(storage)],
  ['Upload de documentos exige MIME permitido', /isAllowedCustomerFileContentType\(input\.contentType\)/.test(router)],
  ['Upload de documentos exige tamanho positivo e máximo', /fileSize: z\.number\(\)\.int\(\)\.positive\(\)\.max\(/.test(router)],
  ['Listagem e download de documentos de clientes usam adminProcedure', /list: adminProcedure\.input\(z\.object\(\{ customerId: id \}\)\)/.test(router) && /getDownloadUrl: adminProcedure\.input\(z\.object\(\{ id \}\)\)/.test(router)],
  ['As três famílias de anexos protegem criação e download com adminProcedure', (router.match(/createUploadTarget: adminProcedure/g) ?? []).length === 3 && (router.match(/getDownloadUrl: adminProcedure/g) ?? []).length === 3],
  ['Chaves privadas bloqueiam traversal e separadores codificados', /decodeURIComponent\(current\)/.test(security) && /decoded === current/.test(security) && /segment === '\.\.'/.test(security)],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
