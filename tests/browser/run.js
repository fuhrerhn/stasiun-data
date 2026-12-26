// Menjalankan semua pengujian browser bersamaan. Pemakaian: npm run test:browser
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const files = process.argv.slice(2).length ? process.argv.slice(2) : ['learning-flow', 'sql-and-finish', 'other-pages', 'every-page', 'guided-sessions', 'topics', 'two-devices', 'old-progress', 'keyboard', 'interface'];
const codes = await Promise.all(files.map((name) => new Promise((resolve) => {
  spawn(process.execPath, [fileURLToPath(new URL(`${name}.js`, import.meta.url))], { stdio: 'inherit' }).on('exit', resolve);
})));
process.exitCode = codes.some(Boolean) ? 1 : 0;
