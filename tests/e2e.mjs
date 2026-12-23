#!/usr/bin/env node
/**
 * 萤湾水市 · 可复用交互回归脚本（真实浏览器）
 * ------------------------------------------------------------
 * Vite 版推荐在工作目录直接运行 `npm run test:e2e`（自动 build + preview + 本脚本）。
 * 也可手动执行：
 *   node tests/e2e.mjs
 *       → 启动内置 Node http 静态服务，按 URL 编码后的中文文件名打开原 HTML；
 *         输出到 tests/baseline/
 *   node tests/e2e.mjs --base http://127.0.0.1:4173/ --out tests/output/vite-preview
 *       → 对 Vite dev/preview 复用同一套真实键鼠交互与断言；
 *         输出到指定目录，不覆盖基线。
 *   node tests/e2e.mjs --out tests/baseline/run-1 --label original-run-1
 * 其他参数：
 *   --chrome <path>   Chrome 可执行文件（默认 C:\Program Files\Google\Chrome\Application\chrome.exe）
 *   --help
 *
 * 设计约束：
 *   - 只使用 playwright-core + 系统 Chrome，无其他 npm 依赖。
 *   - 不修改页面源码、不注入游戏全局变量、不调用游戏内部函数；所有操作均为
 *     真实键盘/鼠标/触屏事件与正常 DOM 读取；像素统计来自 canvas.getImageData。
 *   - 失败不会静默：每个断言都记录 PASS/FAIL 到 summary.json；有 FAIL 时退出码为 1。
 *
 * 动态画面说明：
 *   - 水面、行人、萤火虫、开始页飘浮动效持续动画。FNV-1a 32 位哈希是某一帧的精确
 *     快照，用于“非空 / 昼夜变化 / 状态变化”的判定，不用于跨运行逐字节相等比较。
 *   - 每处 canvas 采样 2-3 帧（间隔 120-150ms），同时记录平均亮度范围；跨运行回归
 *     请优先比较宽度/高度/length 与平均亮度区间（说明见 docs/VERIFICATION.md）。
 */

import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE = path.resolve(HERE, '..');
const ORIGINAL_HTML = '萤湾水市 (1).html';
const DEFAULT_CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const STORAGE_KEY = 'yingwan.market.story.1';
const DESKTOP = { width: 1440, height: 900, canvas: [635, 380] };
const MOBILE = { width: 390, height: 844, canvas: [297, 602] };

const T0 = Date.now();
const startedAt = new Date();
const logLines = [];
const summary = {
  harness: 'tests/e2e.mjs',
  version: 1,
  startedAt: startedAt.toISOString(),
  label: null,
  mode: null,
  baseUrl: null,
  outDir: null,
  env: {
    node: process.version,
    platform: process.platform,
    arch: process.arch,
    playwrightCore: null,
    chromePath: null,
    chromeVersion: null,
    headless: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
  },
  counts: { total: 0, passed: 0, failed: 0 },
  result: null,
  checks: [],
  failures: [],
  screenshots: [],
  canvas: {},
  evidence: {},
  diagnostics: {},
  notes: [
    'FNV-1a 32-bit hashes are computed over all raw RGBA bytes of canvas.getImageData(); they are per-frame snapshots, not cross-run stable identifiers.',
    'Screenshots include live animation (fireflies, water, walking NPCs, floating talisman); byte hashes are informational only. See REPORT.md for measured run-to-run tolerances.',
    'getImageData is read 2-3 times per sampling point; Chrome may emit a benign Canvas2D willReadFrequently console warning caused by this harness, not by the app.',
  ],
  timings: [],
};
let passed = 0;
let failed = 0;
let currentBase = null;
let currentOut = null;
const runtime = { browser: null, server: null, desktopContext: null, mobileContext: null };

function elapsedMs() {
  return Date.now() - T0;
}
function secs() {
  return (elapsedMs() / 1000).toFixed(2);
}
function log(message) {
  const line = `[+${secs()}s] ${message}`;
  console.log(line);
  logLines.push(line);
}
function round(n, digits = 3) {
  const p = 10 ** digits;
  return Math.round(n * p) / p;
}
function preview(v, max = 260) {
  const s = typeof v === 'string' ? v : JSON.stringify(v);
  if (s === undefined) return String(v);
  return s.length > max ? `${s.slice(0, max - 3)}...` : s;
}
function check(id, ok, expected, actual) {
  const entry = { id, ok: !!ok, expected, actual };
  summary.checks.push(entry);
  if (ok) {
    passed += 1;
    log(`PASS ${id}`);
  } else {
    failed += 1;
    summary.failures.push(id);
    log(`FAIL ${id} | expected=${preview(expected)} | actual=${preview(actual)}`);
  }
  return !!ok;
}
function checkEqual(id, actual, expected) {
  return check(id, JSON.stringify(actual) === JSON.stringify(expected), expected, actual);
}

function usage() {
  return [
    '萤湾水市 baseline capture',
    '',
    'Usage: node tests/e2e.mjs [options]',
    '',
    'Options:',
    '  --base <url>      Target URL. Omit to start the built-in static server for the original HTML.',
    '  --out <dir>       Output directory (default: tests/baseline).',
    '  --label <text>    Optional label stored in summary.json (e.g. original-run-1, vite-build).',
    '  --chrome <path>   Chrome executable (default: ' + DEFAULT_CHROME + ').',
    '  --help            Show this help.',
    '',
    'Examples:',
    '  node tests/e2e.mjs --out tests/baseline --label original-run-1',
    '  node tests/e2e.mjs --base http://127.0.0.1:4173/ --out tests/output/vite-preview --label vite-preview',
  ].join('\n');
}

function parseArgs(argv) {
  const args = {
    base: null,
    out: path.join(HERE, 'baseline'),
    label: null,
    chrome: process.env.CHROME_PATH || DEFAULT_CHROME,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const need = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${arg}`);
      i += 1;
      return argv[i];
    };
    if (arg === '--help' || arg === '-h') {
      console.log(usage());
      process.exit(0);
    } else if (arg === '--base') {
      args.base = need();
    } else if (arg.startsWith('--base=')) {
      args.base = arg.slice('--base='.length);
    } else if (arg === '--out') {
      args.out = need();
    } else if (arg.startsWith('--out=')) {
      args.out = arg.slice('--out='.length);
    } else if (arg === '--label') {
      args.label = need();
    } else if (arg.startsWith('--label=')) {
      args.label = arg.slice('--label='.length);
    } else if (arg === '--chrome') {
      args.chrome = need();
    } else if (arg.startsWith('--chrome=')) {
      args.chrome = arg.slice('--chrome='.length);
    } else {
      throw new Error(`Unknown argument: ${arg}\n\n${usage()}`);
    }
  }
  args.out = path.resolve(process.cwd(), args.out);
  return args;
}

function encodeUriComponentStrict(value) {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
}

/**
 * 用 Node 内置 http 服务原 HTML。
 * 默认地址显式使用 URL 编码后的中文文件名（含 %20/%28/%29），并验证服务器能解码回原文件名。
 * 原页是单文件（内含 base64 图），因此服务器只需响应这一个文件；其余路径返回 404
 * （Chrome 会自动请求的 /favicon.ico 404 属于无 icon 的基线现象，单独记录、不计为异常）。
 */
async function startOriginalServer() {
  const file = path.join(WORKSPACE, ORIGINAL_HTML);
  const html = await fsp.readFile(file);
  const decodedTarget = `/${ORIGINAL_HTML}`;
  const encodedTarget = `/${encodeUriComponentStrict(ORIGINAL_HTML)}`;
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let pathname;
      try {
        pathname = decodeURIComponent(url.pathname);
      } catch {
        res.writeHead(400, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('Bad Request');
        return;
      }
      if (pathname === decodedTarget || pathname === '/') {
        res.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'content-length': String(html.length),
          'cache-control': 'no-store',
        });
        res.end(req.method === 'HEAD' ? undefined : html);
        return;
      }
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
    } catch (error) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
      res.end(`Server error: ${String(error)}`);
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}${encodedTarget}`;
  summary.evidence.staticServer = {
    file: ORIGINAL_HTML,
    fileBytes: html.length,
    root: WORKSPACE,
    url,
    encodedPath: encodedTarget,
    decodedPath: decodedTarget,
    address: `127.0.0.1:${port}`,
  };
  log(`static server: ${url}`);
  log(`request path decodes to: ${decodedTarget}`);
  return { server, url, port };
}

// ---------------------------------------------------------------------------
// Small DOM / Playwright helpers
// ---------------------------------------------------------------------------

function wireDiagnostics(page, bucket) {
  page.on('console', (msg) => {
    const entry = {
      atMs: elapsedMs(),
      type: msg.type(),
      text: msg.text(),
      url: msg.location()?.url || null,
    };
    bucket.console.push(entry);
    if (entry.type === 'error') log(`[console error] ${entry.text} (${entry.url || 'no url'})`);
  });
  page.on('pageerror', (error) => {
    bucket.pageErrors.push({ atMs: elapsedMs(), message: error.message, stack: error.stack || null });
    log(`[pageerror] ${error.message}`);
  });
  page.on('response', (response) => {
    const status = response.status();
    if (status >= 400) bucket.httpErrors.push({ atMs: elapsedMs(), status, url: response.url() });
  });
  page.on('requestfailed', (request) => {
    bucket.requestFailures.push({
      atMs: elapsedMs(),
      url: request.url(),
      failure: request.failure()?.errorText || null,
    });
  });
}

function makeDiagnosticsBucket() {
  return { console: [], pageErrors: [], httpErrors: [], requestFailures: [] };
}

function finishDiagnostics(prefix, bucket) {
  const consoleErrors = bucket.console.filter((e) => e.type === 'error');
  const benign = [];
  const unexpected = [];
  for (const entry of consoleErrors) {
    let isFavicon = false;
    try {
      isFavicon = !!entry.url && new URL(entry.url).pathname.endsWith('/favicon.ico');
    } catch {
      isFavicon = false;
    }
    // Playwright 的 page 'response' 事件在本次 Chrome 版本中没有上报 favicon 请求，
    // 但 console 消息的 location.url 明确指向 /favicon.ico，且文本为 404。
    // 只有“/favicon.ico + 404 资源加载失败”才归为已知无害项；其他任何 console error 都会 FAIL。
    const favicon404 = isFavicon && /Failed to load resource.*404/i.test(entry.text || '');
    if (favicon404) benign.push(entry);
    else unexpected.push(entry);
  }
  const nonFaviconHttpErrors = bucket.httpErrors.filter((entry) => {
    try {
      return !(entry.status === 404 && new URL(entry.url).pathname.endsWith('/favicon.ico'));
    } catch {
      return true;
    }
  });
  const output = {
    consoleErrors: consoleErrors.length,
    benignFavicon404ConsoleErrors: benign,
    unexpectedConsoleErrors: unexpected,
    pageErrors: bucket.pageErrors,
    httpErrors: bucket.httpErrors,
    nonFaviconHttpErrors,
    requestFailures: bucket.requestFailures,
    consoleWarnings: bucket.console.filter((e) => e.type === 'warning').map((e) => ({ text: e.text, url: e.url })),
  };
  summary.diagnostics[prefix] = output;
  log(
    `${prefix} diagnostics: consoleErrors=${consoleErrors.length} (benign favicon404=${benign.length}), ` +
      `unexpectedConsoleErrors=${unexpected.length}, pageErrors=${bucket.pageErrors.length}, ` +
      `nonFaviconHttpErrors=${nonFaviconHttpErrors.length}, requestFailures=${bucket.requestFailures.length}`,
  );
  check(`${prefix}.pageerrors.none`, bucket.pageErrors.length === 0, 0, bucket.pageErrors.length);
  check(`${prefix}.console.unexpected.none`, unexpected.length === 0, '0 unexpected console errors', unexpected);
  check(`${prefix}.http.nonfavicon.none`, nonFaviconHttpErrors.length === 0, '0 non-favicon HTTP errors', nonFaviconHttpErrors);
  check(`${prefix}.requestfailed.none`, bucket.requestFailures.length === 0, 0, bucket.requestFailures.length);
  return output;
}

function pngInfo(buf) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(sig) || buf.toString('ascii', 12, 16) !== 'IHDR') {
    throw new Error('Not a PNG file / missing IHDR');
  }
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

