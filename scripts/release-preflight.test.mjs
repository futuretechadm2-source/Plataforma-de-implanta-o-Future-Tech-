import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { validateProject } from './release-preflight.mjs';

function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'ft-release-'));
  const pkg = {
    name: 'fixture-portal',
    version: '1.0.0',
    packageManager: 'pnpm@10.18.0',
    scripts: { check: 'tsc --noEmit', test: 'vitest run', build: 'vite build' },
  };
  writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
  writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: \"9.0\"\nsettings:\nimporters:\n  .:\npackages:\nsnapshots:\n');
  for (const file of ['client/src/App.tsx', 'server/_core/index.ts', 'drizzle/meta/_journal.json']) {
    const path = join(root, file);
    mkdirSync(join(path, '..'), { recursive: true });
    writeFileSync(path, '{}');
  }
  return root;
}

const clean = (root, fn) => { try { fn(); } finally { rmSync(root, { recursive: true, force: true }); } };

test('aprova estrutura mínima e scripts necessários', () => {
  const root = fixture();
  clean(root, () => assert.deepEqual(validateProject(root), []));
});

test('reprova lockfile ausente e script obrigatório ausente', () => {
  const root = fixture();
  clean(root, () => {
    rmSync(join(root, 'pnpm-lock.yaml'));
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    delete pkg.scripts.test;
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    const errors = validateProject(root);
    assert.ok(errors.some((item) => item.includes('pnpm-lock.yaml')));
    assert.ok(errors.some((item) => item.includes('test')));
  });
});

test('reprova lockfile com versão incompatível com pnpm 10', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "6.0"\n');
    assert.ok(validateProject(root).some((item) => item.includes('incompatível')));
  });
});

test('reprova package.json por link simbólico', () => {
  const root = fixture();
  clean(root, () => {
    const original = join(root, 'package.json');
    const outside = join(root, 'package-copy.json');
    writeFileSync(outside, '{}');
    rmSync(original);
    symlinkSync(outside, original);
    assert.ok(validateProject(root).some((item) => item.includes('link simbólico')));
  });
});

test('reprova arquivo estrutural por link simbólico', () => {
  const root = fixture();
  clean(root, () => {
    const target = join(root, 'server/_core/index.ts');
    const outside = join(root, 'server/_core/index-copy.ts');
    writeFileSync(outside, 'export {};');
    rmSync(target);
    symlinkSync(outside, target);
    assert.ok(validateProject(root).some((item) => item.includes('link simbólico')));
  });
});

test('reprova package.json com raiz JSON que não é objeto', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'package.json'), '[]');
    assert.ok(validateProject(root).some((item) => item.includes('objeto JSON')));
  });
});

test('CLI resolve a raiz pelo próprio script mesmo chamado de outro diretório', () => {
  const script = fileURLToPath(new URL('./release-preflight.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [script], { cwd: tmpdir(), encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

import { readFileSync } from 'node:fs';


test('reprova raiz do projeto por link simbólico', () => {
  const root = fixture();
  const alias = `${root}-alias`;
  clean(root, () => {
    symlinkSync(root, alias, 'dir');
    try {
      assert.ok(validateProject(alias).some((item) => item.includes('raiz do projeto')));
    } finally {
      rmSync(alias, { force: true });
    }
  });
});

test('reprova nome de pacote ausente e versão inválida', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.name = '  ';
    pkg.version = 'versao-invalida';
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    const errors = validateProject(root);
    assert.ok(errors.some((item) => item.includes('nome de pacote')));
    assert.ok(errors.some((item) => item.includes('versão semântica')));
  });
});

test('reprova scripts quando não são um objeto', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.scripts = [];
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('scripts deve ser um objeto')));
  });
});

test('reprova dependência com especificador vazio', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.dependencies = { react: ' ' };
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('Dependência inválida')));
  });
});

