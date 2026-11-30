// 학교 자료 넣기 단계 이름 — 서버는 늘 기본 낱말로 만든 label 을 주므로, 화면은 key 로 지금 고른 낱말에 맞춰 다시 읽는다(T-1363).
import { t } from '../../../shared/text/index.js';

export const stepLabel = (step) => t(`school.setup_step.${step.key}`);