async function takeScreenshot(page, name, expectedWidth, expectedHeight) {
  const file = path.join(currentOut, name);
  await page.screenshot({ path: file, type: 'png' });
  const buf = await fsp.readFile(file);
  const info = pngInfo(buf);
  const meta = {
    file: name,
    width: info.width,
    height: info.height,
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    takenAtMs: elapsedMs(),
    takenAtElapsedSec: Number(secs()),
  };
  summary.screenshots.push(meta);
  log(`screenshot ${name} (${info.width}x${info.height}, ${buf.length} bytes)`);
  check(
    `screenshot.${name}`,
    info.width === expectedWidth && info.height === expectedHeight,
    `${expectedWidth}x${expectedHeight}`,
    `${info.width}x${info.height}`,
  );
  return meta;
}

async function readStorage(page) {
  const raw = await page.evaluate((key) => localStorage.getItem(key), STORAGE_KEY);
  let parsed = null;
  let parseError = null;
  try {
    parsed = raw == null ? null : JSON.parse(raw);
  } catch (error) {
    parseError = String(error);
  }
  return { raw, parsed, parseError };
}

async function hudState(page) {
  return page.evaluate(() => {
    const text = (id) => document.getElementById(id)?.textContent?.trim() ?? null;
    const action = document.getElementById('action');
    return {
      area: text('area'),
      time: text('time'),
      goalText: text('goalText'),
      done: text('done'),
      coin: text('coin'),
      actText: text('actText'),
      actionHidden: action ? action.hidden : null,
      startHidden: document.getElementById('startScreen')?.hidden ?? null,
      stageClass: document.getElementById('stage')?.className ?? null,
      bodyClass: document.body?.className ?? null,
      toastText: text('toast'),
      toastVisible: document.getElementById('toast')?.classList.contains('visible') ?? null,
    };
  });
}

async function dialogState(page) {
  return page.evaluate(() => {
    const veil = document.getElementById('veil');
    const panel = document.getElementById('panel');
    const person = panel.querySelector('.person');
    const h2 = panel.querySelector('h2');
    const pan = document.getElementById('pan');
    const map = document.getElementById('map');
    return {
      veilHidden: veil.hidden,
      veilClass: veil.className,
      panelClass: panel.className,
      h2: h2?.textContent?.trim() ?? null,
      name: person?.querySelector('h2')?.textContent?.trim() ?? null,
      job: person?.querySelector('.identity small')?.textContent?.trim() ?? null,
      text: person?.querySelector('p')?.innerText?.trim() ?? null,
      buttons: [...panel.querySelectorAll('.responses button')].map((b) => b.textContent.trim()),
      allButtons: [...panel.querySelectorAll('button')].map((b) => b.textContent.trim().replace(/\s+/g, ' ')),
      hasPan: !!pan,
      panSize: pan ? [pan.width, pan.height] : null,
      flipLabel: document.getElementById('flip')?.textContent?.trim() ?? null,
      hasMap: !!map,
      mapSize: map ? [map.width, map.height] : null,
      panelChildCount: panel.children.length,
    };
  });
}

async function bookState(page) {
  return page.evaluate(() => {
    const veil = document.getElementById('veil');
    const panel = document.getElementById('panel');
    const tabs = [...panel.querySelectorAll('.tabs .tab')];
    const rows = [...panel.querySelectorAll('.row')];
    const map = panel.querySelector('#map');
    return {
      veilHidden: veil.hidden,
      veilClass: veil.className,
      panelClass: panel.className,
      h2: panel.querySelector('h2')?.textContent?.trim() ?? null,
      tabs: tabs.map((b) => b.textContent.trim()),
      activeTab: tabs.find((b) => b.classList.contains('active'))?.textContent.trim() ?? null,
      rows: rows.map((r) => r.innerText.replace(/\s+/g, ' ').trim()),
      heading: panel.querySelector('.page h3')?.textContent?.trim() ?? null,
      hasMap: !!map,
      mapSize: map ? [map.width, map.height] : null,
    };
  });
}

async function waitStartReady(page) {
  await page.waitForSelector('#startScreen[aria-busy="false"]', { timeout: 40000 });
  await page.waitForFunction(() => {
    const btn = document.getElementById('startBtn');
    return !!btn && !btn.disabled;
  }, { timeout: 5000 });
  return page.evaluate(() => {
    const start = document.getElementById('startScreen');
    const btn = document.getElementById('startBtn');
    const sr = start.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    return {
      ariaBusy: start.getAttribute('aria-busy'),
      startHidden: start.hidden,
      startClass: start.className,
      btnDisabled: btn.disabled,
      btnLabel: document.getElementById('startBtnLabel')?.textContent?.trim() ?? null,
      startRect: { x: sr.x, y: sr.y, width: sr.width, height: sr.height },
      btnRect: { x: br.x, y: br.y, width: br.width, height: br.height, top: br.top, bottom: br.bottom },
    };
  });
}

async function terrainState(page) {
  return page.evaluate(() => {
    const r2 = (n) => Math.round(n * 100) / 100;
    const bar = document.getElementById('buildBar');
    const stage = document.getElementById('stage');
    const tl = document.getElementById('tl');
    const rect = bar ? bar.getBoundingClientRect() : null;
    const buttons = [...document.querySelectorAll('#buildBar button')].map((b) => {
      const r = b.getBoundingClientRect();
      return {
        text: b.innerText.replace(/\s+/g, ' ').trim(),
        tool: b.dataset.tool || null,
        active: b.classList.contains('active'),
        pressed: b.getAttribute('aria-pressed'),
        disabled: b.disabled,
        width: r2(r.width),
        height: r2(r.height),
        left: r2(r.left),
        right: r2(r.right),
        top: r2(r.top),
        bottom: r2(r.bottom),
        visible: r.width > 0 && r.height > 0,
      };
    });
    return {
      modeClass: stage.className,
      barHidden: bar.hidden,
      barRect: rect ? { x: r2(rect.x), y: r2(rect.y), width: r2(rect.width), height: r2(rect.height), bottom: r2(rect.bottom) } : null,
      hudVisibility: tl ? getComputedStyle(tl).visibility : null,
      status: document.getElementById('buildStatus')?.textContent?.trim() ?? null,
      stats: document.getElementById('buildStats')?.textContent?.trim() ?? null,
      hint: document.getElementById('buildHint')?.textContent?.trim() ?? null,
      buildCount: document.getElementById('buildCount')?.textContent?.trim() ?? null,
      undoDisabled: document.getElementById('buildUndo')?.disabled ?? null,
      clearDisabled: document.getElementById('buildClear')?.disabled ?? null,
      buttons,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth,
      innerHeight,
    };
  });
}

