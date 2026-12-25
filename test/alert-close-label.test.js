// 알림 줄 닫기 단추의 화면 읽기 이름은 테마 기본값 한 곳에서 붙는다(T-1750).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const req = createRequire(new URL('../web/package.json', import.meta.url));
const React = req('react');
const { renderToStaticMarkup } = req('react-dom/server');
const { MantineProvider, Alert } = req('@mantine/core');
const { appTheme } = await import('../web/src/theme.js');

test('테마를 건 Alert 의 닫기 단추에 「닫기」 이름이 붙는다', () => {
  const html = renderToStaticMarkup(
    React.createElement(MantineProvider, { theme: appTheme }, React.createElement(Alert, { withCloseButton: true }, '안내')),
  );
  assert.match(html, /aria-label="닫기"/);
});
