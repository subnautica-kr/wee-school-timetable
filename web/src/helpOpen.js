// 밖에서 도움말 창을 「이 화면 소개」로 여는 길(T-1475). 「도움말에서 보기」 단추(T-1474)가 openHelp(화면키)를 부른다.
// 화면 키 = 소개 글 키(shared/feature-pitch.js PITCH 의 키). 모르는 키·빈 값이면 도움말이 맨 위로 열린다.
export const HELP_EVENT = 'tt-open-help';
export function openHelp(screenKey) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(HELP_EVENT, { detail: { screen: screenKey ?? null } }));
}
