import { t } from '../../../shared/text/index.js';
import { saveBlob } from '../download.js';
// 「아이디 · 임시 비밀번호」 목록 CSV — 서버는 임시 비밀번호를 저장하지 않으므로 화면에서 만든다(엑셀이 한글을 읽도록 BOM)
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
export function tempCsv(results) {
  const lines = [t('admin.csv.head'), ...results.filter((r) => r.ok !== false && r.temp).map((r) => [r.name, r.loginId, r.temp].map(q).join(','))];
  return '﻿' + lines.join('\r\n');
}
export function downloadTemp(name, results) {
  saveBlob(new Blob([tempCsv(results)], { type: 'text/csv;charset=utf-8' }), name);
}