/** 按源码中的浅水带坐标与镜头模型把格子中心换算为浏览器坐标（用于真实鼠标/触屏输入）。 */
async function terrainPoint(page, cx, cy, { camX, camY, viewW, viewH }) {
  const box = await page.evaluate(() => {
    const c = document.getElementById('game');
    const r = c.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const wx = 36 + cx * 24 + 12;
  const wy = 216 + cy * 24 + 12;
  return {
    x: box.x + ((wx - Math.round(camX)) / viewW) * box.width,
    y: box.y + ((wy - Math.round(camY)) / viewH) * box.height,
  };
}

async function waitOverlayHidden(page, timeout = 5000) {
  await page.waitForFunction(() => {
    const start = document.getElementById('startScreen');
    return start.hidden && !start.classList.contains('leaving');
  }, { timeout });
  await page.waitForTimeout(500);
}

// ---------------------------------------------------------------------------
// Canvas pixel statistics
// ---------------------------------------------------------------------------

async function canvasStats(page, selector) {
  return page.evaluate((sel) => {
    const canvas = document.querySelector(sel);
    if (!canvas) return { present: false };
    const ctx = canvas.getContext('2d');
    if (!ctx) return { present: true, error: '2d context unavailable' };
    let image;
    try {
      image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch (error) {
      return { present: true, error: String(error) };
    }
    const data = image.data;
    let hash = 0x811c9dc5;
    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let sumLuma = 0;
    let minLuma = 255;
    let maxLuma = 0;
    for (let i = 0; i < data.length; i += 4) {
      hash ^= data[i];
      hash = Math.imul(hash, 0x01000193) >>> 0;
      hash ^= data[i + 1];
      hash = Math.imul(hash, 0x01000193) >>> 0;
      hash ^= data[i + 2];
      hash = Math.imul(hash, 0x01000193) >>> 0;
      hash ^= data[i + 3];
      hash = Math.imul(hash, 0x01000193) >>> 0;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumR += r;
      sumG += g;
      sumB += b;
      sumLuma += luma;
      if (luma < minLuma) minLuma = luma;
      if (luma > maxLuma) maxLuma = luma;
    }
    const pixels = data.length / 4;
    const r3 = (n) => Math.round(n * 1000) / 1000;
    return {
      present: true,
      width: canvas.width,
      height: canvas.height,
      length: data.length,
      fnv1a32: (hash >>> 0).toString(16).padStart(8, '0'),
      meanR: r3(sumR / pixels),
      meanG: r3(sumG / pixels),
      meanB: r3(sumB / pixels),
      meanLuma: r3(sumLuma / pixels),
      minLuma: r3(minLuma),
      maxLuma: r3(maxLuma),
      readAtMs: Math.round(performance.now()),
    };
  }, selector);
}

async function sampleCanvas(page, name, selector, { count = 3, gapMs = 150 } = {}) {
  const frames = [];
  for (let i = 0; i < count; i += 1) {
    if (i > 0) await page.waitForTimeout(gapMs);
    frames.push(await canvasStats(page, selector));
  }
  const good = frames.filter((f) => f && f.present && !f.error);
  const result = {
    name,
    selector,
    sampledAtMs: elapsedMs(),
    count,
    gapMs,
    frames,
  };
  if (!good.length) {
    result.error = frames.find((f) => f && f.error)?.error || 'canvas missing';
    summary.canvas[name] = result;
    log(`canvas ${name}: NO USABLE FRAME (${result.error})`);
    return result;
  }
  const lumas = good.map((f) => f.meanLuma);
  const minL = Math.min(...lumas);
  const maxL = Math.max(...lumas);
  Object.assign(result, {
    width: good[0].width,
    height: good[0].height,
    length: good[0].length,
    meanLumaAvg: round(lumas.reduce((a, b) => a + b, 0) / lumas.length, 3),
    meanLumaMin: round(minL, 3),
    meanLumaMax: round(maxL, 3),
    lumaRange: round(maxL - minL, 3),
    hashes: good.map((f) => f.fnv1a32),
    uniqueHashes: new Set(good.map((f) => f.fnv1a32)).size,
  });
  summary.canvas[name] = result;
  log(
    `canvas ${name}: ${result.width}x${result.height}, length=${result.length}, ` +
      `meanLumaAvg=${result.meanLumaAvg} range=[${result.meanLumaMin},${result.meanLumaMax}], ` +
      `uniqueHashes=${result.uniqueHashes}/${count}`,
  );
  return result;
}

// ---------------------------------------------------------------------------
// Desktop interaction helpers
// ---------------------------------------------------------------------------

async function tooltipAt(page, x, y) {
  await page.mouse.move(x, y);
  return page.evaluate(() => {
    const tip = document.getElementById('tip');
    return { hidden: tip.hidden, text: (tip.textContent || '').trim() };
  });
}

/** 用画布实际尺寸与源码已知的出生/镜头模型推算几个候选屏幕点（失败时回退到网格扫描）。 */
async function captainGuessPoints(page) {
  const geo = await page.evaluate(() => {
    const c = document.getElementById('game');
    const r = c.getBoundingClientRect();
    return { w: c.width, h: c.height, rect: { left: r.left, top: r.top, width: r.width, height: r.height } };
  });
  const CX = Math.max(0, Math.min(1040 - geo.w / 2, 2160 - geo.w));
  const CY = Math.max(0, Math.min(208 - 0.45 * geo.h, 840 - geo.h));
  const toScreen = (x, y) => [
    Math.round(geo.rect.left + ((x - CX) * geo.rect.width) / geo.w),
    Math.round(geo.rect.top + ((y - CY) * geo.rect.height) / geo.h),
  ];
  const points = [toScreen(1002, 190), toScreen(1002, 200), toScreen(1002, 180), [560, 300]];
  return [...new Set(points.map((p) => p.join(',')))].map((s) => s.split(',').map(Number));
}

async function findNpcByHover(page, name, guesses) {
  const attempts = [];
  for (const [x, y] of guesses) {
    const tip = await tooltipAt(page, x, y);
    attempts.push({ x, y, ...tip });
    if (!tip.hidden && tip.text.includes(name)) {
      return { found: { x, y, ...tip }, attempts, method: 'predicted' };
    }
  }
  // 回退：在 HUD 未遮挡的左上/中上区域逐点扫描，完全依赖页面自己的 hover 提示。
  for (let y = 260; y <= 440; y += 10) {
    for (let x = 480; x <= 800; x += 10) {
      const tip = await tooltipAt(page, x, y);
      if (attempts.some((a) => a.x === x && a.y === y)) continue;
      attempts.push({ x, y, ...tip });
      if (!tip.hidden && tip.text.includes(name)) {
        return { found: { x, y, ...tip }, attempts, method: 'grid-scan' };
      }
    }
  }
  return { found: null, attempts, method: 'none' };
}

function panProbe() {
  const canvas = document.getElementById('pan');
  if (!canvas) return null;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const data = ctx.getImageData(0, 0, w, h).data;
  let greenMin = Infinity;
  let greenMax = -1;
  let whiteMin = Infinity;
  let whiteMax = -1;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // 绿色目标区（原页 #49ab66 / #a1de71 的宽松阈值）
      if (g > 140 && g > r + 20 && g > b + 30 && y >= 60) {
        if (x < greenMin) greenMin = x;
        if (x > greenMax) greenMax = x;
      }
      // 白色指针（原页 #fff6dc，只出现在进度条区域）
      if (y >= 55 && y <= 77 && r >= 250 && g >= 240 && b >= 205) {
        if (x < whiteMin) whiteMin = x;
        if (x > whiteMax) whiteMax = x;
      }
    }
  }
  if (!Number.isFinite(greenMin) || !Number.isFinite(whiteMin)) {
    return { w, h, greenCenter: null, pointerX: null };
  }
  return {
    w,
    h,
    greenMin,
    greenMax,
    greenCenter: (greenMin + greenMax) / 2,
    whiteMin,
    whiteMax,
    pointerX: (whiteMin + whiteMax) / 2,
  };
}

async function playCake(page) {
  const attempts = [];
  let success = false;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await page.waitForSelector('#pan', { state: 'visible', timeout: 3000 });
    const deadline = Date.now() + 6000;
    let pressed = null;
    let lastProbe = null;
    while (Date.now() < deadline) {
      const probe = await page.evaluate(panProbe);
      lastProbe = probe;
      if (!probe || probe.greenCenter == null || probe.pointerX == null) break;
      // 目标绿色区半宽约 27px（普通难度）；在中心 ±20px 的窗口内按空格。
      if (Math.abs(probe.pointerX - probe.greenCenter) <= 20) {
        pressed = { ...probe, atMs: elapsedMs() };
        await page.keyboard.press(' ');
        break;
      }
      await page.waitForTimeout(8);
    }
    if (!pressed) {
      attempts.push({ attempt, pressed: null, lastProbe, outcome: 'pointer-window-not-observed' });
      break;
    }
    await page.waitForFunction(() => {
      try {
        const state = JSON.parse(localStorage.getItem('yingwan.market.story.1') || 'null');
        if (state && state.cake === true) return true;
      } catch {
        /* ignore */
      }
      return [...document.querySelectorAll('#panel .responses button')].some((b) => b.textContent.includes('放慢再试'));
    }, { timeout: 3000 });
    const state = await readStorage(page);
    if (state.parsed && state.parsed.cake === true) {
      attempts.push({ attempt, pressed, outcome: 'success' });
      success = true;
      break;
    }
    const easyButton = page.locator('#panel .responses button', { hasText: '放慢再试' });
    if (await easyButton.count()) {
      attempts.push({ attempt, pressed, outcome: 'miss -> easy retry' });
      log('cake: flip missed; retrying in easy mode');
      await easyButton.first().click();
      await page.waitForSelector('#pan', { state: 'visible', timeout: 3000 });
      await page.waitForTimeout(120);
      continue;
    }
    attempts.push({ attempt, pressed, outcome: 'miss without retry button' });
    break;
  }
  return { success, attempts };
}

// ---------------------------------------------------------------------------
// Desktop flow (1440x900, fresh context)
// ---------------------------------------------------------------------------

