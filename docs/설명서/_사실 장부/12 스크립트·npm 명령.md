# 12 스크립트·npm 명령 — 사실 장부

> 앱 「우리학교 시간표」 0.3.21 의 `package.json`·`web/package.json` scripts, `scripts/`(load 포함), `tools/migrate/` 에서 뽑은 사실만. 하나도 돌려 보지 않았다(읽기만). 설명서 쓰기 에이전트는 여기 없는 명령·깃발을 지어내지 않는다.

## 표 줄 수와 센 방법

- 표 셋 · 데이터 줄: npm 명령 **8** · 스크립트 **16** · 이전 도구 **4** = 28줄
- 센 명령: `awk '/^## /{h=$0} /^\|/{n[h]++} /^\|[-| :]+\|$/{s[h]++} END{for(k in n) print n[k]-2*s[k], k}' "12 스크립트·npm 명령.md"`
- 대상 전수: `ls scripts/*.js scripts/load/*.js tools/migrate/*.js | wc -l` → 18(스크립트 14 + load 2 + 이전 도구 4 · 그 밖에 `scripts/load/README.md`·`tools/migrate/README.md`·`tools/migrate/test/fixtures/`)
- 안전줄 전수 grep: `grep -nE "NODE_ENV|localhost|127\.0\.0\.1|--force|--reset|process\.exit" scripts/*.js scripts/load/*.js tools/migrate/*.js` — **`NODE_ENV` 로 막는 스크립트는 0개.** 운영 주소를 거부하는 건 `seed-screen.js` 하나뿐.

## 1. npm 명령

| 이름 | 하는 일 | 쓰는 법 | 위험과 안전줄 | 근거 |
|---|---|---|---|---|
| `start` | 스키마·마이그레이션 적용 후 서버 시작 | `npm start` | 뜰 때마다 `schema.sql`+29개 마이그레이션을 전부 다시 돈다(멱등). 마이그레이션 실패면 서버가 안 뜬다(`&&`) | `package.json:11` · Docker `CMD` `Dockerfile:23` · Render `render.yaml:7` |
| `migrate` | 스키마·마이그레이션만 적용 | `npm run migrate` | DB 에 쓴다(표·칸 만들기). 1.5초 간격 최대 20번 재시도 | `package.json:12` · `server/migrate.js:34-52` |
| `seed:admin` | 첫 시스템 관리자 심기 → 아래 `seed-admin.js` | `ADMIN_LOGIN_ID=admin ADMIN_NAME=관리자 npm run seed:admin` | 아래 표 | `package.json:13` · `README.md:63,74` |
| `check` | 문법 검사만 | `npm run check` | `node --check server/index.js` · `server/app.js` 둘뿐 — 실행 안 함 | `package.json:14` |
| `test` | 시험 전부 | `npm test` | `node --test --test-concurrency=1 --test-timeout=300000 --test-force-exit test/*.test.js`(시험 파일 223개). `DATABASE_URL` 이 있으면 **그 DB 에** 기관·계정을 만들고 끝에 지운다(`sec…` 이름표) — 운영 주소를 거부하는 검사는 없다(`test/sec-helpers.js:55-67`). 백업 시험은 되넣을 DB 이름이 `_t1209r` 로 끝나는지 본다(`test/dbdump.test.js:23`) | `package.json:15` |
| `build:web` | 화면 빌드 | `npm run build:web` | `npm --prefix web ci --include=dev && npm --prefix web run build` — DB 무관 | `package.json:16` |
| `web` 의 `dev` | Vite 개발 서버(`/api` 는 `127.0.0.1:3000` 으로 대리) | `npm --prefix web run dev` | DB 무관 | `web/package.json:6` · `web/vite.config.js:11` |
| `web` 의 `build` | Vite 빌드 후 미리 압축 | `npm --prefix web run build` | `vite build && node ../scripts/precompress.js dist` | `web/package.json:6` |

## 2. `scripts/` (load 포함)

