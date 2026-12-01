import {spawn} from 'node:child_process';
import {once} from 'node:events';
const root = new URL('../', import.meta.url);
async function run(command, args, env = process.env) {
  const child = spawn(command, args, {cwd:root, stdio:'inherit', env});
  const [code] = await once(child, 'exit');
  if (code !== 0) throw Error(command + ' failed with exit code ' + code);
}
for (const file of ['app.js','catalog.js','backup-crypto.js','sw.js']) await run(process.execPath, ['--check',file]);
const server = spawn('python3', ['tests/server.py'], {cwd:root,stdio:'ignore'});
try {
  let ready = false;
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null) throw Error('Local server could not start. Free port 8765.');
    try { const response = await fetch('http://127.0.0.1:8765/VERSION'); ready = response.ok; } catch {}
    if (ready) break;
    await new Promise(resolve => setTimeout(resolve,100));
  }
  if (!ready) throw Error('Local server did not become ready.');
  await run(process.execPath, ['tests/browser.mjs']);
} finally { server.kill(); }
