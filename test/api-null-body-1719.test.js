// T-1719: 본문이 JSON null 인 성공 응답(시안에 생성 정보가 없을 때의 gen-info)이 실패로 읽히지 않는다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { api } from '../web/src/api.js';

const withFetch = async (res, fn) => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => res;
  try { await fn(); } finally { globalThis.fetch = real; }
};
const reply = (body, status = 200) => new Response(body, { status });

test('T-1719 api: 200 + 본문 null 은 null 로 돌려주고 던지지 않는다', () => withFetch(reply('null'), async () => {
  assert.equal(await api('GET', '/schools/1/timetables/2/gen-info'), null);
}));
test('T-1719 api: 200 + 빈 본문·배열·빈 객체도 던지지 않는다', async () => {
  await withFetch(reply(''), async () => assert.deepEqual(await api('GET', '/x'), {}));
  await withFetch(reply('[]'), async () => assert.deepEqual(await api('GET', '/x'), []));
  await withFetch(reply('{}'), async () => assert.deepEqual(await api('GET', '/x'), {}));
});
test('T-1719 api: 오류 상태 + 본문 null 은 기본 문구로 던진다', () => withFetch(reply('null', 500), async () => {
  await assert.rejects(() => api('GET', '/x'), (e) => e.status === 500 && typeof e.message === 'string' && e.message.length > 0);
}));
