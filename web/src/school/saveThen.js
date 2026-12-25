import { warnTexts } from './warnTexts.js';

// 저장 호출을 하고, 성공하면 onSaved 를 부른 뒤 알림 글을 돌려준다(onSaved 는 부르는 컴포넌트가 넘긴다)
export const saveThen = async (fn, onSaved) => { const notes = warnTexts(await fn()); onSaved?.(); return notes; };
