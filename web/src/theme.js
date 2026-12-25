import { createTheme, Alert } from '@mantine/core';
import { t } from '../../shared/text/index.js';

// 알림 줄(Alert) 닫기 단추의 화면 읽기 이름 — 알림마다 달지 않고 테마 기본값 한 곳에서 준다.
export const appTheme = createTheme({
  components: {
    Alert: Alert.extend({ defaultProps: { closeButtonLabel: t('common.alert.close') } }),
  },
});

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
