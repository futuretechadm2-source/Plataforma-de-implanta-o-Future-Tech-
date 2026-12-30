import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(resolve(root, 'client/src/index.css'), 'utf8');
const checks = [
  ['Conteúdo principal permite encolhimento em telas estreitas', /\.workspace,[\s\S]*?\.page-wrap,[\s\S]*?\.table-wrap\s*\{\s*min-width: 0/.test(css)],
  ['Tabelas mantêm rolagem horizontal independente', /\.table-wrap\s*\{[^}]*overflow: auto/.test(css) && /overscroll-behavior-x: contain/.test(css)],
  ['Menu mobile possui alvo de toque de pelo menos 44 px', /\.mobile-menu,[\s\S]*?\.mobile-close\s*\{[^}]*min-width: 44px;[^}]*min-height: 44px/.test(css)],
  ['Links de navegação possuem altura mínima de 44 px', /\.nav-link\s*\{[^}]*min-height: 44px/.test(css)],
  ['Controles usam touch-action para reduzir atraso de toque', /button,[\s\S]*?textarea\s*\{[^}]*touch-action: manipulation/.test(css)],
  ['Foco de teclado permanece visível', /button:focus-visible,[\s\S]*?textarea:focus-visible\s*\{[^}]*outline: 2px solid var\(--ring\)/.test(css)],
  ['Layout mobile considera áreas seguras do dispositivo', /env\(safe-area-inset-left\)/.test(css) && /env\(safe-area-inset-right\)/.test(css)],
  ['Breakpoints de tablet e celular estão definidos', /@media \(max-width: 1000px\)/.test(css) && /@media \(max-width: 700px\)/.test(css)],
];
for (const [name, ok] of checks) console.log(`${ok ? 'APROVADO' : 'REPROVADO'} — ${name}`);
console.log(`Resultado: ${checks.filter(([, ok]) => ok).length}/${checks.length} aprovados.`);
if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
