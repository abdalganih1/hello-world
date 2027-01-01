// Uploads the "site" folder to a NEW R2 bucket and prints a temporary link.
// Usage:  node upload.mjs            upload, link works for 7 days
//         node upload.mjs --delete   remove the files now
import { spawn } from 'node:child_process';
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url)), BUCKET = 'thw-drawings-share', DAYS = 7, STATE = join(DIR, 'state.json');
process.chdir(DIR);
const TYPE = { '.html': 'text/html', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.zip': 'application/zip', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };

const wr = (args, show = false) => new Promise(ok => {
  const c = spawn('npx', ['--yes', 'wrangler@4', ...args], { shell: process.platform === 'win32', stdio: show ? 'inherit' : ['ignore', 'pipe', 'pipe'] });
  let out = ''; c.stdout?.on('data', d => out += d); c.stderr?.on('data', d => out += d);
  c.on('error', e => ok({ code: 1, out: String(e) })); c.on('close', code => ok({ code, out }));
});
const die = (m, r) => { console.error('\nERROR: ' + m + '\n' + (r?.out || '')); process.exit(1); };
const files = (d = 'site') => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(`${d}/${e.name}`) : [`${d}/${e.name}`]);
const pool = async (list, n, fn) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };

const who = await wr(['whoami']);
if (who.code || /not authenticated/i.test(who.out)) { console.log('Opening Cloudflare login in the browser...'); if ((await wr(['login'], true)).code) die('login failed'); }

let st = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : null;
if (process.argv.includes('--delete')) {
  if (!st) die('nothing uploaded from this folder');
  await pool(files(), 4, async f => { const r = await wr(['r2', 'object', 'delete', `${BUCKET}/${st.key}/${f.slice(5)}`, '--remote']); if (r.code) die('could not delete ' + f, r); });
  console.log('Deleted. The link no longer works.'); process.exit(0);
}

console.log('1/4 bucket ' + BUCKET);
let r = await wr(['r2', 'bucket', 'create', BUCKET]);
if (r.code && !/already (exists|own)|10004/i.test(r.out)) die('could not create the bucket', r);
console.log(`2/4 auto delete after ${DAYS} days`);
r = await wr(['r2', 'bucket', 'lifecycle', 'list', BUCKET]);
if (!/expire-share/.test(r.out)) { r = await wr(['r2', 'bucket', 'lifecycle', 'add', BUCKET, 'expire-share', '--prefix', 't/', '--expire-days', String(DAYS), '--force']); if (r.code) die('could not set auto delete. Nothing was uploaded.', r); }

st ??= { key: 't/' + randomBytes(12).toString('hex'), done: [] };
const all = files(), todo = all.filter(f => !st.done.includes(f)); let n = all.length - todo.length;
console.log('3/4 uploading ' + all.length + ' files');
await pool(todo, 4, async f => {
  let r; for (let i = 0; i < 3; i++) { r = await wr(['r2', 'object', 'put', `${BUCKET}/${st.key}/${f.slice(5)}`, '--file', f, '--content-type', TYPE[extname(f)] ?? 'application/octet-stream', '--remote']); if (!r.code) break; }
  if (r.code) die('could not upload ' + f + '. Run the script again, it continues from here.', r);
  st.done.push(f); writeFileSync(STATE, JSON.stringify(st)); process.stdout.write(`\r   ${++n}/${all.length}`);
});
console.log('\n4/4 public link');
r = await wr(['r2', 'bucket', 'dev-url', 'enable', BUCKET, '--force']); if (r.code) die('could not enable the public link', r);
r = await wr(['r2', 'bucket', 'dev-url', 'get', BUCKET]);
const host = r.out.match(/https:\/\/pub-[a-z0-9]+\.r2\.dev/)?.[0]; if (!host) die('uploaded, but the public address was not found', r);
console.log(`\nLINK (${DAYS} days):\n${host}/${st.key}/index.html\n\nDelete earlier:  node upload.mjs --delete`);