async function runDesktop(browser, baseUrl) {
  log('=== desktop 1440x900 (fresh context) ===');
  const context = await browser.newContext({
    viewport: { width: DESKTOP.width, height: DESKTOP.height },
    screen: { width: DESKTOP.width, height: DESKTOP.height },
    deviceScaleFactor: 1,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
  });
  runtime.desktopContext = context;
  const page = await context.newPage();
  const diag = makeDiagnosticsBucket();
  wireDiagnostics(page, diag);
  const evidence = {
    viewport: { width: DESKTOP.width, height: DESKTOP.height, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  };
  summary.evidence.desktop = evidence;

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const ready = await waitStartReady(page);
  evidence.ready = ready;
  evidence.readyAfterMs = elapsedMs();
  log(`desktop start screen ready (${elapsedMs()} ms after script start)`);
  check(
    'desktop.start.ready',
    ready.ariaBusy === 'false' && ready.btnDisabled === false && (ready.btnLabel || '').includes('开始游市'),
    { ariaBusy: 'false', btnDisabled: false, btnLabelIncludes: '开始游市' },
    { ariaBusy: ready.ariaBusy, btnDisabled: ready.btnDisabled, btnLabel: ready.btnLabel },
  );

  const startLayout = await page.evaluate(() => ({
    title: document.title,
    lang: document.documentElement.lang,
    innerWidth,
    innerHeight,
    devicePixelRatio,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
    startRect: (() => {
      const r = document.getElementById('startScreen').getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    })(),
    stageRect: (() => {
      const r = document.getElementById('stage').getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    })(),
    footer: (() => {
      const el = document.getElementById('siteFooter');
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        rect: { x: r.x, y: r.y, width: r.width, height: r.height, bottom: r.bottom },
        text: el.innerText.replace(/\s+/g, ' ').trim(),
        visible: cs.display !== 'none' && cs.visibility !== 'hidden' && r.width > 0 && r.height > 0,
        links: [...el.querySelectorAll('a')].map((a) => ({
          text: a.innerText.replace(/\s+/g, ' ').trim(),
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          rel: a.getAttribute('rel'),
          rect: (() => {
            const ar = a.getBoundingClientRect();
            return { left: ar.left, right: ar.right, top: ar.top, bottom: ar.bottom, width: ar.width, height: ar.height };
          })(),
        })),
      };
    })(),
    startTitle: document.getElementById('startTitle')?.getAttribute('aria-label') ?? null,
    startLede: document.getElementById('startLede')?.innerText?.replace(/\s+/g, ' ').trim() ?? null,
    startBtnText: document.getElementById('startBtn')?.innerText?.replace(/\s+/g, ' ').trim() ?? null,
    tips: [...document.querySelectorAll('.start-tips li')].map((li) => li.innerText.replace(/\s+/g, ' ').trim()),
    guideText: document.getElementById('guide')?.innerText?.replace(/\s+/g, ' ').trim() ?? null,
  }));
  evidence.start = startLayout;
  check('desktop.start.title', startLayout.title === '萤湾水市 · 归潮夜', '萤湾水市 · 归潮夜', startLayout.title);
  check(
    'desktop.start.viewport',
    startLayout.innerWidth === 1440 && startLayout.innerHeight === 900 && startLayout.devicePixelRatio === 1,
    { innerWidth: 1440, innerHeight: 900, devicePixelRatio: 1 },
    { innerWidth: startLayout.innerWidth, innerHeight: startLayout.innerHeight, devicePixelRatio: startLayout.devicePixelRatio },
  );
  check(
    'desktop.start.overlayCoversStage',
    JSON.stringify(startLayout.startRect) === JSON.stringify(startLayout.stageRect),
    startLayout.stageRect,
    startLayout.startRect,
  );
  const footerLinks = startLayout.footer.links;
  check(
    'desktop.footer.copyright',
    startLayout.footer.visible &&
      startLayout.footer.text.includes('© 2026') &&
      startLayout.footer.text.includes('无极Ayaya') &&
      startLayout.footer.text.includes('保留所有权利') &&
      startLayout.footer.text.includes('v0.2') &&
      startLayout.footer.text.includes('lzytttttt@gmail.com'),
    '版权声明包含 © 2026、无极Ayaya、保留所有权利、萤湾水市 v0.2 与作者邮箱',
    startLayout.footer,
  );
  check(
    'desktop.footer.links',
    footerLinks.length === 2 &&
      footerLinks[0].href === 'mailto:lzytttttt@gmail.com' &&
      footerLinks[1].href === 'https://github.com/lzytttttt' &&
      footerLinks[1].target === '_blank' &&
      (footerLinks[1].rel || '').split(/\s+/).includes('noopener') &&
      (footerLinks[1].rel || '').split(/\s+/).includes('noreferrer'),
    '邮件链接与 GitHub 个人主页链接，外链带 noopener noreferrer',
    footerLinks,
  );
  check(
    'desktop.footer.layout',
    startLayout.footer.rect.x === 0 &&
      startLayout.footer.rect.width === 1440 &&
      startLayout.footer.rect.bottom === 900 &&
      startLayout.footer.rect.height >= 32 &&
      startLayout.footer.rect.y === startLayout.stageRect.height &&
      footerLinks.every((a) => a.rect.left >= 0 && a.rect.right <= 1440 && a.rect.top >= startLayout.footer.rect.y && a.rect.bottom <= 900 && a.rect.width > 0),
    '版权栏贴底、不覆盖舞台，两个链接完整可见',
    { stage: startLayout.stageRect, footer: startLayout.footer.rect, links: footerLinks.map((a) => a.rect) },
  );
  check(
    'desktop.start.content',
    (startLayout.startTitle || '').includes('萤湾水市') &&
      startLayout.tips.length === 4 &&
      startLayout.tips.join('|').includes('WASD') &&
      startLayout.tips.join('|').includes('切换昼夜'),
    'title label 萤湾水市 · 归潮夜; four tips incl. WASD / T',
    { title: startLayout.startTitle, tips: startLayout.tips },
  );

  await page.waitForTimeout(1500); // 入场文案/符牌动画合计约 1.2s；余量用于稳定首屏
  const startStorage = await readStorage(page);
  evidence.startStorage = startStorage;
  check(
    'desktop.start.storage.clean',
    !!startStorage.parsed && startStorage.parsed.money === 36 && Array.isArray(startStorage.parsed.met) && startStorage.parsed.met.length === 0 && startStorage.parsed.cake === false,
    { money: 36, met: [], cake: false },
    startStorage.parsed && { money: startStorage.parsed.money, met: startStorage.parsed.met, cake: startStorage.parsed.cake },
  );
  await takeScreenshot(page, 'start-1440.png', 1440, 900);

  // ---- 点击开始，等待 .leaving 消失 / hidden，再等 500ms ----
  await page.locator('#startBtn').click();
  await waitOverlayHidden(page, 5000);
  evidence.startTransition = await page.evaluate(() => {
    const start = document.getElementById('startScreen');
    return {
      startHidden: start.hidden,
      startClass: start.className,
      stageClass: document.getElementById('stage').className,
    };
  });
  check(
    'desktop.game.startTransition',
    evidence.startTransition.startHidden === true &&
      !evidence.startTransition.startClass.includes('leaving') &&
      evidence.startTransition.stageClass === '',
    { startHidden: true, startClass: 'no leaving', stageClass: '' },
    evidence.startTransition,
  );

  const hudDay = await hudState(page);
  evidence.hudDay = hudDay;
  log(`desktop HUD after start: ${JSON.stringify(hudDay)}`);
  check(
    'desktop.game.hud.locationTime',
    hudDay.area === '椰香码头' && /^16:(20|21)$/.test(hudDay.time || ''),
    { area: '椰香码头', time: '16:20 (or 16:21)' },
    { area: hudDay.area, time: hudDay.time },
  );
  check(
    'desktop.game.hud.initial',
    hudDay.goalText === '归潮灯' && hudDay.done === '0 / 3' && hudDay.coin === '36' && hudDay.actionHidden === false && hudDay.actText === '登船游市',
    { goalText: '归潮灯', done: '0 / 3', coin: '36', actionHidden: false, actText: '登船游市' },
    { goalText: hudDay.goalText, done: hudDay.done, coin: hudDay.coin, actionHidden: hudDay.actionHidden, actText: hudDay.actText },
  );

  await takeScreenshot(page, 'game-1440.png', 1440, 900);
  const day = await sampleCanvas(page, 'desktop.game-day', '#game', { count: 3, gapMs: 150 });
  check('desktop.game.canvas.size', day.width === DESKTOP.canvas[0] && day.height === DESKTOP.canvas[1], DESKTOP.canvas, [day.width, day.height]);
  check('desktop.game.canvas.length', day.length === DESKTOP.canvas[0] * DESKTOP.canvas[1] * 4, DESKTOP.canvas[0] * DESKTOP.canvas[1] * 4, day.length);
  check('desktop.game.canvas.nonblank', day.meanLumaAvg > 20 && day.frames[0].maxLuma >= 200, 'meanLumaAvg > 20 and maxLuma >= 200', { meanLumaAvg: day.meanLumaAvg, maxLuma: day.frames[0].maxLuma });

  // ---- 0.2 潮间营造：真实点击进入、拖动铺木栈、种莲田、撤销/清空与保护规则 ----
  const buildView = { camX: 722.5, camY: 184, viewW: 635, viewH: 380 };
  await page.locator('#build').click();
  await page.waitForFunction(() => !document.getElementById('buildBar').hidden, { timeout: 3000 });
  await page.waitForTimeout(250);
  const terrainOpen = await terrainState(page);
  evidence.terrainOpen = terrainOpen;
  check(
    'desktop.terrain.open',
    terrainOpen.barHidden === false &&
      terrainOpen.modeClass.includes('building') &&
      terrainOpen.hudVisibility === 'hidden' &&
      terrainOpen.stats === '木栈 0 · 莲田 0' &&
      terrainOpen.buildCount === '0' &&
      terrainOpen.undoDisabled === true &&
      terrainOpen.clearDisabled === true &&
      terrainOpen.buttons.filter((b) => b.tool).length === 3 &&
      terrainOpen.buttons.find((b) => b.tool === 'plank')?.active === true,
    '营造图展开、HUD 隐藏、初始为木栈工具且撤销/清空禁用',
    terrainOpen,
  );
  await takeScreenshot(page, 'terrain-empty.png', 1440, 900);

  const dragStart = await terrainPoint(page, 36, 0, buildView);
  const dragEnd = await terrainPoint(page, 38, 0, buildView);
  await page.mouse.move(dragStart.x, dragStart.y);
  await page.mouse.down();
  await page.mouse.move(dragEnd.x, dragEnd.y, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(120);
  const afterDrag = await terrainState(page);
  const afterDragStorage = await readStorage(page);
  const dragCells = afterDragStorage.parsed?.terrain?.cells || {};
  evidence.terrainDrag = { state: afterDrag, cells: dragCells };
  check(
    'desktop.terrain.dragPlanks',
    afterDrag.stats === '木栈 3 · 莲田 0' &&
      afterDrag.buildCount === '3' &&
      afterDrag.undoDisabled === false &&
      dragCells['36,0'] === 'plank' &&
      dragCells['37,0'] === 'plank' &&
      dragCells['38,0'] === 'plank' &&
      Object.keys(dragCells).length === 3,
    { stats: '木栈 3 · 莲田 0', cells: ['36,0', '37,0', '38,0'] },
    { stats: afterDrag.stats, cells: dragCells },
  );

  await page.keyboard.press('z');
  await page.waitForTimeout(100);
  const afterUndo = await terrainState(page);
  check(
    'desktop.terrain.undoStroke',
    afterUndo.stats === '木栈 0 · 莲田 0' && afterUndo.buildCount === '0' && afterUndo.undoDisabled === true,
    '一次拖动作为一笔撤销：回到木栈 0、撤销禁用',
    { stats: afterUndo.stats, undoDisabled: afterUndo.undoDisabled },
  );

  for (const cy of [0, 1]) {
    const from = await terrainPoint(page, 36, cy, buildView);
    const to = await terrainPoint(page, 38, cy, buildView);
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
  await page.locator('.build-tool[data-tool="lotus"]').click();
  await page.waitForTimeout(80);
  const lotusSelected = await terrainState(page);
  check(
    'desktop.terrain.toolSelect',
    lotusSelected.buttons.find((b) => b.tool === 'lotus')?.active === true &&
      lotusSelected.buttons.find((b) => b.tool === 'lotus')?.pressed === 'true' &&
      lotusSelected.buttons.find((b) => b.tool === 'plank')?.active === false,
    '点击莲田工具后 active / aria-pressed 同步切换',
    lotusSelected.buttons.filter((b) => b.tool),
  );
  for (const [cx, cy] of [[29, 5], [30, 5], [29, 6], [30, 6]]) {
    const point = await terrainPoint(page, cx, cy, buildView);
    await page.mouse.click(point.x, point.y);
  }
  const built = await terrainState(page);
  evidence.terrainBuilt = built;
  check(
    'desktop.terrain.buildMix',
    built.stats === '木栈 6 · 莲田 4' && built.buildCount === '10' && built.undoDisabled === false && built.clearDisabled === false,
    { stats: '木栈 6 · 莲田 4', buildCount: '10' },
    { stats: built.stats, buildCount: built.buildCount },
  );

  let probe = await terrainPoint(page, 42, 0, buildView);
  await page.mouse.move(probe.x, probe.y);
  await page.waitForTimeout(100);
  const protectedHint = (await terrainState(page)).hint;
  probe = await terrainPoint(page, 38, 3, buildView);
  await page.mouse.move(probe.x, probe.y);
  await page.waitForTimeout(100);
  const channelHint = (await terrainState(page)).hint;
  check(
    'desktop.terrain.protectedHint',
    (protectedHint.includes('渡口') || protectedHint.includes('船')) && channelHint.includes('主航道'),
    { protected: '含渡口/船', channel: '含主航道' },
    { protectedHint, channelHint },
  );
  await page.mouse.click(probe.x, probe.y);
  await page.waitForTimeout(100);
  const afterBlocked = await terrainState(page);
  check(
    'desktop.terrain.blockedUnchanged',
    afterBlocked.stats === '木栈 6 · 莲田 4' && afterBlocked.buildCount === '10',
    { stats: '木栈 6 · 莲田 4' },
    { stats: afterBlocked.stats, hint: afterBlocked.hint },
  );

  probe = await terrainPoint(page, 31, 5, buildView);
  await page.mouse.move(probe.x, probe.y);
  await page.waitForFunction(() => !document.getElementById('toast').classList.contains('visible'), { timeout: 4000 });
  await page.waitForTimeout(280);
  const hoverHint = (await terrainState(page)).hint;
  check('desktop.terrain.hoverHint', hoverHint.includes('可营造莲田'), '悬停可营造格时显示“可营造莲田”', hoverHint);
  await takeScreenshot(page, 'terrain-build.png', 1440, 900);

  const beforeClear = await readStorage(page);
  await page.locator('#buildClear').click();
  await page.waitForTimeout(120);
  const cleared = await terrainState(page);
  check(
    'desktop.terrain.clear',
    cleared.stats === '木栈 0 · 莲田 0' && cleared.buildCount === '0' && cleared.clearDisabled === true && cleared.undoDisabled === false,
    { stats: '木栈 0 · 莲田 0', undoDisabled: false },
    { stats: cleared.stats, undoDisabled: cleared.undoDisabled, clearDisabled: cleared.clearDisabled },
  );
  await page.locator('#buildUndo').click();
  await page.waitForTimeout(120);
  const restored = await terrainState(page);
  const afterRestore = await readStorage(page);
  check(
    'desktop.terrain.clearUndo',
    restored.stats === '木栈 6 · 莲田 4' &&
      restored.buildCount === '10' &&
      JSON.stringify(afterRestore.parsed?.terrain) === JSON.stringify(beforeClear.parsed?.terrain),
    '清空可撤销，地形存档与清空前一致',
    { stats: restored.stats, sameTerrain: JSON.stringify(afterRestore.parsed?.terrain) === JSON.stringify(beforeClear.parsed?.terrain) },
  );

  await page.keyboard.press('3');
  await page.waitForTimeout(60);
  probe = await terrainPoint(page, 30, 6, buildView);
  await page.mouse.click(probe.x, probe.y);
  await page.waitForTimeout(100);
  const afterErase = await terrainState(page);
  check(
    'desktop.terrain.erase',
    afterErase.stats === '木栈 6 · 莲田 3' && afterErase.buttons.find((b) => b.tool === 'erase')?.active === true,
    { stats: '木栈 6 · 莲田 3', activeTool: 'erase' },
    { stats: afterErase.stats, active: afterErase.buttons.filter((b) => b.active).map((b) => b.tool) },
  );
  await page.keyboard.press('z');
  await page.waitForTimeout(100);
  const afterEraseUndo = await terrainState(page);
  check(
    'desktop.terrain.eraseUndo',
    afterEraseUndo.stats === '木栈 6 · 莲田 4' && afterEraseUndo.buildCount === '10',
    { stats: '木栈 6 · 莲田 4' },
    { stats: afterEraseUndo.stats },
  );

  await page.locator('#buildDone').click();
  await page.waitForFunction(() => document.getElementById('buildBar').hidden && !document.getElementById('stage').classList.contains('building'), { timeout: 3000 });
  await page.waitForTimeout(1100);
  const closed = await terrainState(page);
  const closedHud = await hudState(page);
  check(
    'desktop.terrain.close',
    closed.barHidden === true && closed.hudVisibility === 'visible' && closed.buildCount === '10' && closedHud.area === '椰香码头',
    { barHidden: true, hudVisible: true, buildCount: '10', area: '椰香码头' },
    { barHidden: closed.barHidden, hudVisibility: closed.hudVisibility, buildCount: closed.buildCount, area: closedHud.area },
  );
  await page.keyboard.press('b');
  await page.waitForFunction(() => !document.getElementById('buildBar').hidden, { timeout: 3000 });
  const keyboardOpened = await terrainState(page);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('buildBar').hidden && !document.getElementById('stage').classList.contains('building'), { timeout: 3000 });
  const keyboardClosed = await terrainState(page);
  check(
    'desktop.terrain.keyboardToggle',
    keyboardOpened.barHidden === false && keyboardOpened.buildCount === '10' && keyboardClosed.barHidden === true && keyboardClosed.modeClass === '' && keyboardClosed.buildCount === '10',
    { openByB: true, closeByEscape: true, buildCount: '10' },
    { openByB: !keyboardOpened.barHidden, closeByEscape: keyboardClosed.barHidden, buildCount: keyboardClosed.buildCount },
  );
  await page.waitForTimeout(1100);

  // ---- 用鼠标 hover 找到开始位置附近的岚叔，再真实点击触发走位与对话 ----
  const guesses = await captainGuessPoints(page);
  evidence.captainHoverGuesses = guesses;
  const hover = await findNpcByHover(page, '岚叔', guesses);
  evidence.hoverCaptain = { method: hover.method, found: hover.found, triedPoints: hover.attempts.length, attemptsTail: hover.attempts.slice(-12) };
  log(`hover search for 岚叔: ${hover.found ? `found at (${hover.found.x},${hover.found.y}) -> "${hover.found.text}" via ${hover.method}; tried ${hover.attempts.length}` : `NOT FOUND after ${hover.attempts.length} points`}`);
  check('desktop.npc.hover.found', !!hover.found && hover.found.text.includes('岚叔 · 摆渡人'), 'tooltip "岚叔 · 摆渡人"', hover.found ? hover.found.text : 'not found');
  if (!hover.found) throw new Error('Unable to locate 岚叔 via real mouse hover; cannot continue NPC test');
  await page.mouse.click(hover.found.x, hover.found.y);
  await page.waitForFunction(() => {
    const veil = document.getElementById('veil');
    const h = document.querySelector('#panel .person h2');
    return !!veil && !veil.hidden && !!h && h.textContent.trim() === '岚叔';
  }, { timeout: 12000 });
  await page.waitForTimeout(300);

  const capDialog = await dialogState(page);
  evidence.captainDialog = capDialog;
  log(`dialog 岚叔: ${JSON.stringify({ name: capDialog.name, job: capDialog.job, buttons: capDialog.buttons })}`);
  check(
    'desktop.npc.dialog.content',
    capDialog.name === '岚叔' &&
      capDialog.job === '摆渡人' &&
      (capDialog.text || '').includes('晚归的船') &&
      capDialog.buttons.includes('再会'),
    { name: '岚叔', job: '摆渡人', textIncludes: '晚归的船', buttonsIncludes: '再会' },
    { name: capDialog.name, job: capDialog.job, text: capDialog.text, buttons: capDialog.buttons },
  );
  await takeScreenshot(page, 'dialog.png', 1440, 900);
  const capStorage = await readStorage(page);
  evidence.captainStorage = capStorage;
  check(
    'desktop.npc.dialog.storage.met',
    !!capStorage.parsed && Array.isArray(capStorage.parsed.met) && capStorage.parsed.met.includes('captain'),
    "met includes 'captain'",
    capStorage.parsed?.met,
  );

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('veil').hidden, { timeout: 3000 });
  evidence.afterCaptainEscape = await page.evaluate(() => ({
    veilHidden: document.getElementById('veil').hidden,
    panelChildren: document.getElementById('panel').children.length,
    panelHtmlLength: document.getElementById('panel').innerHTML.length,
  }));
  check(
    'desktop.dialog.escape',
    evidence.afterCaptainEscape.veilHidden === true && evidence.afterCaptainEscape.panelChildren === 0,
    { veilHidden: true, panelChildren: 0 },
    evidence.afterCaptainEscape,
  );

  // ---- T 切夜 ----
  const timeBeforeNight = (await hudState(page)).time;
  const storageBeforeNight = await readStorage(page);
  await page.keyboard.press('t');
  await page.waitForFunction(() => document.getElementById('time').textContent.trim() === '19:50', { timeout: 3000 });
  const nightNow = await page.evaluate(() => ({
    time: document.getElementById('time').textContent.trim(),
    toastText: document.getElementById('toast').textContent.trim(),
    toastVisible: document.getElementById('toast').classList.contains('visible'),
  }));
  const timeAfterNight = nightNow.time;
  evidence.nightToggle = { timeBefore: timeBeforeNight, timeAfter: timeAfterNight, immediatelyAfterPress: nightNow };
  check(
    'desktop.night.toggle.time',
    timeAfterNight === '19:50' && timeAfterNight !== timeBeforeNight,
    { from: '16:20/16:21', to: '19:50' },
    { from: timeBeforeNight, to: timeAfterNight },
  );
  check(
    'desktop.night.toggle.toast',
    nightNow.toastVisible === true && nightNow.toastText.includes('灯火初上'),
    { visible: true, textIncludes: '灯火初上' },
    { visible: nightNow.toastVisible, text: nightNow.toastText },
  );
  await page.waitForFunction(() => !document.getElementById('toast').classList.contains('visible'), { timeout: 4500 });
  await page.waitForTimeout(600); // 从按 T 起约 3.3s：toast 已消散，夜色混合基本完成
  const night = await sampleCanvas(page, 'desktop.game-night', '#game', { count: 3, gapMs: 150 });
  check(
    'desktop.night.toggle.storage.day',
    (await readStorage(page)).parsed?.day === 1190 && storageBeforeNight.parsed?.day !== 1190,
    { beforeNot: 1190, after: 1190 },
    { before: storageBeforeNight.parsed?.day, after: (await readStorage(page)).parsed?.day },
  );
  check(
    'desktop.night.canvas.darker',
    night.meanLumaAvg < day.meanLumaAvg - 8,
    `meanLumaAvg < day.meanLumaAvg(${day.meanLumaAvg}) - 8`,
    night.meanLumaAvg,
  );
  await takeScreenshot(page, 'game-night.png', 1440, 900);

  // ---- M 手记 → 河道图 → Esc ----
  await page.keyboard.press('m');
  await page.waitForFunction(() => {
    const veil = document.getElementById('veil');
    return !!veil && !veil.hidden && document.querySelector('#panel h2')?.textContent.trim() === '水市手记' && document.querySelectorAll('#panel .tabs .tab').length === 5;
  }, { timeout: 3000 });
  await page.waitForTimeout(300);
  const bookQuest = await bookState(page);
  evidence.bookQuest = bookQuest;
  log(`book quest: active=${bookQuest.activeTab}, rows=${bookQuest.rows.length}`);
  check(
    'desktop.book.quest.open',
    bookQuest.activeTab === '归潮灯' &&
      bookQuest.tabs.join('|') === '归潮灯|河道图|风味册|怎么玩|南岸游笺' &&
      bookQuest.rows.length === 4,
    { activeTab: '归潮灯', tabs: '归潮灯|河道图|风味册|怎么玩|南岸游笺', rows: 4 },
    { activeTab: bookQuest.activeTab, tabs: bookQuest.tabs.join('|'), rows: bookQuest.rows.length },
  );
  check(
    'desktop.book.quest.content',
    (bookQuest.heading || '').includes('0 / 3') && (bookQuest.rows[0] || '').includes('北岸的芒婆婆 · 帮忙翻一锅椰饼'),
    { headingIncludes: '0 / 3', firstRowIncludes: '北岸的芒婆婆 · 帮忙翻一锅椰饼' },
    { heading: bookQuest.heading, firstRow: bookQuest.rows[0] },
  );
  await takeScreenshot(page, 'book-quest.png', 1440, 900);

  await page.locator('#panel .tabs .tab', { hasText: '河道图' }).click();
  await page.waitForSelector('#panel #map', { state: 'visible', timeout: 3000 });
  await page.waitForTimeout(300);
  const bookMap = await bookState(page);
  evidence.bookMap = bookMap;
  const mapCanvas = await sampleCanvas(page, 'desktop.book-map', '#map', { count: 2, gapMs: 120 });
  check(
    'desktop.book.map.open',
    bookMap.activeTab === '河道图' && bookMap.hasMap === true && bookMap.rows.length === 6,
    { activeTab: '河道图', hasMap: true, rows: 6 },
    { activeTab: bookMap.activeTab, hasMap: bookMap.hasMap, rows: bookMap.rows.length },
  );
  check(
    'desktop.book.map.content',
    bookMap.rows.some((r) => r.includes('花果汊')) &&
      bookMap.rows.some((r) => r.includes('椰香码头')) &&
      bookMap.rows.some((r) => r.includes('萤树湾')),
    'six map rows incl. 花果汊 / 椰香码头 / 萤树湾',
    bookMap.rows,
  );
  check(
    'desktop.book.map.canvas',
    mapCanvas.width === 320 && mapCanvas.height === 112 && mapCanvas.length === 320 * 112 * 4 && mapCanvas.meanLumaAvg > 20,
    { width: 320, height: 112, length: 320 * 112 * 4, meanLumaAvg: '>20' },
    { width: mapCanvas.width, height: mapCanvas.height, length: mapCanvas.length, meanLumaAvg: mapCanvas.meanLumaAvg },
  );
  await takeScreenshot(page, 'book-map.png', 1440, 900);

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('veil').hidden, { timeout: 3000 });
  evidence.afterBookEscape = await page.evaluate(() => ({ veilHidden: document.getElementById('veil').hidden, panelChildren: document.getElementById('panel').children.length }));
  check('desktop.book.escape', evidence.afterBookEscape.veilHidden === true && evidence.afterBookEscape.panelChildren === 0, { veilHidden: true, panelChildren: 0 }, evidence.afterBookEscape);

  // ---- 手记“带路”到芒婆婆 → 对话 → 翻椰饼小游戏 → 成功 ----
  await page.keyboard.press('m');
  await page.waitForFunction(() => {
    const veil = document.getElementById('veil');
    return !!veil && !veil.hidden && document.querySelector('#panel h2')?.textContent.trim() === '水市手记';
  }, { timeout: 3000 });
  await page.waitForTimeout(150);
  const reopened = await bookState(page);
  check('desktop.book.reopen', reopened.activeTab === '归潮灯' && reopened.rows.length === 4, { activeTab: '归潮灯', rows: 4 }, { activeTab: reopened.activeTab, rows: reopened.rows.length });
  await page.locator('#panel .row', { hasText: '帮忙翻一锅椰饼' }).click();
  await page.waitForFunction(() => {
    const veil = document.getElementById('veil');
    const h = document.querySelector('#panel .person h2');
    return !!veil && !veil.hidden && !!h && h.textContent.trim() === '芒婆婆';
  }, { timeout: 15000 });
  await page.waitForTimeout(300);
  const cakeDialog = await dialogState(page);
  evidence.cakeDialog = cakeDialog;
  const storageAtCakeTalk = await readStorage(page);
  log(`dialog 芒婆婆: ${JSON.stringify({ name: cakeDialog.name, job: cakeDialog.job, buttons: cakeDialog.buttons })}`);
  check(
    'desktop.cake.route.dialog',
    cakeDialog.name === '芒婆婆' &&
      cakeDialog.job === '椰饼摊主' &&
      (cakeDialog.text || '').includes('头一锅已经起了金边') &&
      cakeDialog.buttons.includes('帮忙翻椰饼'),
    { name: '芒婆婆', job: '椰饼摊主', textIncludes: '头一锅已经起了金边', buttonsIncludes: '帮忙翻椰饼' },
    { name: cakeDialog.name, job: cakeDialog.job, text: cakeDialog.text, buttons: cakeDialog.buttons },
  );
  check(
    'desktop.cake.route.storage.met',
    !!storageAtCakeTalk.parsed && storageAtCakeTalk.parsed.met.includes('captain') && storageAtCakeTalk.parsed.met.includes('cake'),
    "met includes ['captain','cake']",
    storageAtCakeTalk.parsed?.met,
  );
  await takeScreenshot(page, 'dialog-niangpopo.png', 1440, 900);

  await page.locator('#panel .responses button', { hasText: '帮忙翻椰饼' }).click();
  await page.waitForSelector('#pan', { state: 'visible', timeout: 3000 });
  await page.waitForTimeout(200);
  const cakeOpen = await dialogState(page);
  evidence.cakeOpen = cakeOpen;
  check(
    'desktop.cake.game.open',
    cakeOpen.h2 === '椰饼翻面' && cakeOpen.hasPan === true && cakeOpen.flipLabel?.includes('翻面') === true,
    { h2: '椰饼翻面', hasPan: true, flipLabelIncludes: '翻面' },
    { h2: cakeOpen.h2, hasPan: cakeOpen.hasPan, flipLabel: cakeOpen.flipLabel },
  );
  await takeScreenshot(page, 'cake.png', 1440, 900);
  const panCanvas = await sampleCanvas(page, 'desktop.cake-pan', '#pan', { count: 2, gapMs: 100 });
  check(
    'desktop.cake.pan.canvas',
    panCanvas.width === 188 && panCanvas.height === 78 && panCanvas.length === 188 * 78 * 4 && panCanvas.meanLumaAvg > 20,
    { width: 188, height: 78, length: 188 * 78 * 4, meanLumaAvg: '>20' },
    { width: panCanvas.width, height: panCanvas.height, length: panCanvas.length, meanLumaAvg: panCanvas.meanLumaAvg },
  );

  const cakePlay = await playCake(page);
  evidence.cakePlay = cakePlay;
  log(`cake play: ${JSON.stringify(cakePlay)}`);
  check(
    'desktop.cake.play.success',
    cakePlay.success === true,
    'pointer pressed inside green zone (pixel-read timing); storage.cake = true',
    cakePlay,
  );
  if (!cakePlay.success) throw new Error('Cake mini-game did not succeed after 3 attempts');

  await page.waitForFunction(() => {
    const h = document.querySelector('#panel .person h2');
    return !!h && h.textContent.trim() === '芒婆婆' && !!document.querySelector('#panel .responses');
  }, { timeout: 3000 });
  await page.waitForTimeout(350);
  const reward = await dialogState(page);
  const hudReward = await hudState(page);
  const storageWon = await readStorage(page);
  evidence.cakeReward = { dialog: reward, hud: hudReward, storage: storageWon };
  check(
    'desktop.cake.reward.dialog',
    reward.name === '芒婆婆' && (reward.text || '').includes('外脆里软') && (reward.text || '').includes('3 枚贝币') && reward.buttons.includes('看看下一站'),
    { name: '芒婆婆', textIncludes: ['外脆里软', '3 枚贝币'], buttonsIncludes: '看看下一站' },
    { name: reward.name, text: reward.text, buttons: reward.buttons },
  );
  check(
    'desktop.cake.reward.hud',
    hudReward.done === '1 / 3' && hudReward.coin === '39' && hudReward.goalText === '归潮灯' && hudReward.time === '19:50',
    { done: '1 / 3', coin: '39', goalText: '归潮灯', time: '19:50' },
    { done: hudReward.done, coin: hudReward.coin, goalText: hudReward.goalText, time: hudReward.time },
  );
  check(
    'desktop.cake.reward.storage',
    !!storageWon.parsed &&
      storageWon.parsed.cake === true &&
      storageWon.parsed.money === 39 &&
      Array.isArray(storageWon.parsed.meals) &&
      storageWon.parsed.meals.includes('cake') &&
      storageWon.parsed.met.includes('captain') &&
      storageWon.parsed.met.includes('cake') &&
      storageWon.parsed.day === 1190,
    { cake: true, money: 39, mealsIncludes: 'cake', metIncludes: ['captain', 'cake'], day: 1190 },
    storageWon.parsed && {
      cake: storageWon.parsed.cake,
      money: storageWon.parsed.money,
      meals: storageWon.parsed.meals,
      met: storageWon.parsed.met,
      day: storageWon.parsed.day,
    },
  );
  await takeScreenshot(page, 'cake-success.png', 1440, 900);

  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.getElementById('veil').hidden, { timeout: 3000 });
  check('desktop.cake.reward.escape', (await page.evaluate(() => document.getElementById('veil').hidden)) === true, true, true);

  // ---- 刷新后存档仍在 ----
  const beforeReload = await readStorage(page);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
  const readyAfterReload = await waitStartReady(page);
  const afterReload = await readStorage(page);
  evidence.reload = {
    beforeRaw: beforeReload.raw,
    afterLoadRaw: afterReload.raw,
    readyAfterReload,
    storageEqualAfterReload: beforeReload.raw === afterReload.raw,
  };
  check('desktop.reload.startScreenVisible', readyAfterReload.startHidden === false && readyAfterReload.ariaBusy === 'false', { startHidden: false, ariaBusy: 'false' }, { startHidden: readyAfterReload.startHidden, ariaBusy: readyAfterReload.ariaBusy });
  check('desktop.reload.storage.persisted', afterReload.raw === beforeReload.raw && !!afterReload.parsed && afterReload.parsed.cake === true && afterReload.parsed.money === 39 && afterReload.parsed.day === 1190, 'localStorage raw JSON unchanged after reload', { rawEqual: afterReload.raw === beforeReload.raw, parsed: afterReload.parsed });
  await page.waitForTimeout(300);
  await page.locator('#startBtn').click();
  await waitOverlayHidden(page, 5000);
  const hudAfterReload = await hudState(page);
  evidence.reload.hud = hudAfterReload;
  log(`HUD after reload + start: ${JSON.stringify(hudAfterReload)}`);
  check(
    'desktop.reload.hud.restored',
    hudAfterReload.area === '椰香码头' &&
      hudAfterReload.coin === '39' &&
      hudAfterReload.done === '1 / 3' &&
      hudAfterReload.goalText === '归潮灯' &&
      /^19:5[01]$/.test(hudAfterReload.time || ''),
    { area: '椰香码头', coin: '39', done: '1 / 3', goalText: '归潮灯', time: '19:50 or 19:51' },
    { area: hudAfterReload.area, coin: hudAfterReload.coin, done: hudAfterReload.done, goalText: hudAfterReload.goalText, time: hudAfterReload.time },
  );
  await takeScreenshot(page, 'game-after-reload.png', 1440, 900);
  const reloadCanvas = await sampleCanvas(page, 'desktop.game-after-reload', '#game', { count: 3, gapMs: 150 });
  check('desktop.reload.canvas.size', reloadCanvas.width === DESKTOP.canvas[0] && reloadCanvas.height === DESKTOP.canvas[1], DESKTOP.canvas, [reloadCanvas.width, reloadCanvas.height]);
  check('desktop.reload.canvas.nonblank', reloadCanvas.meanLumaAvg > 20, 'meanLumaAvg > 20', reloadCanvas.meanLumaAvg);
  const afterRestartStorage = await readStorage(page);
  check('desktop.reload.storage.unchangedAfterRestart', afterRestartStorage.raw === beforeReload.raw, 'localStorage raw JSON unchanged', { equal: afterRestartStorage.raw === beforeReload.raw });
  evidence.desktopStorageFinal = afterRestartStorage;
  const reloadedTerrain = await terrainState(page);
  const reloadedCells = afterRestartStorage.parsed?.terrain?.cells || {};
  check(
    'desktop.reload.terrain.persisted',
    reloadedTerrain.buildCount === '10' &&
      reloadedTerrain.undoDisabled === true &&
      Object.keys(reloadedCells).length === 10 &&
      reloadedCells['36,0'] === 'plank' &&
      reloadedCells['30,6'] === 'lotus',
    { buildCount: '10', cells: 10, samples: { '36,0': 'plank', '30,6': 'lotus' } },
    { buildCount: reloadedTerrain.buildCount, cells: Object.keys(reloadedCells).length, samples: { '36,0': reloadedCells['36,0'], '30,6': reloadedCells['30,6'] } },
  );

  const walkTarget = await terrainPoint(page, 38, 0, { camX: 722.5, camY: 37, viewW: 635, viewH: 380 });
  await page.mouse.click(walkTarget.x, walkTarget.y);
  try {
    await page.waitForFunction(() => document.getElementById('area').textContent.trim() === '潮间木栈', { timeout: 6000 });
  } catch {
    /* 失败时由下方断言记录实际区域 */
  }
  const walked = await hudState(page);
  evidence.terrainWalk = { target: walkTarget, hud: walked };
  check('desktop.terrain.walkable', walked.area === '潮间木栈' && walked.startHidden === true, '点击木栈后角色可走上去，区域名显示“潮间木栈”', walked.area);
  await takeScreenshot(page, 'terrain-walk.png', 1440, 900);

  await page.keyboard.press('m');
  await page.waitForFunction(() => document.querySelector('#panel h2')?.textContent.trim() === '水市手记', { timeout: 3000 });
  await page.locator('#panel .tabs .tab', { hasText: '怎么玩' }).click();
  await page.waitForTimeout(150);
  const guideBook = await bookState(page);
  check('desktop.book.guide.build', guideBook.rows.some((row) => row.includes('B 潮间营造')), '怎么玩页签包含“B 潮间营造”入口', guideBook.rows);
  await page.locator('#panel .row', { hasText: '重来' }).click();
  await page.waitForFunction(() => [...document.querySelectorAll('#panel .responses button')].some((b) => b.textContent.includes('确定重新开始')), { timeout: 3000 });
  await page.locator('#panel .responses button', { hasText: '确定重新开始' }).click();
  await page.waitForFunction(() => document.getElementById('veil').hidden && document.getElementById('buildCount').textContent.trim() === '0', { timeout: 3000 });
  const resetStorage = await readStorage(page);
  const resetTerrainState = await terrainState(page);
  check(
    'desktop.terrain.reset',
    !!resetStorage.parsed &&
      resetStorage.parsed.cake === false &&
      !!resetStorage.parsed.terrain &&
      Object.keys(resetStorage.parsed.terrain.cells || {}).length === 0 &&
      resetTerrainState.buildCount === '0' &&
      resetTerrainState.stats === '木栈 0 · 莲田 0',
    '手记“重来”会同时清空地形与故事进度',
    { cake: resetStorage.parsed?.cake, terrain: resetStorage.parsed?.terrain, buildCount: resetTerrainState.buildCount, stats: resetTerrainState.stats },
  );

  evidence.durationUntilDesktopEndMs = elapsedMs();
  await context.close();
  runtime.desktopContext = null;
  finishDiagnostics('desktop', diag);
}

