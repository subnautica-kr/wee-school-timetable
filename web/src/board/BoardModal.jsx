import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Badge, Button, Checkbox, Collapse, FileButton, Group, Modal, Radio, Select, Stack, Tabs, Text, TextInput, Textarea, UnstyledButton } from '@mantine/core';
import { api } from '../api.js';
import { useConfirm } from '../Confirm.jsx';
import { t } from '../T.jsx';
import { boardWriteBlock } from './canWrite.js';
import { makeSeq } from './staleSeq.js';
import { LABELS, makeValueName } from '../../../shared/text/index.js';

const valueName = makeValueName(LABELS);
// 도움·요청 창(T-1324a②) — 글 목록 · 글쓰기 · 사용 설명·자주 묻는 질문·공지. 서버: /api/board (T-1324a①)
const KINDS = ['bug', 'usability', 'feature', 'question'];
const VIS = ['org_admins', 'sysadmin', 'org_and_sysadmin', 'public'];
const STAGES = ['received', 'reviewing', 'working', 'done', 'hold'];
const GROUPS = [['active', ['reviewing', 'working']], ['waiting', ['received', 'hold']], ['done', ['done']]];
const kindName = (v) => valueName('board_post.kind', v);
const visName = (v) => valueName('board_post.visibility', v);
const stageName = (v) => valueName('board_post.stage', v);
const when = (s) => new Date(s).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
// 서버 거절은 {error} 가 이미 사람이 읽을 문장이다
const countText = (key, n) => t(key, { 개수: n }); // 문구-예외: 문구 변수 이름
// 첨부 — 고르는 순간 거른다(서버도 같은 기준으로 다시 거른다)
const ATTACH_EXT = ['png', 'jpg', 'jpeg', 'xlsx', 'hwpx', 'pdf', 'txt'];
const ATTACH_MAX = 10 * 1024 * 1024;
const ATTACH_COUNT = 5;
const SHRINK_OVER = 1.5 * 1024 * 1024; // 이보다 큰 그림은 줄여서 올린다
const mbText = (n) => `${(n / 1048576).toFixed(1)}MB`;
const extOf = (name) => (name.split('.').pop() || '').toLowerCase();

// 큰 그림은 가로세로 1600 안으로 줄여 jpg 로 다시 만든다(줄인 쪽이 더 작을 때만)
async function shrinkImage(file) {
  const ext = extOf(file.name);
  if (!['png', 'jpg', 'jpeg'].includes(ext) || file.size <= SHRINK_OVER) return file;
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' });
  } catch { return file; }
}

const linkedText = (n) => t('board.errlog.post_linked', { 번호: n }); // 문구-예외: 문구 변수 이름
const msg = (e) => e?.message || t('board.err.bad_input');

