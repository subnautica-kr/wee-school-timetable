// 시험 준비용 「사람 만드는 도우미」 — 지금 화면이 쓰는 길(POST /api/orgs/:orgId/roster · 줄마다 한 번)로 사람을 만든다.
// 옛 한꺼번에 올리기 길(/roster/import)에 기대지 않는다(T-1858 · 그 길은 다음 판에 걷힌다).
// call: (method, path, body, opts) => { status, json } — school-env 의 call · tools/migrate makeClient 의 call 둘 다 맞는다.
// P: 기관 경로(`/api/orgs/<id>`). rows: [{ name, loginId?, role?, duty?, birthDate? }].
// 줄은 차례로 하나씩 보낸다(화면처럼). 돌려주는 꼴: { made, failed, results: [{ ok, id, loginId, temp, warnings, error, status }] }.
export async function addPeople(call, P, rows, { expect } = {}) {
  const results = [];
  for (const row of rows) {
    const r = await call('POST', `${P}/roster`, row, { expect });
    if (r.status === 201) results.push({ ok: true, status: r.status, id: r.json.id, loginId: r.json.loginId, temp: r.json.temp, warnings: r.json.warnings });
    else results.push({ ok: false, status: r.status, error: r.json?.error });
  }
  const made = results.filter((x) => x.ok).length;
  return { made, failed: results.length - made, results };
}
