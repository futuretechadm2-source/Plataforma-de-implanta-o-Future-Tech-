import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const main = readFileSync(resolve(root, 'client/src/main.tsx'), 'utf8');
const portal = readFileSync(resolve(root, 'client/src/pages/Portal.next.tsx'), 'utf8');
const active = readFileSync(resolve(root, 'client/src/pages/ActiveClients.next.tsx'), 'utf8');
const checks = [
  ['Cache de consultas evita recarregamentos imediatos', /staleTime: 30_000/.test(main)],
  ['Cache inativo possui prazo de coleta definido', /gcTime: 5 \* 60_000/.test(main)],
  ['Falhas de consulta têm política de repetição limitada', /retry: 1/.test(main)],
  ['Mutações não repetem operações de gravação automaticamente', /mutations: \{ retry: false \}/.test(main)],
  ['Resumo do painel reduz polling para 30 segundos', /dashboard\.summary\.useQuery\(undefined, \{ refetchInterval: 30000 \}\)/.test(portal)],
  ['Fila de suporte reduz polling para 30 segundos', /refetchInterval: 30000/.test(portal.slice(portal.indexOf('function Support()')))],
  ['Telas de clientes ativos usam polling de 30 segundos', (active.match(/refetchInterval: 30000/g) ?? []).length >= 4],
  ['Monitoramento mantém atualização de 30 segundos', /activeMonitoringAlerts\.useQuery\(undefined, \{ refetchInterval: 30000 \}\)/.test(portal)],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