function List({ onOpen }) {
  const [items, setItems] = useState(null);
  const [mine, setMine] = useState(false);
  const [kind, setKind] = useState('');
  const [err, setErr] = useState('');
  const [next, setNext] = useState(null); // 서버가 준 다음 쪽 자리(없으면 끝)
  const seq = useRef(makeSeq());
  const [more, setMore] = useState(false); // 더 보기 도는 중 — 단추 잠금
  const fetchPage = (offset) => {
    const mine_ = seq.current.next();
    const q = new URLSearchParams();
    if (mine) q.set('mine', '1');
    if (kind) q.set('kind', kind);
    if (offset) q.set('offset', String(offset));
    return api('GET', `/board/posts?${q}`).then((r) => { if (!seq.current.isLatest(mine_)) return; setItems((old) => (offset ? [...(old || []), ...r.items] : r.items)); setNext(r.next ?? null); setErr(''); }).catch(() => { if (seq.current.isLatest(mine_)) setErr(t('board.list.load_failed')); });
  };
  const loadMore = () => { if (more) return; setMore(true); fetchPage(next).finally(() => setMore(false)); };
  useEffect(() => { setItems(null); setNext(null); fetchPage(0); }, [mine, kind]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Stack gap="sm" data-testid="board-list">
      <Group>
        <Select aria-label={t('board.list.kind_all')} placeholder={t('board.list.kind_all')} clearable value={kind || null} onChange={(v) => setKind(v || '')} data={KINDS.map((k) => ({ value: k, label: kindName(k) }))} w={180} />
        <Checkbox label={t('board.list.mine')} checked={mine} onChange={(e) => setMine(e.currentTarget.checked)} />
      </Group>
      {err && <Alert color="red">{err}</Alert>}
      {!items && !err && <Text size="sm" c="dimmed">{t('board.list.loading')}</Text>}
      {items && items.length === 0 && <Text size="sm" c="dimmed">{t('board.list.empty')}</Text>}
      {items && GROUPS.map(([g, stages]) => {
        const rows = items.filter((x) => stages.includes(x.stage)); // 서버가 이미 세로 순서로 줌 — 묶음 머리글만 단다
        if (!rows.length) return null;
        return (
          <Stack key={g} gap={4} data-group={g}>
            <Text size="sm" fw={700}>{t(`board.stage_group.${g}`)}</Text>
            {rows.map((x) => (
              <UnstyledButton key={x.id} onClick={() => onOpen(x.id)} data-testid="board-row" style={{ border: '1px solid var(--mantine-color-gray-3)', borderRadius: 6, padding: '6px 10px' }}>
                <Group gap="xs" wrap="nowrap">
                  <Badge variant="light">{stageName(x.stage)}</Badge>
                  <Badge variant="outline" color="gray">{kindName(x.kind)}</Badge>
                  <Text size="sm" fw={600} style={{ flex: 1 }} lineClamp={1}>{x.title}</Text>
                  {x.mine && <Badge color="teal" variant="light">{t('board.list.mine_badge')}</Badge>}
                </Group>
                <Text size="xs" c="dimmed">{x.school} · {when(x.updatedAt)} · {countText('board.list.comments', x.commentCount)}{x.groupCount > 0 ? ` · ${countText('board.list.grouped', x.groupCount)}` : ''}</Text>
              </UnstyledButton>
            ))}
          </Stack>
        );
      })}
      {next != null && <Button variant="default" loading={more} onClick={loadMore} w="fit-content" data-testid="board-more">{t('board.list.more')}</Button>}
    </Stack>
  );
}

// 초안(종류·범위·제목·본문)은 탭을 오가도 남게 BoardModal 이 쥔다 — 붙임 파일은 남기지 않는다
const newDraft = (prefill) => ({ kind: prefill?.errorReportId ? 'bug' : '', vis: null /* 기본값 없음 — 꼭 고르게 */, title: prefill?.title || '', body: '' });

