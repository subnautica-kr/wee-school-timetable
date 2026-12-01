-- 학교 구분(org.kind)을 글자 자유로 — '초'·'중' 두 값(과 '상위 기관')으로 DB 가 못 박지 않는다(고·특수·통합 등).
-- 기관 만들기 입력의 꼴은 앱(admin.js)이 거른다. 더하기·풀기만: 제약 하나를 풀 뿐 값은 건드리지 않는다.
ALTER TABLE org DROP CONSTRAINT IF EXISTS org_kind_check;
