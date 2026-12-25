// 교시 설정 저장(T-1670) — 저장 직전에 서버의 최신 값을 받아 그 위에 바꾼 칸만 얹고, 저장을 한 줄로 세운다.
// 화면이 쥔 낡은 값(또는 못 받은 빈 값)으로 다른 학년·점심·시각을 덮어 날리지 않게 한다.
export function makePeriodsSaver(api, path) {
  let tail = Promise.resolve();
  return (build) => {
    const job = tail.then(async () => {
      const latest = (await api('GET', path)) || {};
      return api('PUT', path, build(latest));
    });
    tail = job.catch(() => {});
    return job;
  };
}
// 빈 칸(undefined)은 JSON 에서 키째 빠져 서버가 옛 값을 남긴다 — null 로 바꿔 보내면 서버가 그 키를 지운다(T-1811).
export const nullifyUndefined = (patch) => Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v === undefined ? null : v]));
export const gradePatch = (g, patch) => (latest) => ({
  ...(latest.times ? { times: latest.times } : {}),
  grades: { ...(latest.grades || {}), [g]: { periods: 5, ...(latest.grades || {})[g], ...nullifyUndefined(patch) } },
});
export const timesPatch = (times) => (latest) => ({ grades: latest.grades || {}, times });