| 이름 | 하는 일(머리 주석) | 쓰는 법 | 위험과 안전줄(코드 그대로) | 근거 |
|---|---|---|---|---|
| `seed-admin.js` | 상위 기관 첫 시스템 관리자 계정을 심는다(설치 때 한 번) | `ADMIN_LOGIN_ID=... [ADMIN_PASSWORD=...] [ADMIN_NAME=...] node scripts/seed-admin.js` | `ADMIN_LOGIN_ID` 없으면 exit 1. 먼저 `migrate`. 상위 기관이 없으면 「상위 기관」을 만든다. 같은 ID 가 있으면 `ON CONFLICT DO NOTHING` →「이미 있는 ID 라 건드리지 않았다」. 임시 비밀번호는 화면에 한 번 찍힌다(준 값이면 「(준 값)」) | `scripts/seed-admin.js:1-3,9-13,19-35` |
| `seed-sample.js` | 예시 학교 「예시초등학교」(6학급)를 심는다 | `[SAMPLE_PASSWORD=...] node scripts/seed-sample.js [--reset]` | 이미 있으면 「있음」 찍고 exit 0. `--reset` 이면 그 기관 자료(15개 표 + 명단 + 기관)와 `sample-*` 계정·세션을 **지우고**(DELETE) 다시 심는다. `sample-*` ID 가 다른 기관에 소속이면 멈춤(exit 1). **주소 검사 없음** — 어느 DB 든 돈다 | `scripts/seed-sample.js:1-5,11,43-61` |
| `seed-screen.js` | 로컬 화면 판용 씨앗: 「한빛중학교」를 처음 꼴로 되돌리고(`hanbit-admin`) 빈 「솔바람초」(`solbaram-admin`), 비밀번호 둘 다 `Sample-4cha!` | `[DATABASE_URL=postgres://...@localhost/...] node scripts/seed-screen.js` | 🔴 `DATABASE_URL` 호스트가 `localhost`·`127.0.0.1` 이 아니면 아무것도 안 하고 exit 1(「운영 주소 거부」). 통과하면 두 기관 자료를 지우고 다시 심는다 | `scripts/seed-screen.js:1-6,12-20,68-72` |
| `dump-db.js` | DB 통째 백업(pg_dump 없을 때) — public 스키마 전 표를 gzip JSON 하나로. 비밀 열도 그대로 | `DATABASE_URL=... node scripts/dump-db.js [--out 파일]`(기본 `dbdump-<시각>.json.gz`) | 읽기만. 결과 파일에 비밀번호 해시 등이 그대로 든다(끝에 경고). DB 주소는 출력·오류에서 가린다. `_FILE` 은 안 본다 | `scripts/dump-db.js:1-4,13,82-95` |
| `restore-db.js` | `dump-db.js` 파일을 빈 DB 에 되넣기 | `DATABASE_URL=... node scripts/restore-db.js <파일> [--force]` | 대상 DB 의 어느 표에든 줄이 있으면 멈춤(「빈 DB 에 하거나 --force」). `--force` 는 그 검사만 건너뛴다(지우지 않음). 스키마는 덤프에 적힌 마이그레이션까지만 깔고, 줄 넣기는 한 거래(실패면 ROLLBACK). 덤프 형식 `wee-timetable-dbdump` v1 만 받는다 | `scripts/restore-db.js:1-4,45,50-56,73,104,118-130` |
| `measure-hash.js` | 해시 강도 재측정: 명단 1000줄 올리기 + 로그인 동시 20명 p95 | `DATABASE_URL=... [OLD_HASH=1] node scripts/measure-hash.js` | 기관 하나·계정 21개를 `mh<시각>` 이름표로 만들고 `finally` 에서 지운다 | `scripts/measure-hash.js:1,9-20,47-50` |
| `measure-wide-loads.js` | 시수표 가로표가 못 담는 줄(같은 열쇠 두 줄·반 빈 줄·열쇠 빈 줄)을 기관마다 잰다 | `DATABASE_URL=... node scripts/measure-wide-loads.js [--seed]` | 기본은 읽기만. `--seed` 는 **`seed-sample.js --reset` 을 부르고**(예시 학교 지우고 다시) `wide-measure-*` 기관을 지우고 다시 심는다 — 주석은 「빈 시험 DB 에」지만 주소 검사는 없다 | `scripts/measure-wide-loads.js:1-7,12,16-26` |
| `measure-gather.js` | 낱개 모으기 켜기 전·후 재기 + 「다 끈 결과가 앞 판과 같다」 대조 | `node scripts/measure-gather.js [--old <옛 web/src/gen 폴더>]` | DB 무관(생성 코드만) | `scripts/measure-gather.js:1-4,8-9` |
| `bench-gen.js` | 자동 생성 시간 재기(가짜 51반 · 전담 11) | `node scripts/bench-gen.js [후보 수=8] [후보당 ms=3000]` | DB 무관. 24초 넘으면 exit 1 | `scripts/bench-gen.js:1-2,7-8,18` |
| `bench-roster.js` | 명단 올리기 200·1000줄 시간 실측(기본 `npm test` 와 무관) | `DATABASE_URL=... SESSION_SECRET=... node scripts/bench-roster.js` | 시험 `setup` 으로 기관·계정을 만들고 끝에 정리 함수를 돌린다 | `scripts/bench-roster.js:1-3,16-18` |
| `precompress.js` | 빌드 뒤 dist 의 js·css·html·svg 를 `.gz`·`.br` 로 미리 압축 | `node scripts/precompress.js [dist 폴더]`(기본 `dist`) | DB 무관. 파일을 더 쓴다 | `scripts/precompress.js:1-2,7` |
| `text-scan.js` | 문구 훑기 — 코드 속 한국어 리터럴 세기(지키는 검사와 검수표가 같이 씀) | `node scripts/text-scan.js` · `--rebase` · `--rebase --allow-up` · `--dump` | 기준 파일 `test/text-guard.baseline.json` 을 고쳐 쓰는 건 `--rebase` 때만, 올라간 칸이 있으면 `--allow-up` 없이 멈춤(exit 1). 늘어난 파일이 있으면 exit 1 | `scripts/text-scan.js:2-8,14,252-258` |
| `text-sheet.js` | 문구 검수표: 정본 `shared/text/` → 엑셀, 고친 엑셀 → 정본 | `node scripts/text-sheet.js --out "<경로>.xlsx"` · `--apply "<경로>.xlsx" [--dry]` | `--apply` 는 정본 파일을 고쳐 쓴다(`--dry` 면 미리보기만). 되넣기 검사 셋: `{변수}` 한 벌 · `[[낱말]]` 사전에 있음 · 표의 「지금 문구」가 정본과 같음 | `scripts/text-sheet.js:2-8,259,266-286` |
| `load/node-basic.js` | k6 없이 로그인 → 시간표 → 보결 목록 부하 | `DATABASE_URL=... SESSION_SECRET=... [VUS=20 SECS=30] node scripts/load/node-basic.js` | 자기 포트로 앱을 새로 띄워 개발 앱(3000)을 안 건드린다. 시험 기관을 만들고 끝에 지운다 | `scripts/load/node-basic.js:1-7,35-37` · `scripts/load/README.md` |
| `load/k6-basic.js` | k6 대본(같은 흐름). 「k6 는 이 PC 에 없다(실행 안 해 봤음)」 | `k6 run -e BASE=... -e ORG=... -e LOGIN=... -e PASS=... -e VUS=20 -e DUR=30s scripts/load/k6-basic.js` | 이미 떠 있는 앱에 쏜다 — 운영 로그인 한도에 걸리면 429(README 「한도를 올린 시험 앱에 쏜다」) | `scripts/load/k6-basic.js:1-18` |
| `scripts/load/README.md` | 부하 시험 두 길 안내 | — | — | `scripts/load/README.md` |

