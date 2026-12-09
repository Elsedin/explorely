import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const candidates = [
  join(root, 'client', 'dist', 'client', 'browser'),
  join(root, 'client', 'dist', 'client'),
];
const source = candidates.find((path) => existsSync(join(path, 'index.html')));

if (!source) {
  console.error('Angular build not found. Run "npm run build" in client/ first.');
  process.exit(1);
}

const target = join(root, 'server', 'wwwroot');
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(source, target, { recursive: true });

console.log(`Synced ${source} → ${target}`);
