// 把 configs/backend-runtime-config.json 写入本机 gemini-web2api 后端的运行时配置。
// 用法: node scripts/apply-runtime-config.mjs [config.json]
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const dataDir = process.env.GEMINI_WEB_DATA_DIR || path.join(os.homedir(), '.local', 'share', 'magpie-gemini-web');
const input = process.argv[2] || path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'configs', 'backend-runtime-config.json');
const config = JSON.parse(fs.readFileSync(path.resolve(input), 'utf8'));
const backendConfig = JSON.parse(fs.readFileSync(path.join(dataDir, 'config.json'), 'utf8'));
const secrets = JSON.parse(fs.readFileSync(path.join(dataDir, 'secrets.json'), 'utf8'));
const origin = `http://${backendConfig.host || '127.0.0.1'}:${backendConfig.port || 8083}`;
const res = await fetch(`${origin}/admin/api/config`, {
  method: 'PUT',
  headers: { Authorization: `Bearer ${secrets.adminToken}`, 'Content-Type': 'application/json' },
  body: JSON.stringify(config),
});
console.log(res.status, (await res.text()).slice(0, 300));