## 3. `tools/migrate/` — 옛 자료 이전 도구

| 이름 | 하는 일(머리 주석) | 쓰는 법 | 위험과 안전줄 | 근거 |
|---|---|---|---|---|
| `index.js` | 명령줄 입구 | `node tools/migrate/index.js preview <파일> --url <앱 주소> --org <기관 번호> [--create-missing] [--login-prefix <앞말>]` · 같은 꼴 `apply … --out <결과.json>` | 앱 HTTP 길로만 넣는다(DB 직접 안 만짐 · 기관관리자 계정 필요). `preview` 는 아무것도 안 넣는다. `apply` 는 `--out` 없으면 거부. `--org` 숫자 아니면 거부. 모르는 인자 거부(exit 2). 아이디·비밀번호는 `MIGRATE_LOGIN`·`MIGRATE_PASSWORD` 또는 물어봄(비밀번호 화면에 안 보임). 새 계정 임시 비밀번호는 결과 파일(권한 600)에만 | `tools/migrate/index.js:2-6,19-35,58-84` · `tools/migrate/README.md:1-20` |
| `migrate.js` | 맞추기(원본 ↔ 앱 지금 자료) · 미리보기 표 · 넣기 | (`index.js` 가 부름) | 지금 자료 읽기는 `GET /backup` 만(다른 GET 은 지금 학기·기본 교과를 만들어 버려서 안 씀) | `tools/migrate/migrate.js:1-3` |
| `client.js` | 앱 HTTP 클라이언트 — 쿠키·CSRF 를 들고 다니고 429 면 기다렸다 다시 | (부품) | 비밀번호는 `login()` 인자로만 | `tools/migrate/client.js:1-2` |
| `sources.js` | 읽는 파일 두 가지(옛 앱 `*.shiftgrid.json` Doc v1~v3 · 새 앱 백업 `wee-timetable-backup`)를 한 꼴로 | (부품) | 순수 함수 — 앱에 아무것도 안 보낸다 | `tools/migrate/sources.js:1-12` |