function Write({ onDone, prefill, draft, setDraft }) {
  const { kind, vis, title, body } = draft;
  const setKind = (v) => setDraft((d) => ({ ...d, kind: v }));
  const setVis = (v) => setDraft((d) => ({ ...d, vis: v }));
  const setTitle = (v) => setDraft((d) => ({ ...d, title: v }));
  const setBody = (v) => setDraft((d) => ({ ...d, body: v }));
  const [sendCtx, setSendCtx] = useState(true);
  const [ctxOpen, setCtxOpen] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [files, setFiles] = useState([]);
  const [doneId, setDoneId] = useState(null);
  const attachReset = useRef(null);
  const pick = async (picked) => {
    attachReset.current?.(); // 같은 파일을 지웠다 다시 골라도 change 가 돌도록 input 값을 비운다
    const next = [...files];
    for (const f0 of picked) {
      if (next.length >= ATTACH_COUNT) { setErr(t('board.err.attach_too_many', { 개수: ATTACH_COUNT })); break; } // 문구-예외: 문구 변수 이름
      if (!ATTACH_EXT.includes(extOf(f0.name))) { setErr(t('board.err.attach_bad_type')); continue; }
      const f = await shrinkImage(f0);
      if (f.size > ATTACH_MAX) { setErr(t('board.err.attach_too_big', { 크기: mbText(f.size) })); continue; } // 문구-예외: 문구 변수 이름
      setErr('');
      next.push(f);
    }
    setFiles(next);
  };
  useEffect(() => {
    if (title.trim().length < 2) { setSimilar([]); return undefined; }
    const id = setTimeout(() => api('GET', `/board/similar?title=${encodeURIComponent(title.trim())}`).then((r) => setSimilar(r.items || [])).catch(() => setSimilar([])), 400);
    return () => clearTimeout(id);
  }, [title]);
  const context = sendCtx ? { screen: window.location.pathname, hash: window.location.hash, browser: navigator.userAgent, version: typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '' } : {};
  const submit = async () => {
    if (!kind) return setErr(t('board.err.bad_input'));
    if (!vis) return setErr(t('board.write.visibility_missing'));
    if (!title.trim()) return setErr(t('board.write.need_title'));
    if (!body.trim()) return setErr(t('board.write.need_body'));
    setBusy(true);
    try {
      const r = await api('POST', '/board/posts', { kind, visibility: vis, title: title.trim(), body: body.trim(), context, ...(prefill?.errorReportId ? { errorReportId: prefill.errorReportId } : {}) });
      const failed = [];
      for (const f of files) {
        try { await api('POST', `/board/posts/${r.id}/attachments?name=${encodeURIComponent(f.name)}`, f); } catch (e) { failed.push(t('board.write.attach_failed', { 이름: f.name, 사유: msg(e) })); } // 문구-예외: 문구 변수 이름
      }
      if (failed.length) { setDoneId(r.id); setErr(failed.join(' ')); } else onDone(r.id);
    } catch (e) { setErr(msg(e)); } finally { setBusy(false); }
    return undefined;
  };
  return (
    <Stack gap="sm" data-testid="board-write">
      <Radio.Group label={t('board.write.kind')} value={kind} onChange={setKind}>
        <Group mt={4}>{KINDS.map((k) => <Radio key={k} value={k} label={kindName(k)} />)}</Group>
      </Radio.Group>
      <Radio.Group label={t('board.write.visibility')} description={t('board.write.visibility_hint')} value={vis} onChange={setVis} data-testid="board-vis">
        <Stack gap={4} mt={4}>
          {VIS.map((v) => <Radio key={v} value={v} label={v === 'sysadmin' ? t('board.write.visibility_sysadmin') : v === 'public' ? t('board.write.visibility_public') : visName(v)} />)}
        </Stack>
        <Text size="xs" c="dimmed" mt={4}>{t('board.write.visibility_org_admins')}</Text>
      </Radio.Group>
      <TextInput label={t('board.write.title')} value={title} onChange={(e) => setTitle(e.currentTarget.value)} maxLength={200} />
      {similar.length > 0 && (
        <Alert color="yellow" title={t('board.write.similar_head')}>
          {similar.slice(0, 5).map((s) => <Text key={s.id} size="sm">· {s.title} ({stageName(s.stage)})</Text>)}
        </Alert>
      )}
      <Textarea label={t('board.write.body')} value={body} onChange={(e) => setBody(e.currentTarget.value)} autosize minRows={4} />
      <Stack gap={2}>
        <Group gap="xs">
          <Checkbox label={t('board.write.context_check')} checked={sendCtx} onChange={(e) => setSendCtx(e.currentTarget.checked)} />
          <Button variant="subtle" size="compact-xs" onClick={() => setCtxOpen(!ctxOpen)}>{t('board.write.context_head')} {ctxOpen ? '▲' : '▼'}</Button>
        </Group>
        <Collapse in={ctxOpen}><Text size="xs" c="dimmed">{t('board.write.context_text')}</Text></Collapse>
      </Stack>
      {prefill?.errorReportId && <Text size="xs" c="dimmed">{linkedText(prefill.errorReportId)}</Text>}
      <Stack gap={4}>
        <Group gap="xs">
          <FileButton resetRef={attachReset} onChange={pick} multiple accept=".png,.jpg,.jpeg,.xlsx,.hwpx,.pdf,.txt">{(p) => <Button variant="default" size="compact-sm" disabled={!!doneId} {...p} data-testid="board-attach-btn">{t('board.write.attach_add')}</Button>}</FileButton>
          <Text size="xs" c="dimmed">{t('board.write.attach_hint')}</Text>
        </Group>
        {files.map((f, i) => (
          <Group key={`${f.name}-${i}`} gap="xs" data-testid="board-attach-item">
            <Text size="sm">{f.name} ({mbText(f.size)})</Text>
            {!doneId && <Button variant="subtle" size="compact-xs" onClick={() => setFiles(files.filter((_, j) => j !== i))}>{t('board.write.attach_remove')}</Button>}
          </Group>
        ))}
      </Stack>
      {err && <Alert color="red" style={{ whiteSpace: 'pre-wrap' }}>{err}</Alert>}
      <Group>{doneId ? <Button onClick={() => onDone(doneId)}>{t('board.list.open')}</Button> : <Button onClick={submit} loading={busy}>{t('board.write.submit')}</Button>}</Group>
    </Stack>
  );
}

