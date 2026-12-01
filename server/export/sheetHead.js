import { t } from '../../shared/text/index.js';

// 엑셀 양식 열 머리(T-1366) — 머리줄엔 짧은 낱말(head)만, 풀이는 머리 칸 메모(note)로. 옛 양식의 긴 머리(old)도 같은 열로 읽는다.
// headed('school.excel_loads', 'teacher', true, {...}) → head = `<묶음>.teacher_head` · old = `<묶음>.teacher` · note = `<묶음>.teacher_note`
// short=false 면 기존 키가 이미 짧은 낱말이라 head = `<묶음>.<낱말 키>` 이고 old 는 없다. word 는 문구 키가 열 key 와 다를 때만.
// getter 로 두는 까닭: 요청 학교의 낱말({낱말:교과} 등)이 부를 때마다 바뀐다(T-1364). 스프레드로 베끼면 값이 굳는다.
export function headed(group, key, short, col, word = key) {
  return Object.defineProperties({ key, ...col }, {
    head: { get: () => t(short ? `${group}.${word}_head` : `${group}.${word}`), enumerable: true },
    old: { get: () => (short ? t(`${group}.${word}`) : null), enumerable: true },
    note: { get: () => t(`${group}.${word}_note`), enumerable: true },
  });
}

// 양식의 보기 줄 — 선생님(첫) 칸이 「예)」로 시작하는 줄은 조용히 건너뛴다(못 읽음으로 세지 않는다 · 시수표 탭·학교 자료 넣기 두 길 같이)
export const EXAMPLE_ROW = /^\s*예\s*\)/; // 문구-예외: 양식 보기 줄 표식(output.load_head.ex_*)
