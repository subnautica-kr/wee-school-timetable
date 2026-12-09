import { t, liveText } from '../../../shared/text/index.js';

// 권장 규칙 20개의 학교 사람 말 이름 + 한 줄 풀이(화면 표시용 — 저장 키·soft.js 라벨은 그대로). 글은 shared/text/rules.js 의 rule_name·rule_desc.
export const RULE_TEXT = liveText(() => ({
  lunchBreak: [t('rules.rule_name.lunch_break'), t('rules.rule_desc.lunch_break')],
  roomClassSplit: [t('rules.rule_name.room_class_split'), t('rules.rule_desc.room_class_split')],
  oneSubjectDay: [t('rules.rule_name.one_subject_day'), t('rules.rule_desc.one_subject_day')],
  classGap: [t('rules.rule_name.class_gap'), t('rules.rule_desc.class_gap')],
  consecutive: [t('rules.rule_name.consecutive'), t('rules.rule_desc.consecutive')],
  compactDay: [t('rules.rule_name.compact_day'), t('rules.rule_desc.compact_day')],
  prefConsec: [t('rules.rule_name.pref_consec'), t('rules.rule_desc.pref_consec')],
  roundSync: [t('rules.rule_name.round_sync'), t('rules.rule_desc.round_sync')],
  classDailyCap: [t('rules.rule_name.class_daily_cap'), t('rules.rule_desc.class_daily_cap')],
  cycleSpread: [t('rules.rule_name.cycle_spread'), t('rules.rule_desc.cycle_spread')],
  subjAdjacent: [t('rules.rule_name.subj_adjacent'), t('rules.rule_desc.subj_adjacent')],
  gradeBlock: [t('rules.rule_name.grade_block'), t('rules.rule_desc.grade_block')],
  avoidance: [t('rules.rule_name.avoidance'), t('rules.rule_desc.avoidance')],
  amBalance: [t('rules.rule_name.am_balance'), t('rules.rule_desc.am_balance')],
  sameDaySamePeriod: [t('rules.rule_name.same_day_same_period'), t('rules.rule_desc.same_day_same_period')],
  teacherDayCompact: [t('rules.rule_name.teacher_day_compact'), t('rules.rule_desc.teacher_day_compact')],
  blockPref: [t('rules.rule_name.block_pref'), t('rules.rule_desc.block_pref')],
  priorityEarly: [t('rules.rule_name.priority_early'), t('rules.rule_desc.priority_early')],
  gatherSingles: [t('rules.rule_name.gather_singles'), t('rules.rule_desc.gather_singles')],
  roomDaySplit: [t('rules.rule_name.room_day_split'), t('rules.rule_desc.room_day_split')],
}));
