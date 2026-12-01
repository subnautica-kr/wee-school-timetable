// 기능 소개 카드 문구 — 시간표 일을 안 해 본 처음 쓰는 선생님 눈높이.
// 키는 shared/features.js 의 FEATURE_KEYS + 맨 앞 intro(스위치 없는 0단계). terms 는 web/src/glossary.js 의 낱말.
// 칸: line 한 줄 · terms/concept 개념 · forSchools 이런 학교 · pain 손으로 하면 · relief 켜면 · scene 장면 · skipIf 꺼 둬도 되는 학교 · tryIt 처음 해 볼 동작
// 장면 속 학교·사람은 전부 지어낸 것이다. 화면에는 PITCH_NOTE 를 같이 보여 준다.
// 글은 shared/text/guide.js 의 「pitch_<키>」 묶음에 있다 — 여기는 읽어 모으기만 한다(T-1318c).
import { t, liveText } from './text/index.js';

export const PITCH_NOTE = t('guide.pitch_common.note');

const PITCH_KEYS = ['intro', 'school', 'setup', 'loads', 'output', 'import', 'gen', 'pins', 'soft', 'small', 'levels', 'sub', 'rooms', 'att', 'audit', 'orgcfg'];
const FIELDS = { line: 'line', concept: 'concept', forSchools: 'for_schools', pain: 'pain', relief: 'relief', scene: 'scene', skipIf: 'skip_if', tryIt: 'try_it' };
function pitchOf(key) {
  const g = `guide.pitch_${key}`;
  const terms = [];
  for (let i = 1; t.has(`${g}.term${i}`); i += 1) terms.push(t(`${g}.term${i}`));
  const p = { line: t(`${g}.line`), terms };
  for (const [f, k] of Object.entries(FIELDS).slice(1)) p[f] = t(`${g}.${k}`);
  return p;
}
export const PITCH = liveText(() => Object.fromEntries(PITCH_KEYS.map((k) => [k, pitchOf(k)])));
