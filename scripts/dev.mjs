// Dev launcher: starts the local API server (scripts/dev-api.mjs on :3001) and
// the Vite dev server (:5173) together, so `npm run dev` runs the whole app.
// Vite proxies /api → the API server (see vite.config.js). Ctrl-C stops both.

import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');

const procs = [
  ['api', process.execPath, ['--env-file-if-exists=.env', join(here, 'dev-api.mjs')]],
  ['web', join(ROOT, 'node_modules', '.bin', 'vite'), []],
];

const children = procs.map(([name, cmd, args]) => {
  const child = spawn(cmd, args, { cwd: ROOT, stdio: 'inherit', env: process.env });
  child.on('exit', (code) => {
    console.log(`[dev] ${name} exited (${code}); shutting down.`);
    shutdown();
  });
  return child;
});

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of children) c.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