test('reprova lockfile sem seções estruturais ou importer raiz', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: \"9.0\"\nsettings:\nimporters:\npackages:\n');
    const errors = validateProject(root);
    assert.ok(errors.some((item) => item.includes('snapshots')));
    assert.ok(errors.some((item) => item.includes('importer raiz')));
  });
});


test('reprova comando de script declarado com valor não textual', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.scripts.lint = false;
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('Comando inválido no script lint')));
  });
});

test('reprova referência de patch ausente no lockfile', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: \"9.0\"\nsettings:\nimporters:\n  .:\npackages:\nsnapshots:\npatchedDependencies:\n  sample@1.0.0:\n    hash: abc\n    path: patches/missing.patch\n');
    assert.ok(validateProject(root).some((item) => item.includes('patches/missing.patch')));
  });
});

test('reprova referência de patch que tenta sair da raiz', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: \"9.0\"\nsettings:\nimporters:\n  .:\npackages:\nsnapshots:\npatchedDependencies:\n  sample@1.0.0:\n    hash: abc\n    path: ../outside.patch\n');
    assert.ok(validateProject(root).some((item) => item.includes('Caminho de patch inseguro')));
  });
});

test('reprova diretório informado como raiz do projeto', () => {
  const root = fixture();
  const file = join(root, 'not-a-directory');
  writeFileSync(file, 'x');
  clean(root, () => assert.ok(validateProject(file).some((item) => item.includes('precisa ser um diretório'))));
});

test('reprova nome de pacote fora das regras npm', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.name = 'Portal Inválido';
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('formato npm')));
  });
});

test('aceita pacote com escopo e versão semântica com metadados', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.name = '@future/portal-core';
    pkg.version = '1.2.3-rc.1+build.7';
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.deepEqual(validateProject(root), []);
  });
});

test('reprova versão semântica com zeros à esquerda ou prerelease incompleto', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.version = '01.2.3-';
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('versão semântica estrita')));
  });
});

test('reprova packageManager com versão não semântica exata', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.packageManager = 'pnpm@latest';
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('versão semântica estrita do pnpm')));
  });
});

test('reprova seção duplicada e importer raiz fora da seção importers', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\nimporters:\npackages:\n  .:\nsnapshots:\nsettings:\n');
    const errors = validateProject(root);
    assert.ok(errors.some((item) => item.includes('Seção duplicada')));
    assert.ok(errors.some((item) => item.includes('dentro da seção importers')));
  });
});

test('reprova nomes de dependências inválidos e inclui peerDependencies na validação', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.peerDependencies = { 'Pacote Inválido': '^1.0.0' };
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    assert.ok(validateProject(root).some((item) => item.includes('Nome de pacote inválido em peerDependencies')));
  });
});

test('reprova peerDependenciesMeta que aponta para peer ausente ou usa tipo inválido', () => {
  const root = fixture();
  clean(root, () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    pkg.peerDependencies = { react: '^18.0.0' };
    pkg.peerDependenciesMeta = { missing: { optional: true }, react: { optional: 'yes' } };
    writeFileSync(join(root, 'package.json'), JSON.stringify(pkg));
    const errors = validateProject(root);
    assert.ok(errors.some((item) => item.includes('peer inexistente')));
    assert.ok(errors.some((item) => item.includes('Metadados inválidos')));
  });
});

test('reprova lockfile com cabeçalho lockfileVersion duplicado', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nlockfileVersion: "9.0"\nsettings:\nimporters:\n  .:\npackages:\nsnapshots:\n');
    assert.ok(validateProject(root).some((item) => item.includes('exatamente um lockfileVersion')));
  });
});

test('reprova tabulação usada como indentação no lockfile', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\nimporters:\n\t.:\npackages:\nsnapshots:\n');
    assert.ok(validateProject(root).some((item) => item.includes('tabulação em indentação')));
  });
});