function Detail({ id, onBack, onOpen }) {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  const [reply, setReply] = useState('');
  const [tags, setTags] = useState('');
  const [heads, setHeads] = useState(null);
  const [pick, setPick] = useState(null);
  const [edit, setEdit] = useState(null); // 고치는 중: { title, body } (글) 또는 { cid, body } (답글)
  const [busy, setBusy] = useState(false);
  const [ask, box] = useConfirm();
  const load = useCallback(() => api('GET', `/board/posts/${id}`).then((r) => { setD(r); setTags((r.post.tags || []).join(', ')); }).catch((e) => setErr(msg(e))), [id]);
  useEffect(() => { load(); }, [load]);
  // 고치기·내리기 — 두 번 누르기를 막고, 끝나면 다시 읽는다. 글을 내렸으면 목록으로
  const run = async (method, path, body, { back = false, keep = false } = {}) => {
    if (busy) return false;
    setBusy(true); setErr('');
    try { await api(method, path, body); if (back) { onBack(); return true; } if (!keep) setEdit(null); await load(); return true; } catch (e) { setErr(msg(e)); return false; } finally { setBusy(false); }
  };
  // 단계·종류·꼬리표·묶기 — run 길로 잠그고, 실패하면 오류를 띄운 채 서버 값으로 다시 읽는다(꼬리표 칸도 서버 값으로)
  const act = async (method, path, body) => { const ok = await run(method, `/board/posts/${id}${path}`, body, { keep: true }); if (!ok) await load(); return ok; };
  const takeDownPost = async () => { if (await ask(t('board.detail.take_down_ask'), { yes: t('board.detail.take_down') })) run('DELETE', `/board/posts/${id}`, undefined, { back: true }); };
  const takeDownReply = async (cid) => { if (await ask(t('board.detail.reply_take_down_ask'), { yes: t('board.detail.take_down') })) run('DELETE', `/board/comments/${cid}`); };
  const takeDownAttach = async (a) => { if (await ask(t('board.detail.attach_take_down_ask', { 이름: a.fileName }), { yes: t('board.detail.take_down') })) run('DELETE', `/board/attachments/${a.id}`); }; // 문구-예외: 문구 변수 이름
  const canManage = d?.post.canManage;
  useEffect(() => {
    if (!canManage) return;
    api('GET', '/board/posts?limit=200').then((r) => setHeads(r.items || [])).catch(() => setHeads([]));
  }, [canManage, id]);
  if (!d) return <Stack><Button variant="subtle" onClick={onBack} w="fit-content">{t('board.detail.back')}</Button>{err ? <Alert color="red">{err}</Alert> : <Text size="sm" c="dimmed">{t('board.detail.loading')}</Text>}</Stack>;
  const { post, comments, attachments = [], grouped = [] } = d;
  const headChoices = (heads || []).filter((x) => x.groupId == null && x.id !== post.id).map((x) => ({ value: String(x.id), label: `#${x.id} ${x.title}` }));
  return (
    <Stack gap="sm" data-testid="board-detail">
      <Button variant="subtle" onClick={onBack} w="fit-content">{t('board.detail.back')}</Button>
      <Group gap="xs"><Badge variant="light">{stageName(post.stage)}</Badge><Badge variant="outline" color="gray">{kindName(post.kind)}</Badge><Badge variant="outline" color="gray">{visName(post.visibility)}</Badge></Group>
      {edit && edit.cid == null ? (
        <Stack gap="xs" data-testid="board-edit">
          <TextInput label={t('board.write.title')} value={edit.title} onChange={(e) => { const v = e.currentTarget.value; setEdit((x) => ({ ...x, title: v })); }} maxLength={200} />
          <Textarea label={t('board.write.body')} value={edit.body} onChange={(e) => { const v = e.currentTarget.value; setEdit((x) => ({ ...x, body: v })); }} autosize minRows={3} />
          {post.narrowTo?.length > 0 && (
            <Select label={t('board.detail.edit_visibility')} description={t('board.detail.edit_visibility_hint')} value={edit.vis} onChange={(v) => v && setEdit((x) => ({ ...x, vis: v }))} allowDeselect={false} w={260} data-testid="board-edit-vis"
              data={[post.visibility, ...post.narrowTo].map((v) => ({ value: v, label: visName(v) }))} />
          )}
          <Group>
            <Button loading={busy} disabled={!edit.title.trim()} onClick={() => run('PATCH', `/board/posts/${id}`, { title: edit.title.trim(), body: edit.body, ...(edit.vis !== post.visibility ? { visibility: edit.vis } : {}) })}>{t('board.detail.edit_save')}</Button>
            <Button variant="default" disabled={busy} onClick={() => setEdit(null)}>{t('board.detail.edit_cancel')}</Button>
          </Group>
        </Stack>
      ) : (
        <>
          <Text fw={700}>{post.title}</Text>
          <Text size="xs" c="dimmed">{t('board.detail.school')} {post.school}{post.mine ? ` · ${t('board.detail.mine')}` : ''} · {when(post.createdAt)}{post.editedAt ? ` · ${t('board.detail.edited')}` : ''}</Text>
          <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{post.body}</Text>
          {(post.canEdit || post.canTakeDown) && (
            <Group gap="xs" data-testid="board-post-actions">
              {post.canEdit && <Button size="xs" variant="default" disabled={busy} onClick={() => setEdit({ title: post.title, body: post.body, vis: post.visibility })}>{t('board.detail.edit')}</Button>}
              {post.canTakeDown && <Button size="xs" variant="default" color="red" disabled={busy} onClick={takeDownPost} data-testid="board-take-down">{t('board.detail.take_down')}</Button>}
            </Group>
          )}
        </>
      )}
      {attachments.length > 0 && (
        <Stack gap={2} data-testid="board-attachments">
          <Text size="sm" fw={700}>{t('board.detail.attachments')}</Text>
          {attachments.map((a) => (a.purged
            ? <Text key={a.id} size="sm" c="dimmed">{a.fileName} · {t('board.detail.attach_purged')}</Text>
            : <Group key={a.id} gap="xs"><Text size="sm"><a href={`/api/board/attachments/${a.id}`} download>{a.fileName}</a> ({mbText(a.size)})</Text>{post.canTakeDown && <Button size="compact-xs" variant="subtle" color="red" disabled={busy} onClick={() => takeDownAttach(a)}>{t('board.detail.take_down')}</Button>}</Group>))}
        </Stack>
      )}
      {post.groupCount > 0 && <Text size="xs" c="dimmed">{countText('board.detail.group_in', post.groupCount)}</Text>}
      {grouped.length > 0 && (
        <Stack gap={2} data-testid="board-grouped">
          {grouped.map((k) => (
            <UnstyledButton key={k.id} onClick={() => onOpen && onOpen(k.id)}><Text size="sm" c="blue">{t('board.detail.group_open', { 제목: k.title })}</Text></UnstyledButton>
          ))}
        </Stack>
      )}
      {post.canStage && <Select label={t('board.detail.stage')} value={post.stage} disabled={busy} onChange={(v) => v && act('PATCH', '/stage', { stage: v })} allowDeselect={false} data={STAGES.map((s) => ({ value: s, label: stageName(s) }))} w={200} />}
      {post.canManage && (
        <Stack gap="xs">
          <Select label={t('board.detail.kind')} value={post.kind} disabled={busy} onChange={(v) => v && act('PATCH', '/kind', { kind: v })} allowDeselect={false} data={KINDS.map((k) => ({ value: k, label: kindName(k) }))} w={200} />
          <Group align="end"><TextInput label={t('board.detail.tags')} value={tags} onChange={(e) => setTags(e.currentTarget.value)} w={260} /><Button variant="default" loading={busy} onClick={() => act('PUT', '/tags', { tags: tags.split(',').map((x) => x.trim()).filter(Boolean) })}>{t('board.detail.tags_save')}</Button></Group>
          {post.groupId != null && <Group data-testid="board-group-undo"><Text size="sm" c="dimmed">{t('board.detail.group_is_child')}</Text><Button variant="default" loading={busy} onClick={() => act('PUT', '/group', { groupId: null })}>{t('board.detail.group_undo')}</Button></Group>}
          {post.groupId == null && post.groupCount === 0 && (
            <Group align="end" data-testid="board-group-pick">
              <Select label={t('board.detail.group_pick')} placeholder={t('board.detail.group_pick_ph')} nothingFoundMessage={t('board.detail.group_pick_none')} searchable value={pick} onChange={setPick} data={headChoices} w={320} />
              <Button variant="default" loading={busy} disabled={!pick} onClick={() => { const g = Number(pick); setPick(null); act('PUT', '/group', { groupId: g }); }}>{t('board.detail.group_do')}</Button>
            </Group>
          )}
          {post.visibility === 'org_admins' && <Group><Button variant="default" loading={busy} onClick={async () => { if (await ask(t('board.detail.raise_ask', { 제목: post.title }) /* 문구-예외: 문구 변수 이름 */, { yes: t('board.detail.raise') })) act('POST', '/raise'); }}>{t('board.detail.raise')}</Button></Group>}
        </Stack>
      )}
      <Text size="sm" fw={700}>{t('board.detail.comments')}</Text>
      {comments.length === 0 && <Text size="sm" c="dimmed">{t('board.detail.no_comments')}</Text>}
      {comments.map((c) => (
        <Stack key={c.id} gap={0} data-testid="board-comment">
          <Group gap="xs">
            <Text size="xs" c="dimmed">{c.bySysadmin ? t('board.detail.by_sysadmin') : c.byAdmin ? t('board.detail.by_admin') : c.mine ? t('board.detail.mine') : ''} {when(c.createdAt)}{c.editedAt ? ` · ${t('board.detail.edited')}` : ''}</Text>
            {c.canEdit && edit?.cid !== c.id && <Button size="compact-xs" variant="subtle" disabled={busy} onClick={() => setEdit({ cid: c.id, body: c.body })}>{t('board.detail.edit')}</Button>}
            {c.canTakeDown && <Button size="compact-xs" variant="subtle" color="red" disabled={busy} onClick={() => takeDownReply(c.id)}>{t('board.detail.take_down')}</Button>}
          </Group>
          {edit?.cid === c.id ? (
            <Stack gap="xs">
              <Textarea value={edit.body} onChange={(e) => { const v = e.currentTarget.value; setEdit((x) => ({ ...x, body: v })); }} autosize minRows={2} />
              <Group>
                <Button size="xs" loading={busy} disabled={!edit.body.trim()} onClick={() => run('PATCH', `/board/comments/${c.id}`, { body: edit.body.trim() })}>{t('board.detail.edit_save')}</Button>
                <Button size="xs" variant="default" disabled={busy} onClick={() => setEdit(null)}>{t('board.detail.edit_cancel')}</Button>
              </Group>
            </Stack>
          ) : <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{c.body}</Text>}
        </Stack>
      ))}
      {post.canReply && (
        <Stack gap="xs">
          <Textarea placeholder={t('board.detail.reply_ph')} value={reply} onChange={(e) => setReply(e.currentTarget.value)} autosize minRows={2} />
          <Group><Button loading={busy} disabled={!reply.trim()} onClick={async () => { if (await run('POST', `/board/posts/${id}/comments`, { body: reply.trim() })) setReply(''); }}>{t('board.detail.reply_submit')}</Button></Group>
        </Stack>
      )}
      {err && <Alert color="red">{err}</Alert>}
      {box}
    </Stack>
  );
}

