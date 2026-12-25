// T-1632: 통신이 끊겨 fetch 가 던지면 영어 'Failed to fetch' 가 아니라 한글 글이 나온다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { api, apiFile } from '../web/src/api.js';
import { t } from '../shared/text/index.js';

const withFetchThrowing = async (fn) => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => { throw new TypeError('Failed to fetch'); };
  try { await fn(); } finally { globalThis.fetch = realFetch; }
};

test('T-1632 api: fetch 가 던지면 한글 글의 오류로 바뀐다', () => withFetchThrowing(async () => {
  await assert.rejects(() => api('GET', '/x'), (e) => {
    assert.equal(e.message, t('common.api.offline'));
    assert.match(e.message, /인터넷 연결/);
    assert.doesNotMatch(e.message, /Failed to fetch/);
    return true;
  });
}));

test('T-1632 apiFile: 파일 길도 같다', () => withFetchThrowing(async () => {
  await assert.rejects(() => apiFile('/x', new Blob(['a'])), (e) => e.message === t('common.api.offline'));
}));
