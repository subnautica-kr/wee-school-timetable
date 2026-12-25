// 서버가 저장하면서 돌려준 알림({key,msg}) 글만 뽑는다
export const warnTexts = (r) => (r?.warnings || []).map((w) => w.msg);
