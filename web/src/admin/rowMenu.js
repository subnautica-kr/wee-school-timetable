// 순수: 명단 줄 「…」 메뉴에 들어갈 항목 고르기(T-1410w). 지우기는 항상 맨 아래·빨강.
// 줄 스위치(교과별로 따로 모으기)는 메뉴가 아니라 줄에 둔다.
export function rowMenuItems(m) {
  const items = [m.hasAccount ? { key: 'unlink', text: 'roster.unlink.menu' } : { key: 'link', text: 'roster.link.menu' }];
  if (m.isConcurrent) items.push({ key: 'concurrent', text: 'roster.concurrent_ui.edit' });
  if (m.hasAccount) items.push({ key: 'reset', text: 'roster.row.reset' });
  items.push({ key: 'delete', text: 'roster.row.delete', danger: true });
  return items;
}