## 쓰기 에이전트 주의

1. **운영 DB 를 거부하는 장치는 `seed-screen.js` 하나뿐**이다(호스트 `localhost`·`127.0.0.1` 만 · `::1` 은 안 받음). `seed-sample.js --reset`·`measure-wide-loads.js --seed`·`npm test`·`bench-roster.js`·`measure-hash.js`·`load/node-basic.js` 는 준 `DATABASE_URL` 에 그대로 쓴다(뒤 넷은 만든 것만 지운다는 이름표 정리). **닫힘 — c06545d · T-1606**: `npm test` 앞에 `scripts/test-guard.js` 가 운영처럼 보이는 DB 를 거부하고(나머지 스크립트는 그대로), 책은 5권 26.4·29.1 과 4권 22.4 에 한 단락씩 적었다.
2. `NODE_ENV` 검사·「정말 할까요」 확인 깃발은 어느 스크립트에도 없다. 확인 성격의 깃발은 `restore-db.js --force`(빈 DB 검사 건너뛰기)·`seed-sample.js --reset`·`text-scan.js --allow-up`·`text-sheet.js --dry`·이전 도구의 `preview`/`apply` 나눔이 전부다.
3. `README.md` 의 설치 줄은 `npm run seed:admin` 만 npm 명령이고, 나머지 스크립트는 npm 이름이 없다 — `node scripts/…` 로 부른다.
4. `scripts/load/README.md` 는 「로그인 한도는 풀어 두므로」라 하지만 `setup` 의 앱은 `loginLimit: 1000`(`test/sec-helpers.js:121`) — 푼 게 아니라 크게 올린 것. **닫힘 — T-1602**: README 를 「로그인 한도 1000회로 올린 시험 앱(실서버는 실패 15분 30회, `server/routes/auth.js:64`)」으로 고쳤다.
