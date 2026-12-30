import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, lstatSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = process.cwd();
const excluded = new Set(['.git', 'node_modules', 'dist', 'coverage', '.next', '.turbo']);
const files = [];
function walk(dir) {
  for (const name of readdirSync(dir).sort()) {
    if (excluded.has(name)) continue;
    const full = join(dir, name);
    const rel = relative(root, full).replaceAll('\\', '/');
    const st = lstatSync(full);
    if (st.isSymbolicLink()) continue;
    if (st.isDirectory()) walk(full);
    else if (st.isFile() && !/(^|\/)(\.env(?:\..*)?|.*\.pem|.*\.key)$/i.test(rel) && !rel.endsWith('.zip')) {
      const data = readFileSync(full);
      files.push({ path: rel, bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') });
    }
  }
}
walk(root);
const manifest = { algorithm: 'sha256', generatedAt: new Date().toISOString(), scope: 'tracked project files excluding secrets, archives, dependencies and build output', fileCount: files.length, files };
console.log(JSON.stringify(manifest, null, 2));
console.error(`Integridade calculada: ${files.length} arquivos; nenhum arquivo foi alterado.`);
