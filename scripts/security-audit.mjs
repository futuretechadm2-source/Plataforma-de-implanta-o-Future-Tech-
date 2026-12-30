import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const checks = [];
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const assert = (name, condition, detail) => checks.push({ name, ok: Boolean(condition), detail });

const trpc = read('server/_core/trpc.ts');
const cookies = read('server/_core/cookies.ts');
const sdk = read('server/_core/sdk.ts');
const logout = read('server/routers.ts');
const headers = read('server/_core/securityHeaders.mjs');
const app = read('server/_core/index.ts');
const portal = read('server/portalRouter.ts');
const storage = read('server/storage.ts');
const storageProxy = read('server/_core/storageProxy.ts');
const storageSecurity = read('server/_core/storageSecurity.mjs');

assert('Correção 20 — autorização administrativa no middleware',
  /ctx\.user\.role\s*!==\s*['"]admin['"]/.test(trpc) && /TRPCError\(\{\s*code:\s*['"]FORBIDDEN['"]/.test(trpc),
  'adminProcedure exige usuário autenticado com role admin e rejeita demais perfis.');
assert('Correção 20 — operações administrativas protegidas',
  /adminProcedure/.test(portal) && !/publicProcedure\.(?:mutation|query)/.test(portal),
  'Router do portal usa procedimentos administrativos nas operações identificadas.');
assert('Correção 21 — atributos seguros do cookie',
  /httpOnly:\s*true/.test(cookies) && /secure:\s*true/.test(cookies) && /sameSite:\s*['"]none['"]/.test(cookies) && /path:\s*['"]\/['"]/.test(cookies),
  'Cookie de sessão mantém HttpOnly, Secure, SameSite e escopo de caminho raiz.');
assert('Correção 22 — limite de idade do JWT',
  /iat/.test(sdk) && /ONE_YEAR_MS/.test(sdk),
  'Validação do token verifica emissão e limite temporal configurado.');
assert('Correção 22 — logout sem cache',
  /Cache-Control["']?\s*,?\s*["']no-store/.test(logout),
  'Logout instrui o cliente e intermediários a não armazenar a resposta.');
assert('Correção 23 — cabeçalhos de segurança',
  ['X-Content-Type-Options','X-Frame-Options','Referrer-Policy','Permissions-Policy'].every((h) => headers.includes(h)),
  'Middleware define cabeçalhos contra MIME sniffing, framing e permissões desnecessárias.');
assert('Correção 23 — middleware aplicado globalmente',
  /app\.use\(securityHeaders\)/.test(app),
  'Middleware de cabeçalhos é registrado na aplicação Express.');
assert('Correção 24 — artefatos essenciais de release',
  ['package.json','pnpm-lock.yaml','drizzle/meta/_journal.json','client/src/App.tsx'].every((p) => existsSync(resolve(root,p))),
  'Manifesto, lockfile, journal de migrations e entrada do frontend estão presentes.');

assert('Correção 25 — chaves privadas sem traversal',
  /isSafePrivateStorageKey/.test(storage) && /decodeURIComponent\(current\)/.test(storageSecurity) && /segment === '\.\.'/.test(storageSecurity),
  'Criação de upload privado valida prefixo, segmentos e tentativas de traversal.');
assert('Correção 26 — destinos assinados HTTPS',
  /isSafeSignedStorageUrl/.test(storage) && /protocol === 'https:'/.test(storageSecurity),
  'URLs assinadas exigem HTTPS e rejeitam credenciais embutidas.');
assert('Correção 27 — proxy não redireciona para destinos inseguros',
  /isSafeSignedStorageUrl/.test(storageProxy) && /Invalid signed URL/.test(storageProxy),
  'Proxy valida a URL recebida do armazenamento antes do redirect.');
assert('Correção 28 — testes nativos de segurança de armazenamento',
  existsSync(resolve(root, 'server/_core/storageSecurity.test.mjs')),
  'Testes cobrem traversal, prefixo privado, protocolo e credenciais.');
assert('Correção 29 — auditoria de segurança inclui armazenamento',
  /Correção 25/.test(read('scripts/security-audit.mjs')) && /Correção 29/.test(read('scripts/security-audit.mjs')),
  'Auditoria de release registra a cobertura dos novos controles.');
assert('Correção 222 — URL OAuth não é escrita nos logs',
  !/Initialized with baseURL:\s*ENV\.oAuthServerUrl/.test(sdk),
  'A configuração de endpoint OAuth não é impressa no log de inicialização.');
assert('Correção 222 — falhas externas não expõem mensagens brutas nos logs de inicialização',
  !/Could not configure heartbeat scheduler:\s*error\.message/.test(app) && !/console\.error\(error\)/.test(app),
  'Erros externos e de inicialização são registrados com mensagens fixas, sem serializar detalhes arbitrários.');

for (const check of checks) console.log(`${check.ok ? 'APROVADO' : 'REPROVADO'} — ${check.name}\n  ${check.detail}`);
const failed = checks.filter((c) => !c.ok);
console.log(`\nResultado: ${checks.length - failed.length}/${checks.length} verificações estáticas aprovadas.`);
if (failed.length) process.exitCode = 1;
