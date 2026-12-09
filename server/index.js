import { createPool } from './db.js';
import { createApp } from './app.js';
import { startCleanups } from './cleanup.js';
import { dataKeyWarning } from './seal.js';
import { t } from '../shared/text/index.js';

const pool = createPool();
const app = createApp(pool);
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(t('admin.srv_boot.listening', { 포트: port })));
if (process.env.COOKIE_SECURE !== 'false') console.warn(t('admin.srv_boot.cookie_secure_http'));
startCleanups(pool); // 깨어날 때 한 번 + 하루마다 뒷정리(소식 90일 비우기 등)
{ const w = dataKeyWarning(); if (w) console.warn(w); } // 메모 암호 열쇠 경고(런7) — 값은 안 찍는다
