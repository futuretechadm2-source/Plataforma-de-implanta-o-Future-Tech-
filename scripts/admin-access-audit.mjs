import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const client = fs.readFileSync(path.join(root, 'client/src/pages/Portal.next.tsx'), 'utf8');
const router = fs.readFileSync(path.join(root, 'server/portalRouter.ts'), 'utf8');
const checks = [
  ['listagem de usuários protegida por adminProcedure', /listUsers:\s*adminProcedure\.query/.test(router)],
  ['alteração de perfil protegida por adminProcedure', /changeRole:\s*adminProcedure/.test(router)],
  ['bloqueio no servidor contra autoalteração', /input\.userId === ctx\.user\.id/.test(router)],
  ['proteção da conta proprietária', /target\.openId === ENV\.ownerOpenId/.test(router)],
  ['identificador privado do proprietário não é enviado ao navegador', router.includes('return rows.map(({ openId, ...person })')],
  ['proteção do último administrador', /admins\.length <= 1/.test(router)],
  ['auditoria registrada na mesma transação da alteração', /tx\.insert\(adminAuditLogs\)/.test(router)],
  ['ordenação estável do histórico por data e ID', /orderBy\(desc\(adminAuditLogs\.createdAt\), desc\(adminAuditLogs\.id\)\)/.test(router)],
  ['busca por usuário disponível no painel', /aria-label="Buscar usuário"/.test(client)],
  ['filtro por perfil disponível no painel', /aria-label="Filtrar por perfil"/.test(client)],
  ['interface bloqueia alteração do próprio usuário', /disabled=\{isSelf \|\|/.test(client)],
  ['interface identifica a conta proprietária', /isProtectedOwner/.test(client)],
  ['estado vazio distingue ausência de resultados filtrados', /Nenhum usuário corresponde à busca e ao filtro/.test(client)],
];
let failed = 0;
for (const [name, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`);
  if (!passed) failed++;
}
console.log(`\n${checks.length - failed}/${checks.length} verificações aprovadas.`);
if (failed) process.exitCode = 1;