function Guide() {
  return (
    <Stack gap="sm" data-testid="board-guide">
      <Text fw={700}>{t('board.guide.usage_head')}</Text>
      {[1, 2, 3].map((n) => <Text key={n} size="sm">· {t(`board.guide.usage_${n}`)}</Text>)}
      <Text fw={700} mt="sm">{t('board.guide.faq_head')}</Text>
      {[1, 2, 3].map((n) => <Stack key={n} gap={0}><Text size="sm" fw={600}>{t(`board.guide.faq_q${n}`)}</Text><Text size="sm">{t(`board.guide.faq_a${n}`)}</Text></Stack>)}
      <Text fw={700} mt="sm">{t('board.guide.notice_head')}</Text>
      <Text size="sm" c="dimmed">{t('board.guide.notice_empty')}</Text>
    </Stack>
  );
}

// openId: 종 소식(board:<번호>)이 시킨 글 {id} — 바뀔 때마다 그 글을 연다
export default function BoardModal({ opened, onClose, openId, prefill, user }) {
  const [tab, setTab] = useState(prefill ? 'write' : 'list');
  const [postId, setPostId] = useState(null);
  const [rev, setRev] = useState(0);
  const [draft, setDraft] = useState(() => newDraft(prefill));
  useEffect(() => { if (openId) { setPostId(openId.id); setTab('list'); } }, [openId]);
  const open = (id) => { setPostId(id); setTab('list'); };
  const writeBlock = boardWriteBlock(user);
  return (
    <Modal opened={opened} onClose={onClose} title={t('board.win.title')} size="lg" centered>
      <Tabs value={tab} onChange={(v) => { setTab(v); setPostId(null); }} keepMounted={false}>
        <Tabs.List mb="md">
          <Tabs.Tab value="list">{t('board.win.tab_list')}</Tabs.Tab>
          <Tabs.Tab value="write">{t('board.win.tab_write')}</Tabs.Tab>
          <Tabs.Tab value="guide">{t('board.win.tab_guide')}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="list">{postId ? <Detail id={postId} onOpen={setPostId} onBack={() => { setPostId(null); setRev((r) => r + 1); }} /> : <List key={rev} onOpen={setPostId} />}</Tabs.Panel>
        <Tabs.Panel value="write">{writeBlock === null ? <Write onDone={(id) => { setDraft(newDraft(prefill)); open(id); }} prefill={prefill} draft={draft} setDraft={setDraft} /> : <Text size="sm" c="dimmed" data-testid="board-write-blocked">{t(writeBlock === 'sysadmin' ? 'board.err.sysadmin_no_write' : 'board.err.no_school')}</Text>}</Tabs.Panel>
        <Tabs.Panel value="guide"><Guide /></Tabs.Panel>
      </Tabs>
    </Modal>
  );
}
