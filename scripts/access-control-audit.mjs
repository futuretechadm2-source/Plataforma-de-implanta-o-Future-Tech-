import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const checks = [];
const add = (name, ok, detail) => checks.push({ name, ok: Boolean(ok), detail });

const trpc = read('server/_core/trpc.ts');
const context = read('server/_core/context.ts');
const portal = read('server/portalRouter.ts');
const db = read('server/db.ts');
const schema = read('drizzle/schema.ts');
const authTests = read('server/auth.teamRole.test.ts');

add('Autenticação obrigatória', /if\s*\(!ctx\.user\)/.test(trpc) && /UNAUTHORIZED/.test(trpc),
  'O middleware protegido deve rejeitar contexto sem usuário.');
add('Autorização administrativa por papel', /ctx\.user\.role\s*!==\s*['"]admin['"]/.test(trpc) && /FORBIDDEN/.test(trpc),
  'O middleware administrativo deve validar explicitamente role=admin.');
add('Falha de autenticação não cria identidade', /authenticateRequest/.test(context) && /user\s*=\s*null/.test(context),
  'Falha ao autenticar deve resultar em usuário nulo, nunca em identidade presumida.');
add('Router do portal não expõe procedimentos públicos', !/publicProcedure/.test(portal) && /adminProcedure/.test(portal),
  'As operações administrativas do portal devem usar adminProcedure.');
add('Mudança de papel protegida contra autoalteração', /input\.userId\s*===\s*ctx\.user\.id/.test(portal),
  'O administrador não pode alterar o próprio nível de acesso por esta operação.');
add('Proteção da conta proprietária', /target\.openId\s*===\s*ENV\.ownerOpenId/.test(portal) && /ctx\.user\.openId\s*!==\s*ENV\.ownerOpenId/.test(portal),
  'A conta proprietária não pode perder admin e somente ela pode conceder admin.');
add('Preservação do último administrador', /admins\.length\s*<=\s*1/.test(portal) && /\.for\(['"]update['"]\)/.test(portal),
  'A remoção do último admin é bloqueada após leitura transacional com lock.');
add('Auditoria transacional de alteração de papel', /d\.transaction\(async\s+tx/.test(portal) && /tx\.insert\(adminAuditLogs\)/.test(portal),
  'A mudança de papel e o registro de auditoria devem participar da mesma transação.');
add('Registro de auditoria com vínculo de ator', /actorId:\s*ctx\.user\.id/.test(portal) && /actorId: int\("actorId"\).*references\(\(\) => users\.id\)/s.test(schema),
  'O evento administrativo identifica o usuário responsável com chave estrangeira.');
add('Retry restrito a leituras', /isReadStatement\(args\[0\]\)/.test(db) && /isConnectionLost\(error\)/.test(db),
  'A repetição automática ocorre somente para SELECT/SHOW em falha de conexão.');
add('Escritas não repetidas automaticamente', /Writes are not retried/.test(db),
  'Operações de escrita não são repetidas automaticamente após perda de conexão.');
add('Cobertura de testes de identidade e papel', /normalizes upstream role/.test(authTests) && /never puts teamRole into long-lived JWTs/.test(authTests),
  'Existem testes para normalização de papel e ausência de papel de equipe no JWT persistente.');

for (const item of checks) console.log(`${item.ok ? 'APROVADO' : 'REPROVADO'} — ${item.name}\n  ${item.detail}`);
const failed = checks.filter((item) => !item.ok);
console.log(`\nResultado: ${checks.length - failed.length}/${checks.length} verificações aprovadas.`);
if (failed.length) process.exitCode = 1;
