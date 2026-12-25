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
export const gradePatch = (g, patch) => (latest) => ({
  ...(latest.times ? { times: latest.times } : {}),
  grades: { ...(latest.grades || {}), [g]: { periods: 5, ...(latest.grades || {})[g], ...patch } },
});
export const timesPatch = (times) => (latest) => ({ grades: latest.grades || {}, times });
