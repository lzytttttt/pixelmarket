#!/usr/bin/env node
// Lightweight architecture guard: every local import target must exist and the module graph must stay acyclic.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const srcRoot = path.join(root, 'src');

function listJs(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listJs(full);
    if (entry.isFile() && entry.name.endsWith('.js')) return [full];
    return [];
  });
}

const files = listJs(srcRoot);
const graph = new Map();
const missing = [];
const importPattern = /\b(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"](\.[^'"]+)['"]/g;
for (const file of files) {
  const code = fs.readFileSync(file, 'utf8');
  const deps = [];
  for (const match of code.matchAll(importPattern)) {
    const target = path.resolve(path.dirname(file), match[1]);
    if (!fs.existsSync(target)) missing.push(`${path.relative(root, file)} -> ${match[1]}`);
    else deps.push(target);
  }
  graph.set(file, [...new Set(deps)]);
}

// Tarjan strongly connected components.
let index = 0;
const low = new Map();
const stack = [];
const onStack = new Set();
const components = [];
function strongConnect(node) {
  low.set(node, index);
  const myIndex = index;
  index += 1;
  stack.push(node);
  onStack.add(node);
  for (const dep of graph.get(node) ?? []) {
    if (!low.has(dep)) {
      strongConnect(dep);
      low.set(node, Math.min(low.get(node), low.get(dep)));
    } else if (onStack.has(dep)) {
      low.set(node, Math.min(low.get(node), low.get(dep)));
    }
  }
  if (low.get(node) === myIndex) {
    const component = [];
    let member;
    do {
      member = stack.pop();
      onStack.delete(member);
      component.push(member);
    } while (member !== node);
    if (component.length > 1 || (graph.get(node) ?? []).includes(node)) components.push(component);
  }
}
for (const file of files) if (!low.has(file)) strongConnect(file);

if (missing.length) {
  console.error('Missing local imports:\n' + missing.map((m) => '  - ' + m).join('\n'));
}
if (components.length) {
  console.error('Circular dependencies detected:');
  for (const component of components) {
    console.error('  - ' + component.map((f) => path.relative(root, f).replaceAll('\\', '/')).join(' -> '));
  }
}
if (missing.length || components.length) process.exit(1);
console.log(`PASS: ${files.length} source modules, no circular dependencies, all local imports resolve.`);