// ---------------------------------------------------------------------------
// Mobile flow (390x844, separate fresh context with isMobile + hasTouch)
// ---------------------------------------------------------------------------

async function runMobile(browser, baseUrl) {
  log('=== mobile 390x844 (separate fresh context: isMobile, hasTouch, DPR 1) ===');
  const context = await browser.newContext({
    viewport: { width: MOBILE.width, height: MOBILE.height },
    screen: { width: MOBILE.width, height: MOBILE.height },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    timezoneId: 'Asia/Shanghai',
  });
  runtime.mobileContext = context;
  const page = await context.newPage();
  const diag = makeDiagnosticsBucket();
  wireDiagnostics(page, diag);
  const evidence = {
    viewport: { width: MOBILE.width, height: MOBILE.height, deviceScaleFactor: 1, isMobile: true, hasTouch: true },
  };
  summary.evidence.mobile = evidence;

  await page.goto(baseUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });
  const ready = await waitStartReady(page);
  evidence.ready = ready;
  evidence.readyAfterMs = elapsedMs();
  log(`mobile start screen ready (${elapsedMs()} ms after script start)`);
  check(
    'mobile.start.ready',
    ready.ariaBusy === 'false' && ready.btnDisabled === false && (ready.btnLabel || '').includes('开始游市'),
    { ariaBusy: 'false', btnDisabled: false, btnLabelIncludes: '开始游市' },
    { ariaBusy: ready.ariaBusy, btnDisabled: ready.btnDisabled, btnLabel: ready.btnLabel },
  );

  const layout = await page.evaluate(() => {
    const canvas = document.getElementById('game');
    const r = canvas.getBoundingClientRect();
    const start = document.getElementById('startScreen');
    const btn = document.getElementById('startBtn');
    const br = btn.getBoundingClientRect();
    const cs = (id) => getComputedStyle(document.getElementById(id)).display;
    return {
      innerWidth,
      innerHeight,
      devicePixelRatio,
      screen: [screen.width, screen.height],
      coarsePointer: matchMedia('(pointer: coarse)').matches,
      canvas: { w: canvas.width, h: canvas.height, rect: { x: r.x, y: r.y, width: r.width, height: r.height } },
      start: { scrollHeight: start.scrollHeight, clientHeight: start.clientHeight, scrollTop: start.scrollTop },
      btn: { x: br.x, y: br.y, width: br.width, height: br.height, top: br.top, bottom: br.bottom, left: br.left, right: br.right },
      display: { full: cs('full'), guide: cs('guide'), startTips: getComputedStyle(document.querySelector('.start-tips')).display },
      scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
      startTitle: document.getElementById('startTitle')?.getAttribute('aria-label') ?? null,
      stageRect: (() => {
        const sr = document.getElementById('stage').getBoundingClientRect();
        return { x: sr.x, y: sr.y, width: sr.width, height: sr.height, bottom: sr.bottom };
      })(),
      footer: (() => {
        const el = document.getElementById('siteFooter');
        const fr = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          rect: { x: fr.x, y: fr.y, width: fr.width, height: fr.height, bottom: fr.bottom },
          text: el.innerText.replace(/\s+/g, ' ').trim(),
          visible: cs.display !== 'none' && cs.visibility !== 'hidden' && fr.width > 0 && fr.height > 0,
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          links: [...el.querySelectorAll('a')].map((a) => {
            const ar = a.getBoundingClientRect();
            return { href: a.getAttribute('href'), left: ar.left, right: ar.right, top: ar.top, bottom: ar.bottom, width: ar.width, height: ar.height };
          }),
        };
      })(),
    };
  });
  evidence.layout = layout;
  check(
    'mobile.start.viewport',
    layout.innerWidth === 390 && layout.innerHeight === 844 && layout.devicePixelRatio === 1 && layout.coarsePointer === true,
    { innerWidth: 390, innerHeight: 844, devicePixelRatio: 1, coarsePointer: true },
    { innerWidth: layout.innerWidth, innerHeight: layout.innerHeight, devicePixelRatio: layout.devicePixelRatio, coarsePointer: layout.coarsePointer },
  );
  check(
    'mobile.start.layout',
    layout.btn.top >= 0 && layout.btn.bottom <= 844 && layout.btn.left >= 0 && layout.btn.right <= 390 && layout.start.scrollHeight <= layout.start.clientHeight + 1 && layout.scroll[0] === 390,
    'start button fully in 390x844 viewport, no start-screen or horizontal overflow',
    { btnTop: layout.btn.top, btnBottom: layout.btn.bottom, startScrollHeight: layout.start.scrollHeight, startClientHeight: layout.start.clientHeight, scroll: layout.scroll },
  );
  check(
    'mobile.footer.copyright',
    layout.footer.visible &&
      layout.footer.text.includes('© 2026') &&
      layout.footer.text.includes('无极Ayaya') &&
      layout.footer.text.includes('v0.2') &&
      layout.footer.text.includes('lzytttttt@gmail.com') &&
      layout.footer.links.length === 2 &&
      layout.footer.links[0].href === 'mailto:lzytttttt@gmail.com' &&
      layout.footer.links[1].href === 'https://github.com/lzytttttt',
    '移动端页脚显示完整版权、版本、邮箱与 GitHub 主页链接',
    layout.footer,
  );
  check(
    'mobile.footer.layout',
    layout.footer.rect.x === 0 &&
      layout.footer.rect.width === 390 &&
      layout.footer.rect.bottom === 844 &&
      layout.footer.rect.height >= 40 &&
      layout.footer.rect.y === layout.stageRect.height &&
      layout.footer.scrollWidth <= layout.footer.clientWidth + 1 &&
      layout.footer.links.every((a) => a.left >= 0 && a.right <= 390 && a.top >= layout.footer.rect.y && a.bottom <= 844 && a.width > 0),
    '移动端版权栏贴底且无横向溢出，舞台与页脚上下相接，两个链接完整可见',
    { stage: layout.stageRect, footer: layout.footer.rect, links: layout.footer.links, scrollWidth: layout.footer.scrollWidth, clientWidth: layout.footer.clientWidth },
  );

  const startStorage = await readStorage(page);
  evidence.startStorage = startStorage;
  check(
    'mobile.start.storage.clean',
    !!startStorage.parsed && startStorage.parsed.money === 36 && Array.isArray(startStorage.parsed.met) && startStorage.parsed.met.length === 0 && startStorage.parsed.cake === false,
    { money: 36, met: [], cake: false },
    startStorage.parsed && { money: startStorage.parsed.money, met: startStorage.parsed.met, cake: startStorage.parsed.cake },
  );

  await page.waitForTimeout(1500);
  await takeScreenshot(page, 'start-390.png', 390, 844);

  await page.locator('#startBtn').tap();
  await waitOverlayHidden(page, 5000);
  evidence.startTransition = await page.evaluate(() => {
    const start = document.getElementById('startScreen');
    return { startHidden: start.hidden, startClass: start.className, stageClass: document.getElementById('stage').className };
  });
  check(
    'mobile.game.startTransition',
    evidence.startTransition.startHidden === true && !evidence.startTransition.startClass.includes('leaving') && evidence.startTransition.stageClass === '',
    { startHidden: true, startClass: 'no leaving', stageClass: '' },
    evidence.startTransition,
  );

  const hud = await hudState(page);
  evidence.hud = hud;
  log(`mobile HUD after start: ${JSON.stringify(hud)}`);
  check(
    'mobile.game.hud.initial',
    hud.area === '椰香码头' && /^16:(20|21)$/.test(hud.time || '') && hud.goalText === '归潮灯' && hud.done === '0 / 3' && hud.coin === '36' && hud.actionHidden === false && hud.actText === '登船游市',
    { area: '椰香码头', time: '16:20 or 16:21', goalText: '归潮灯', done: '0 / 3', coin: '36', actionHidden: false, actText: '登船游市' },
    { area: hud.area, time: hud.time, goalText: hud.goalText, done: hud.done, coin: hud.coin, actionHidden: hud.actionHidden, actText: hud.actText },
  );

  await takeScreenshot(page, 'game-390.png', 390, 844);
  const mday = await sampleCanvas(page, 'mobile.game-day', '#game', { count: 2, gapMs: 150 });
  check('mobile.game.canvas.size', mday.width === MOBILE.canvas[0] && mday.height === MOBILE.canvas[1], MOBILE.canvas, [mday.width, mday.height]);
  check('mobile.game.canvas.length', mday.length === MOBILE.canvas[0] * MOBILE.canvas[1] * 4, MOBILE.canvas[0] * MOBILE.canvas[1] * 4, mday.length);
  check('mobile.game.canvas.nonblank', mday.meanLumaAvg > 20 && mday.frames[0].maxLuma >= 200, 'meanLumaAvg > 20 and maxLuma >= 200', { meanLumaAvg: mday.meanLumaAvg, maxLuma: mday.frames[0].maxLuma });

  // ---- 0.2 潮间营造：触屏入口、工具条不溢出与点按落笔 ----
  check('mobile.terrain.entryVisible', await page.locator('#build').isVisible(), '移动端 HUD 显示潮间营造入口', true);
  await page.locator('#build').tap();
  await page.waitForFunction(() => !document.getElementById('buildBar').hidden, { timeout: 3000 });
  await page.waitForTimeout(250);
  const mobileTerrainOpen = await terrainState(page);
  evidence.terrainOpen = mobileTerrainOpen;
  const buttonsInViewport = mobileTerrainOpen.buttons.every(
    (b) => b.visible && b.left >= 0 && b.right <= 390 && b.top >= 0 && b.bottom <= mobileTerrainOpen.barRect.bottom + 0.5 && b.height >= 38,
  );
  check(
    'mobile.terrain.toolbar',
    mobileTerrainOpen.barHidden === false &&
      mobileTerrainOpen.modeClass.includes('building') &&
      mobileTerrainOpen.scrollWidth === 390 &&
      mobileTerrainOpen.barRect.x >= 0 &&
      mobileTerrainOpen.barRect.x + mobileTerrainOpen.barRect.width <= 390 &&
      mobileTerrainOpen.barRect.bottom <= 844 &&
      buttonsInViewport &&
      mobileTerrainOpen.buttons.filter((b) => b.tool).length === 3,
    '移动端营造工具条不横向溢出，所有按钮完整可见且触控高度≥38px',
    { barRect: mobileTerrainOpen.barRect, scrollWidth: mobileTerrainOpen.scrollWidth, buttons: mobileTerrainOpen.buttons },
  );
  const mobilePoint = await terrainPoint(page, 38, 1, { camX: 891.5, camY: 184, viewW: 297, viewH: 602 });
  await page.touchscreen.tap(mobilePoint.x, mobilePoint.y);
  await page.waitForTimeout(200);
  const mobileBuilt = await terrainState(page);
  const mobileStorage = await readStorage(page);
  evidence.terrainTap = { point: mobilePoint, state: mobileBuilt, storage: mobileStorage.parsed?.terrain };
  check(
    'mobile.terrain.tapPlace',
    mobileBuilt.stats === '木栈 1 · 莲田 0' &&
      mobileBuilt.buildCount === '1' &&
      mobileStorage.parsed?.terrain?.cells?.['38,1'] === 'plank',
    { stats: '木栈 1 · 莲田 0', cell: 'plank' },
    { stats: mobileBuilt.stats, cell: mobileStorage.parsed?.terrain?.cells?.['38,1'] },
  );
  await takeScreenshot(page, 'terrain-mobile.png', 390, 844);
  await page.locator('#buildDone').tap();
  await page.waitForFunction(() => document.getElementById('buildBar').hidden, { timeout: 3000 });
  await page.waitForTimeout(250);
  const mobileClosed = await terrainState(page);
  check(
    'mobile.terrain.close',
    mobileClosed.barHidden === true &&
      !mobileClosed.modeClass.includes('building') &&
      mobileClosed.hudVisibility === 'visible' &&
      mobileClosed.buildCount === '1',
    { barHidden: true, hudVisibility: 'visible', buildCount: '1' },
    { barHidden: mobileClosed.barHidden, modeClass: mobileClosed.modeClass, hudVisibility: mobileClosed.hudVisibility, buildCount: mobileClosed.buildCount },
  );

  await context.close();
  runtime.mobileContext = null;
  finishDiagnostics('mobile', diag);
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv.slice(2));
  currentOut = args.out;
  await fsp.mkdir(currentOut, { recursive: true });
  summary.outDir = currentOut;
  summary.label = args.label;
  summary.mode = args.base ? 'external-base' : 'builtin-static-server-original';
  summary.env.chromePath = args.chrome;
  try {
    summary.env.playwrightCore = JSON.parse(
      await fsp.readFile(path.join(WORKSPACE, 'node_modules', 'playwright-core', 'package.json'), 'utf8'),
    ).version;
  } catch {
    summary.env.playwrightCore = 'unknown';
  }
  log(`label=${args.label ?? '(none)'} mode=${summary.mode} out=${currentOut}`);
  log(`node=${process.version} playwright-core=${summary.env.playwrightCore} chrome=${args.chrome}`);

  if (args.base) {
    currentBase = args.base;
    summary.baseUrl = args.base;
  } else {
    const handle = await startOriginalServer();
    runtime.server = handle.server;
    currentBase = handle.url;
    summary.baseUrl = handle.url;
  }
  if (!fs.existsSync(args.chrome)) {
    throw new Error(`Chrome executable not found: ${args.chrome}`);
  }

  runtime.browser = await chromium.launch({ executablePath: args.chrome, headless: true });
  summary.env.chromeVersion = runtime.browser.version();
  log(`Chrome ${summary.env.chromeVersion} launched headless (playwright-core ${summary.env.playwrightCore})`);

  await runDesktop(runtime.browser, currentBase);
  await runMobile(runtime.browser, currentBase);
}

