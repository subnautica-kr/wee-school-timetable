// 보결 후보 등급 A~D 의 사람 말 이름 — 뜻은 server/candidates.js 의 판정과 같아야 한다(시험이 지킨다).
// 글은 shared/text/audit.js 의 「grade」 묶음에 있다(T-1318c).
import { t } from './text/index.js';

export const SUB_GRADES = Object.fromEntries(['A', 'B', 'C', 'D'].map((g) => [g, { name: t(`audit.grade.${g.toLowerCase()}_name`), hint: t(`audit.grade.${g.toLowerCase()}_hint`) }]));
