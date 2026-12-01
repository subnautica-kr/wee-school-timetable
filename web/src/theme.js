// 흐린 글자(c="dimmed") 색 한 곳 — 흰 바탕 대비 6.09:1(기본 #868e96 은 3.32:1).
// 어두운 모드는 Mantine 기본값 그대로 둔다.
export const DIMMED_LIGHT = '#5c636a';

export function cssVariablesResolver() {
  return {
    variables: {},
    light: { '--mantine-color-dimmed': DIMMED_LIGHT },
    dark: {},
  };
}