test('valida apenas caminhos de patch dentro de patchedDependencies', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\nimporters:\n  .:\npackages:\n  sample@1.0.0:\n    path: patches/metadata-only.patch\nsnapshots:\n');
    assert.deepEqual(validateProject(root), []);
  });
});

test('reprova patch file que seja link simbólico', () => {
  const root = fixture();
  clean(root, () => {
    const patches = join(root, 'patches');
    mkdirSync(patches);
    const target = join(root, 'outside.patch');
    writeFileSync(target, 'diff --git a/a b/a');
    symlinkSync(target, join(patches, 'unsafe.patch'));
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\nimporters:\n  .:\npackages:\nsnapshots:\npatchedDependencies:\n  sample@1.0.0:\n    hash: abc\n    path: patches/unsafe.patch\n');
    assert.ok(validateProject(root).some((item) => item.includes('link simbólico')));
  });
});

test('Correção 100: reprova seção patchedDependencies duplicada', () => {
  const root = fixture();
  clean(root, () => {
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\npatchedDependencies:\nimporters:\n  .:\npackages:\nsnapshots:\npatchedDependencies:\n');
    assert.ok(validateProject(root).some((item) => item.includes('patchedDependencies duplicada')));
  });
});

test('Correção 101: exige hash SHA-256 válido para cada patch', () => {
  const root = fixture();
  clean(root, () => {
    mkdirSync(join(root, 'patches'));
    writeFileSync(join(root, 'patches/sample.patch'), 'diff --git a/a b/a\n');
    writeFileSync(join(root, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\nsettings:\npatchedDependencies:\n  sample@1.0.0:\n    hash: xyz\n    path: patches/sample.patch\nimporters:\n  .:\npackages:\nsnapshots:\n');
    assert.ok(validateProject(root).some((item) => item.includes('Hash inválido ou ausente')));
  });
});

test('Correção 102: impede reutilização de um mesmo arquivo de patch', () => {
  const root = fixture();
  clean(root, () => {
    mkdirSync(join(root, 'patches'));
    writeFileSync(join(root, 'patches/shared.patch'), 'diff --git a/a b/a\n');
    const hash = 'a'.repeat(64);
    writeFileSync(join(root, 'pnpm-lock.yaml'), `lockfileVersion: "9.0"\nsettings:\npatchedDependencies:\n  sample@1.0.0:\n    hash: ${hash}\n    path: patches/shared.patch\n  other@1.0.0:\n    hash: ${hash}\n    path: patches/shared.patch\nimporters:\n  .:\npackages:\nsnapshots:\n`);
    assert.ok(validateProject(root).some((item) => item.includes('reutilizado por mais de uma dependência')));
  });
});

test('Correção 103: rejeita caminhos de patch não normalizados', () => {
  const root = fixture();
  clean(root, () => {
    const hash = 'b'.repeat(64);
    writeFileSync(join(root, 'pnpm-lock.yaml'), `lockfileVersion: "9.0"\nsettings:\npatchedDependencies:\n  sample@1.0.0:\n    hash: ${hash}\n    path: patches\\\\sample.patch\nimporters:\n  .:\npackages:\nsnapshots:\n`);
    assert.ok(validateProject(root).some((item) => item.includes('não normalizado')));
  });
});

test('Correção 104: reprova arquivo de patch vazio', () => {
  const root = fixture();
  clean(root, () => {
    mkdirSync(join(root, 'patches'));
    writeFileSync(join(root, 'patches/empty.patch'), '');
    const hash = 'c'.repeat(64);
    writeFileSync(join(root, 'pnpm-lock.yaml'), `lockfileVersion: "9.0"\nsettings:\npatchedDependencies:\n  sample@1.0.0:\n    hash: ${hash}\n    path: patches/empty.patch\nimporters:\n  .:\npackages:\nsnapshots:\n`);
    assert.ok(validateProject(root).some((item) => item.includes('Arquivo de patch vazio')));
  });
});
