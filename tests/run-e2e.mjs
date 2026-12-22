#!/usr/bin/env node
// Build the app, serve dist/ through Vite preview on a free local port, then run the real-browser e2e suite.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { build, preview } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
process.chdir(root);

const freePort = () => new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
});

const outDir = path.join(root, 'tests', 'output', 'vite-preview');
fs.rmSync(outDir, { recursive: true, force: true });

await build({ root, logLevel: 'warn' });
const port = await freePort();
const server = await preview({
  root,
  logLevel: 'warn',
  preview: { host: '127.0.0.1', port, strictPort: true },
});

let code = 1;
try {
  const url = server.resolvedUrls.local[0];
  console.log(`[test:e2e] preview ${url}`);
  const args = [path.join(root, 'tests', 'e2e.mjs'), '--base', url, '--out', outDir, '--label', 'vite-preview', ...process.argv.slice(2)];
  const child = spawn(process.execPath, args, { stdio: 'inherit', cwd: root });
  code = await new Promise((resolve) => child.on('exit', (exitCode) => resolve(exitCode ?? 1)));
} finally {
  await new Promise((resolve) => server.httpServer.close(resolve));
}
process.exit(code);
