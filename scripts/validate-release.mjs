import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const expected = /^pnpm@(\d+\.\d+\.\d+)$/.exec(pkg.packageManager ?? '')?.[1];
const packageManager = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm';

function run(args, label) {
  console.log(`\n=== ${label}: ${packageManager} ${args.join(' ')} ===`);
  const result = spawnSync(packageManager, args, {
    stdio: 'inherit',
    env: process.env,
    shell: process.platform === 'win32',
  });
  if (result.error) throw new Error(`Não foi possível executar ${label}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${label} falhou (código ${result.status ?? 'indeterminado'}).`);
}

try {
  if (!expected) throw new Error('packageManager não declara uma versão exata de pnpm.');
  const version = spawnSync(packageManager, ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
  if (version.error || version.status !== 0) throw new Error(`pnpm indisponível: ${version.error?.message ?? version.stderr ?? 'falha ao consultar versão'}`);
  if (version.stdout.trim() !== expected) throw new Error(`Versão incompatível: esperado pnpm ${expected}, encontrado ${version.stdout.trim()}.`);

  run(['check'], 'TypeScript');
  run(['test'], 'Testes automatizados');
  run(['build'], 'Build de produção');
  console.log('\nValidação local concluída: TypeScript, testes e build aprovados.');
} catch (error) {
  console.error(`\nValidação reprovada ou inconclusiva. Não publique este pacote.\n${error.message}`);
  process.exitCode = 1;
}
