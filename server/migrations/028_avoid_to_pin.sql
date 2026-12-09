-- 028(T-1461) 옛 회피 칸(org.soft_weights.avoid = {선생님 번호: [{weekday, period}]}) → 선생님 「피하기」 핀으로 옮긴다.
-- 회피 칸은 학기가 없어 모든 생성에 걸렸다 → 그 기관의 끝나지 않은 학기 전부(status '진행' · 지운 학기 뺌)에 넣는다.
-- 몇 번 돌려도 같은 결과(서버가 뜰 때마다 다시 돈다 · 설계 5절 4번):
--   ① 넣기만 한다 — 같은 학기·선생님·칸에 피하기가 이미 있으면 건너뛴다(pin_uq 와 같은 열쇠)
--   ② 옮긴 기관은 회피 칸 키를 지운다 = 「옮겼다」 표식 → 둘째 부팅엔 0행 · 선생님이 지운 피하기가 되살아나지 않는다
--   ③ 끝나지 않은 학기가 하나도 없는 기관은 회피 칸을 그대로 둔다(생성 재료가 옛 칸 ∪ 피하기라 결과가 같다)
-- 형 변환 전에 거른다(이 파일은 거래 하나라 틀린 값 하나가 변환에서 터지면 서버가 안 뜬다) — 그 칸만 버린다:
--   열쇠는 숫자 글자(18자리까지) · 칸은 객체 · 요일·교시는 JSON 숫자이고 정수 · 요일 1~7 · 교시 1~12(읽는 쪽 resolveAvoid 와 같게)
--   선생님은 그 기관의 지우지 않은 명단 줄만(다른 기관 번호 · 지운 사람 버림)
-- 값은 shared/codes.js 와 같게: TERM_STATUS.ACTIVE '진행' · PIN_TARGET.TEACHER '교사' · PIN_KIND.AVOID '피하기'.
INSERT INTO pin (org_id, term_id, target_kind, target_id, weekday, period, kind)
SELECT DISTINCT c.org_id, t.id, '교사', c.tid, c.wd::int, c.pd::int, '피하기'
  FROM (
    SELECT o.id AS org_id,
           CASE WHEN e.key ~ '^[0-9]{1,18}$' THEN e.key::bigint END AS tid,
           CASE WHEN jsonb_typeof(a.value) = 'object' AND jsonb_typeof(a.value -> 'weekday') = 'number' THEN (a.value ->> 'weekday')::numeric END AS wd,
           CASE WHEN jsonb_typeof(a.value) = 'object' AND jsonb_typeof(a.value -> 'period') = 'number' THEN (a.value ->> 'period')::numeric END AS pd
      FROM org o
     CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(o.soft_weights -> 'avoid') = 'object' THEN o.soft_weights -> 'avoid' ELSE '{}'::jsonb END) e
     CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(e.value) = 'array' THEN e.value ELSE '[]'::jsonb END) a
  ) c
  JOIN membership m ON m.id = c.tid AND m.org_id = c.org_id AND m.deleted_at IS NULL
  JOIN term t ON t.org_id = c.org_id AND t.status = '진행' AND t.deleted_at IS NULL
 WHERE c.tid IS NOT NULL AND c.wd IS NOT NULL AND c.pd IS NOT NULL
   AND c.wd = trunc(c.wd) AND c.wd BETWEEN 1 AND 7
   AND c.pd = trunc(c.pd) AND c.pd BETWEEN 1 AND 12
   AND NOT EXISTS (SELECT 1 FROM pin x WHERE x.term_id = t.id AND x.target_kind = '교사' AND x.target_id = c.tid
                     AND x.weekday = c.wd AND x.period = c.pd AND x.kind = '피하기' AND x.deleted_at IS NULL);

-- 옮긴 기관(끝나지 않은 학기가 있는 기관)의 회피 칸을 비운다 — 버린 칸(틀린 값·지운 사람)도 같이 사라진다
UPDATE org o SET soft_weights = o.soft_weights - 'avoid'
 WHERE o.soft_weights ? 'avoid'
   AND EXISTS (SELECT 1 FROM term t WHERE t.org_id = o.id AND t.status = '진행' AND t.deleted_at IS NULL);