try {
  await main();
} catch (error) {
  console.error(error?.stack || String(error));
  check('harness.noFatalError', false, 'no uncaught exception', String(error?.stack || error).slice(0, 1500));
} finally {
  try {
    if (runtime.desktopContext) await runtime.desktopContext.close();
  } catch {
    /* ignore */
  }
  try {
    if (runtime.mobileContext) await runtime.mobileContext.close();
  } catch {
    /* ignore */
  }
  try {
    if (runtime.browser) await runtime.browser.close();
  } catch {
    /* ignore */
  }
  try {
    if (runtime.server) await new Promise((resolve) => runtime.server.close(resolve));
  } catch {
    /* ignore */
  }
  summary.finishedAt = new Date().toISOString();
  summary.durationMs = elapsedMs();
  summary.counts = { total: passed + failed, passed, failed };
  summary.result = failed === 0 ? 'PASS' : 'FAIL';
  summary.failures = summary.checks.filter((c) => !c.ok).map((c) => c.id);
  try {
    await fsp.writeFile(path.join(currentOut, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');
    await fsp.writeFile(path.join(currentOut, 'run.log'), `${logLines.join('\n')}\n`, 'utf8');
  } catch (writeError) {
    console.error('Failed to write summary/run.log:', writeError);
    process.exitCode = 1;
  }
  console.log(`\nRESULT: ${summary.result} | TOTAL=${passed + failed} PASS=${passed} FAIL=${failed} | ${(summary.durationMs / 1000).toFixed(1)}s`);
  console.log(`summary: ${path.join(currentOut, 'summary.json')}`);
  console.log(`log:     ${path.join(currentOut, 'run.log')}`);
  if (failed > 0) process.exitCode = 1;
}
