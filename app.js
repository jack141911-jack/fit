'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => Math.round(+v || 0), n1 = v => Math.round((+v || 0) * 10) / 10, nf = v => n0(v).toLocaleString('en-US'); // nf 只用在畫面上的字，1,650 這樣
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addDays = (s, n) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + n); return dayStr(d); };
const dayLabel = s => s === dayStr() ? '今天' : s === addDays(dayStr(), -1) ? '昨天' : new Date(s + 'T12:00').toLocaleDateString('zh-TW', { month: 'long', day: 'numeric', weekday: 'short' });

/* ── 資料 ── */
const NUT = [['kcal', '熱量', '大卡'], ['protein', '蛋白質', '克'], ['carbs', '碳水', '克'], ['sugar', '糖', '克']];
const FIELDS = ['kcal', 'protein', 'carbs', 'sugar', 'fat'];
const PARTS = [['chest', '胸', ['chest', 'upperchest']], ['back', '背', ['lats', 'midback', 'lowback', 'traps']], ['shoulder', '肩', ['frontdelt', 'sidedelt', 'reardelt', 'rotator']], ['biceps', '二頭', ['biceps']], ['triceps', '三頭', ['triceps']], ['forearm', '前臂', ['forearm']], ['quads', '大腿前側', ['quads']], ['hams', '大腿後側', ['hams']], ['inner', '大腿內側', ['adductors']], ['glutes', '臀', ['glutes', 'abductors']], ['calves', '小腿', ['calves', 'shin']], ['core', '核心', ['abs', 'obliques']], ['neck', '脖子', ['neck']], ['cardio', '有氧', ['heart']], ['recovery', '放鬆', ['recovery']]];
const M = { chest: '胸部', upperchest: '上胸', lats: '背闊肌', midback: '中背', lowback: '下背', traps: '斜方肌', frontdelt: '前肩', sidedelt: '側肩', reardelt: '後肩', rotator: '旋轉肌群', biceps: '二頭', triceps: '三頭', forearm: '前臂', hipflexors: '髖屈肌', quads: '大腿前側', hams: '大腿後側', glutes: '臀部', adductors: '大腿內側', abductors: '側臀（臀中肌）', calves: '小腿', shin: '小腿前側', neck: '脖子', abs: '腹肌', obliques: '側腹', heart: '心肺', recovery: '放鬆' };
const KINDS = { machine: '固定式器械', cable: '滑輪', plate: '掛片式器械', free: '自由重量', body: '徒手／支架', small: '小器材', cardio: '有氧' };
const LV = ['', '新手可做', '有點難度', '進階，先找教練'];
const partOf = m => PARTS.find(p => p[2].includes(m));

const db = {
  open: () => db.p ??= new Promise((ok, no) => {
    const r = indexedDB.open('fit', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('meals', { keyPath: 'id' }).createIndex('date', 'date'); for (const s of ['notes', 'custom', 'favs']) r.result.createObjectStore(s, { keyPath: 'id' }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }),
  async run(store, mode, fn) {
    const d = await db.open();
    return new Promise((ok, no) => { const t = d.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); });
  },
  all: s => db.run(s, 'readonly', o => o.getAll()),
  get: (s, id) => db.run(s, 'readonly', o => o.get(id)),
  put: (s, v) => db.run(s, 'readwrite', o => o.put(v)),
  del: (s, id) => db.run(s, 'readwrite', o => o.delete(id)),
  day: d => db.run('meals', 'readonly', o => o.index('date').getAll(d)),
  range: (a, b) => db.run('meals', 'readonly', o => o.index('date').getAll(IDBKeyRange.bound(a, b))),
};
const cfg = { goal: { kcal: 2000, protein: 100, carbs: 250, sugar: 50 }, body: {}, ...JSON.parse(localStorage.getItem('fit_cfg') || '{}') };
if (cfg.brand === 'Life Fitness') delete cfg.brand; // 2026-12-26 使用者要求撤掉這個牌子，以前選過的一起清掉
const saveCfg = () => localStorage.setItem('fit_cfg', JSON.stringify(cfg));
const mine = new Set(), myPic = {}; // 我的健身房、我拍的器材照
const eqOf = id => EQ[id];
for (const [i, e] of Object.entries(EQ)) for (const x of e.ex) if (!EX[x].eq.includes(i)) EX[x].eq.push(i); // 教學補上的動作（LS.ADD），動作那邊也要認得這台
// 來源沒提供的營養素存成 null。加總時當 0 加，但記在 u 裡，畫面要寫「至少」或「未提供」
const none = v => v === null || v === undefined || v === '';
const sum = items => { const o = { u: {} }; for (const f of FIELDS) { o[f] = 0; for (const i of items || []) { if (none(i[f])) o.u[f] = 1; else o[f] += +i[f] || 0; } } return o; };
const mealSum = m => { const s = sum(m.items); for (const f of FIELDS) s[f] *= m.eaten ?? 1; return s; };
const total = ms => ms.reduce((a, m) => { const s = mealSum(m); FIELDS.forEach(f => { a[f] += s[f]; if (s.u[f]) a.u[f] = 1; }); return a; }, sum([]));
const show = (s, f, fmt = nf) => s.u?.[f] ? (s[f] ? '≥' + fmt(s[f]) : '未提供') : fmt(s[f]);

/* ── 小工具 ── */
let toastT;
function toast(t, undo) {
  const e = $('#toast'); (sheet.open ? sheet : document.body).append(e); e.textContent = t;
  if (undo) { const b = document.createElement('button'); b.textContent = '復原'; b.onclick = () => { e.classList.remove('on'); undo(); }; e.append(b); }
  void e.offsetWidth; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), undo ? 6000 : 3200);
}
const sheet = $('#sheet');
let sheetGuard = null;
function openSheet(html, guard = null) { const toastEl = $('#toast'); document.body.append(toastEl); sheet.innerHTML = `<div class="sheet">${html}</div>`; sheetGuard = guard; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; }
function closeSheet(force) { if (!force && sheetGuard && !confirm(sheetGuard)) return; sheetGuard = null; document.body.append($('#toast')); if (sheet.open) sheet.close(); }
sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-close]')) closeSheet(); });
const head = t => `<div class="top"><h1>${esc(t)}</h1><button class="icon" data-close aria-label="關閉">✕</button></div>`;
const camIcon = '<svg class="cam" viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.6"/></svg>';

function pick(input) {
  return new Promise(ok => {
    const el = $(input); el.value = '';
    const done = v => { el.onchange = el.oncancel = null; ok(v); };
    el.onchange = () => done(el.files[0] || null); el.oncancel = () => done(null); el.click();
  });
}
async function shrink(file, max, q) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image(); img.src = url;
    try { await img.decode(); } catch { throw new Error('這張照片打不開，請換一張（支援 JPEG、PNG、HEIC）'); }
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { URL.revokeObjectURL(url); }
}

/* ── 今日 ── */
let curDay = dayStr();
const mealRow = m => {
  const s = mealSum(m), from = storeOf(m.store)?.zh.split('、')[0] || '';
  return `<button class="meal" data-meal="${esc(m.id)}">${m.thumb ? `<img src="${esc(m.thumb)}" alt="">` : ''}<span class="grow"><b>${esc(m.title)}</b>${from ? ` <span class="mute">${esc(from)}</span>` : ''}<span class="mute dn">${esc(m.time)}・蛋白質 ${show(s, 'protein')}・碳水 ${show(s, 'carbs')}・糖 ${show(s, 'sugar')}</span></span><span class="num">${nf(s.kcal)}</span></button>`;
};
/* 可以吃的量 = 基礎代謝（cfg.goal.kcal）＋ 日常活動（cfg.plus，選維持或增肌才有）＋ 當天記的運動。
   運動存在 notes，id 是 move:日期:編號，這樣能直接用日期範圍取，備份也會一起帶走 */
const moves = (a, b = a) => db.run('notes', 'readonly', o => o.getAll(IDBKeyRange.bound(`move:${a}:`, `move:${b}:\uffff`)));
// 健身菜單：那天做了哪些器材或動作。id 是 plan:日期:eq（或 ex）:器材（或動作）id，同一天同一項只會有一筆。不影響可以吃的量
const plans = async (a, b = a) => (await db.run('notes', 'readonly', o => o.getAll(IDBKeyRange.bound(`plan:${a}:`, `plan:${b}:\uffff`)))).filter(p => planOf(p)).sort((x, y) => x.at - y.at);
// 一台能做好幾種動作的，菜單要分得出是哪一種：ref 是「器材/動作」；只有一種的就是器材 id。kind 是 ex 的是以前記的
const refOf = (id, x) => EQ[id].ex.length > 1 ? `${id}/${x}` : id, planEx = p => { if (p.kind === 'ex') return p.ref; const [i, x] = p.ref.split('/'); return x || EQ[i].ex[0]; };
const planOf = p => { if (p.kind === 'ex') return EX[p.ref]; const [i, x] = p.ref.split('/'), e = EQ[i]; return !x || !e ? e : EX[x] && { zh: /^(free|body|small|cable)$/.test(e.kind) || EX[x].zh.includes(e.zh) ? EX[x].zh : `${e.zh.replace(/（.*?）/g, '')}・${LS.SN?.[x] || EX[x].zh}` }; };
const planDoes = p => p.kind === 'eq' && !p.ref.includes('/') ? eqDoes(EQ[p.ref]) : areaNames(planEx(p)) || EX[planEx(p)].p.map(m => M[m]).join('、');
const planSays = p => [/^[\d.]+$/.test(p.w || '') ? `${EX[planEx(p)].type === 'K' ? '阻力或速度' : '重量'} ${p.w}` : p.w, [p.sets && `${p.sets} 組`, p.reps && `${p.sets ? '' : '每組 '}${p.reps} ${p.unit || '下'}`].filter(Boolean).join(' '), p.m && `${p.m} 分鐘`, p.s && `座椅 ${p.s}`, p.t].filter(Boolean).join('・');
const noteData = () => { const f = $('[data-note]'); return f ? Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])) : {}; };
const planRow = p => `<div class="plan"><a href="#/${p.kind}/${p.ref}"><b>${esc(planOf(p).zh)}</b><span class="mute">練${planDoes(p)}</span>${planSays(p) ? `<span class="says">${esc(planSays(p))}</span>` : ''}</a><button class="icon" data-unplan="${esc(p.id)}" aria-label="把${esc(planOf(p).zh)}從菜單移除">✕</button></div>`;
const planBtn = on => `<button class="btn${on ? ' done' : ''}" aria-pressed="${on}" data-plan>${on ? '✓ 已在今天菜單' : '＋ 加入今天菜單'}</button>`;
async function saveNote() { // 邊打邊存：留給下次帶入；已經在今天菜單的那筆也一起改
  const f = $('[data-note]'), d = noteData(); for (const k of ['sets', 'reps', 'm']) if (f.elements[k]) d[k] = f.elements[k].value = f.elements[k].value.normalize('NFKC').replace(/\D/g, '');
  const id = `plan:${dayStr()}:${f.dataset.note}`, on = await db.get('notes', id);
  await db.put('notes', { id: f.dataset.note, ...d }); if (on) await db.put('notes', { ...on, ...d });
}
const planBar = async (kind, ref) => `<div class="addbar" data-kind-ref="${kind}:${ref}">${planBtn(!!await db.get('notes', `plan:${dayStr()}:${kind}:${ref}`))}</div>`;
async function setPlan(id, add) { // 加入或移除，都能復原
  const old = add ? null : await db.get('notes', id), [, date, kind, ref] = id.split(':'), v = old || { ...noteData(), id, date, kind, ref, at: Date.now() }, zh = planOf(v).zh;
  const show = async () => { const bar = $('.addbar'); if (bar) { const on = !!await db.get('notes', `plan:${dayStr()}:${bar.dataset.kindRef}`); bar.innerHTML = planBtn(on); $('[data-note-say]').textContent = noteSay(on); } else { const open = $('#plan')?.open; await render(); if (open && $('#plan')) $('#plan').open = true; } };
  try { await (add ? db.put('notes', v) : db.del('notes', id)); } catch (e) { return toast('存不進手機：' + e.message); }
  await show(); if (add && !v.w && !v.sets && !v.m) $('#note')?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }); // 還沒填重量，帶他去填
  toast(add ? `${zh}已加入今天菜單` : `${zh}已從菜單移除`, async () => { await (add ? db.del('notes', id) : db.put('notes', v)); await show(); toast('已復原'); });
}
const burn = l => l.reduce((a, m) => a + m.kcal, 0), baseKcal = () => cfg.goal.kcal + (cfg.plus || 0);
const eqn = (ex, day = curDay) => `<div class="eqn${cfg.plus ? ' long' : ''}"><span><b class="num">${nf(cfg.goal.kcal)}</b>基礎代謝</span>${cfg.plus ? `<i>＋</i><span><b class="num">${nf(cfg.plus)}</b>日常活動</span>` : ''}<i>＋</i><span><b class="num">${nf(ex)}</b>運動</span><i>＝</i><span class="can"><b class="num">${nf(baseKcal() + ex)}</b>${day === dayStr() ? '今天' : '這天'}可以吃</span></div>`;
const moveRow = m => `<button class="meal" data-mv="${esc(m.id)}"><span class="grow"><b>${esc(m.name)}</b><span class="mute dn">${esc(m.time)}・運動${m.min ? ` ${n0(m.min)} 分鐘` : ''}</span></span><span class="num">＋${nf(m.kcal)}</span></button>`;
async function moveSheet(id, day = curDay) {
  const old = id && await db.get('notes', id); if (id && !old) return;
  const date = old ? old.date : day, others = burn((await moves(date)).filter(m => m.id !== id)), ate = total(await db.day(date)).kcal;
  openSheet(`${head(old ? '運動內容' : '記運動')}${date === dayStr() ? '' : `<div class="warn" style="margin-bottom:12px">這筆是<b style="display:inline">${dayLabel(date)}</b>的運動</div>`}
  <label class="f">做了什麼<input id="vn" placeholder="點下面的，或自己填" value="${esc(old?.name)}"></label><div class="chips" id="vc" style="margin:-2px 0 14px">${['重訓', '跑步', '走路', '騎車', '游泳', '有氧器材'].map(z => `<button class="chip">${z}</button>`).join('')}</div>
  <div class="two"><label class="f">消耗熱量（大卡）<input id="vk" inputmode="numeric" maxlength="4" autocomplete="off" value="${old ? n0(old.kcal) : ''}"></label><label class="f">時間（分鐘，可不填）<input id="vm" inputmode="numeric" maxlength="3" autocomplete="off" value="${old?.min ? n0(old.min) : ''}"></label></div>
  <div class="warn"><b>看手錶的話，抄「動態」那個數字</b>不要抄「總」的。總熱量已經包含基礎代謝，填了會重複算。</div>
  <div class="card" id="vs" style="margin-top:12px"></div>
  <div class="foot">${old ? '<button class="btn sec danger" id="vd">刪除</button>' : ''}<button class="btn" id="vo">${old ? '儲存修改' : '儲存'}</button></div>`);
  const num = q => +$(q).value || 0;
  const draw = () => { const ex = others + num('#vk'), rest = baseKcal() + ex - ate; $('#vs').innerHTML = `${eqn(ex, date)}<p class="mute" style="text-align:center;margin-top:8px">已經吃了 ${nf(ate)}，${rest < 0 ? `超過 ${nf(-rest)}` : `還可以吃 ${nf(rest)}`} 大卡</p>`; $$('.chip', $('#vc')).forEach(c => c.setAttribute('aria-pressed', c.textContent === $('#vn').value.trim())); };
  draw();
  sheet.querySelector('.sheet').oninput = e => { if (e.target.id !== 'vn') { const v = e.target.value.normalize('NFKC').replace(/\D/g, ''); if (v !== e.target.value) e.target.value = v; } draw(); };
  $('#vc').onclick = e => { const b = e.target.closest('.chip'); if (b) { $('#vn').value = b.textContent; draw(); } };
  $('#vo').onclick = async () => {
    const kcal = num('#vk'); if (!kcal) return toast('先填消耗熱量');
    if (kcal > 5000) return toast('超過 5000 大卡，請再對一下數字');
    const m = { ...old, id: id || `move:${date}:${uid()}`, date, time: old?.time || new Date().toTimeString().slice(0, 5), name: $('#vn').value.trim() || '運動', kcal, min: num('#vm') };
    try { await db.put('notes', m); } catch (e) { return toast('存不進手機：' + e.message); }
    closeSheet(true); await render(); toast(`${m.name} ${nf(kcal)} 大卡已記下，${dayLabel(date)}可以吃 ${nf(baseKcal() + others + kcal)}`, old ? null : async () => { await db.del('notes', m.id); await render(); toast('已復原'); });
  };
  if (old) $('#vd').onclick = async () => { if (confirm(`刪除「${old.name}」？`)) { await db.del('notes', id); closeSheet(true); render(); } };
}
/* 水位：整個水槽是那天可以吃的量，水面跟著「還可以吃」降。字疊兩層，水裡的那層是白字。超過時沒有水，數字變紅 */
const surf = (l, can) => (300 - Math.max(0, Math.min(1, l / can || 0)) * 236) / 300; // 滿水在日期下面，喝完在最底
const wave = (y, h) => `M0 ${y}C.17 ${y - h} .33 ${y - h} .5 ${y}S.83 ${y + h} 1 ${y}V1.1H0Z`;
const ticks = can => { const u = can <= 1000 ? 250 : can <= 2600 ? 500 : can <= 5200 ? 1000 : 2000; return Array.from({ length: Math.ceil(can / u) - 1 }, (_, i) => (i + 1) * u); };
function water(l, can) {
  const dry = l < 0, y = surf(l, can), tx = `<p class="lb">${dry ? `${dayLabel(curDay)}超過` : '還可以吃'}（大卡）</p><p class="big num">${nf(Math.abs(l))}</p>`;
  const marks = ticks(can).map(v => `<span class="tick num" aria-hidden="true" style="top:${surf(v, can) * 100}%">${nf(v)}</span>`).join('');
  return `<div class="tx">${tx}${marks}</div>${dry ? '' : `<svg width="0" height="0" aria-hidden="true"><clipPath id="wf" clipPathUnits="objectBoundingBox"><path d="${wave(y, .035)}"/></clipPath><clipPath id="wb" clipPathUnits="objectBoundingBox"><path d="${wave(y - .022, -.042)}"/></clipPath></svg><div class="bk" style="clip-path:url(#wb)"></div><div class="tx" style="clip-path:url(#wb)" aria-hidden="true">${tx}${marks}</div><div style="clip-path:url(#wf);background:linear-gradient(var(--w1) ${y * 100 - 4}%,var(--w2) ${Math.max(100, y * 100 + 30)}%)"></div><div class="tx cp" style="clip-path:url(#wf)" aria-hidden="true">${tx}${marks}</div>`}`;
}
let seen = null, wasLeft = null; // 上次在今日頁、選食物頁看到的剩餘量，記了新的就從那裡流到新的位置
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function flow() {
  const el = $('#tank'), box = $('#left');
  if (el) {
    const to = +el.dataset.left, can = +el.dataset.can, from = seen?.day === curDay ? seen.left : to; seen = { day: curDay, left: to };
    if (from !== to && !calm()) {
      const t0 = performance.now(), go = t => {
        if (!el.isConnected) return; const q = Math.min(1, Math.max(0, (t - t0) / 800)), v = q < 1 ? from + (to - from) * (1 - (1 - q) ** 3) : to;
        $('.lv', el).innerHTML = water(v, can); el.classList.toggle('dry', v < 0); if (q < 1) requestAnimationFrame(go);
      }; requestAnimationFrame(go);
    }
  }
  if (box) { const i = $('i', box), to = i.style.width; if (wasLeft?.day === curDay && wasLeft.w !== to) { i.style.width = wasLeft.w; void i.offsetWidth; i.style.width = to; } wasLeft = { day: curDay, w: to }; }
  else wasLeft = null;
}
async function vToday() {
  const ms = (await db.day(curDay)).sort((a, b) => a.time < b.time ? 1 : -1), t = total(ms), g = cfg.goal, mv = await moves(curDay), pl = await plans(curDay), can = baseKcal() + burn(mv), l = can - t.kcal, day = curDay === dayStr() ? '今日' : dayLabel(curDay);
  return `<section class="tank${l < 0 ? ' dry' : ''}" id="tank" data-left="${l}" data-can="${can}"><div class="day"><button class="icon" data-day="-1" aria-label="前一天">‹</button><h1>${dayLabel(curDay)}</h1><button class="icon" data-day="1" aria-label="後一天" ${curDay >= dayStr() ? 'disabled' : ''}>›</button></div><div class="lv">${water(l, can)}</div></section>
  ${eqn(burn(mv))}
  <div class="nu bleed">${NUT.slice(1).map(([k, zh]) => `<div class="${k !== 'protein' && t[k] > g[k] ? 'ov' : ''}">${zh}${t.u[k] ? '（至少）' : ''}<br><b class="num">${nf(t[k])}</b> <small>/ ${nf(g[k])} 克</small><u><i style="width:${Math.min(100, t[k] / g[k] * 100 || 0)}%"></i></u></div>`).join('')}</div>
  ${Object.keys(t.u).some(k => k !== 'fat' && k !== 'kcal') ? '<p class="mute" style="margin-top:8px">「至少」表示有些食物的來源沒公布這項，實際會更多。</p>' : ''}
  <div class="act"><a class="btn" href="#/pick">選食物</a><button class="btn sec" data-label>自己輸入</button><button class="btn sec" data-move>＋ 運動</button></div>
  <div class="hd"><h2>${day}吃了什麼${ms.length ? `<small>${nf(t.kcal)} 大卡</small>` : ''}</h2><button data-favs>我的食品</button></div>
  ${ms.map(mealRow).join('') || '<p class="mute">還沒有紀錄。按「選食物」，挑店家或搜尋名稱就能記下第一餐。</p>'}
  ${mv.length ? `<div class="hd"><h2>${day}運動</h2></div>${mv.map(moveRow).join('')}` : ''}
  ${pl.length ? `<div class="hd"><h2>${day}健身菜單<small>${pl.length} 項</small></h2></div>${pl.map(planRow).join('')}` : ''}`;
}

/* ── 食物流程 ── */
let draft = null;
const newDraft = (mode, over = {}) => ({ id: uid(), date: curDay, time: new Date().toTimeString().slice(0, 5), mode, items: [], eaten: 1, ...over });
const one = v => none(v) ? '未提供' : n1(v);
const shot = d => d.thumb ? `<img class="shot" src="${esc(d.thumb)}" alt="你拍的照片">` : '';
function editSheet() {
  const d = draft;
  openSheet(`${head('餐點內容')}${shot(d)}
    <label class="f">名稱<input id="et" value="${esc(d.title)}"></label><div id="tot"></div>
    ${d.src ? `<p class="mute" style="margin-top:12px">${esc(d.src)}</p>` : ''}
    <h2>吃了多少</h2><div class="chips" id="eat">${[[.25, '¼'], [.5, '一半'], [.75, '¾'], [1, '全部'], [2, '2 份'], [3, '3 份']].map(([v, t]) => `<button class="chip" data-v="${v}" aria-pressed="${d.eaten === v}">${t}</button>`).join('')}</div>
    <h2>明細</h2><div class="card" id="items"></div><button class="btn sec wide" id="add" style="margin-top:10px">加一項</button>
    <div class="two" style="margin-top:16px"><label class="f">日期<input type="date" id="ed" max="${dayStr()}" value="${d.date}"></label><label class="f">時間<input type="time" id="em" value="${d.time}"></label></div><button class="btn sec danger wide" id="del">刪除這筆</button>
    <div class="foot"><button class="btn sec" id="fav">加到我的食品</button><button class="btn" id="ok">儲存修改</button></div>`);
  const tot = () => {
    const s = mealSum(d);
    $('#tot').innerHTML = `<div class="sum">${NUT.map(([f, zh, u]) => `<div><span class="num ${s.u[f] ? 'sm' : ''}">${show(s, f)}</span>${zh}（${u}）</div>`).join('')}</div>`;
  };
  const list = () => {
    $('#items').innerHTML = d.items.map((it, i) => `<div class="item" data-i="${i}"><div class="row"><input class="grow" data-k="name" value="${esc(it.name)}" aria-label="名稱"><input class="g num" data-k="grams" type="number" inputmode="decimal" min="0" value="${it.grams ? n0(it.grams) : ''}" placeholder="—" aria-label="份量（克）"><span class="mute">克</span><button class="icon" data-rm aria-label="刪除 ${esc(it.name)}" style="width:36px">✕</button></div><details><summary><span data-line>${line(it)}</span></summary><div class="grid5">${[...NUT, ['fat', '脂肪']].map(([f, zh]) => `<label>${zh}<input data-k="${f}" type="number" inputmode="decimal" min="0" placeholder="未提供" value="${none(it[f]) ? '' : n1(it[f])}"></label>`).join('')}</div></details></div>`).join('') || '<p class="mute">沒有項目</p>';
  };
  const line = it => `${nf(it.kcal)} 大卡・蛋白質 ${one(it.protein)}・碳水 ${one(it.carbs)}・糖 ${one(it.sugar)}`;
  list(); tot();
  $('#items').oninput = e => {
    const box = e.target.closest('.item'), it = d.items[box.dataset.i], k = e.target.dataset.k;
    if (k === 'name') { it.name = e.target.value; return; }
    const v = Math.max(0, +e.target.value || 0);
    if (k === 'grams') { // 改份量時營養等比例縮放；以改之前的數值當基準，打字中途歸零也不會壞掉
      it._b ??= { ...it }; if (it._b.grams > 0) for (const f of FIELDS) if (!none(it._b[f])) { it[f] = it._b[f] * v / it._b.grams; $(`[data-k=${f}]`, box).value = n1(it[f]); }
      it.grams = v;
    } else { it[k] = e.target.value === '' && k !== 'kcal' ? null : v; delete it._b; }
    $('[data-line]', box).textContent = line(it); tot();
  };
  $('#items').onclick = e => { if (e.target.closest('[data-rm]')) { d.items.splice(e.target.closest('.item').dataset.i, 1); list(); tot(); } };
  $('#add').onclick = () => { d.items.push({ name: '', grams: 100, kcal: 0, protein: 0, carbs: 0, sugar: 0, fat: 0 }); list(); const l = $$('.item').pop(); $('details', l).open = true; $('input', l).focus(); };
  $('#eat').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; d.eaten = +b.dataset.v; $$('.chip', $('#eat')).forEach(c => c.setAttribute('aria-pressed', c === b)); tot(); };
  const clean = () => { d.title = $('#et').value.trim() || '未命名'; d.items = d.items.filter(i => i.name.trim() || i.kcal).map(({ _b, ...i }) => i); };
  $('#fav').onclick = async () => { clean(); await db.put('favs', { id: uid(), title: d.title, items: d.items, thumb: d.thumb, mode: d.mode }); toast('已加到我的食品'); };
  $('#ok').onclick = async () => {
    clean(); d.date = $('#ed').value || d.date; d.time = $('#em').value || d.time;
    try { await db.put('meals', d); } catch (e) { return toast('存不進手機：' + e.message); }
    closeSheet(true); if (location.hash === '#/log') logGo(d.date); else curDay = d.date; toast('已存好'); render();
  };
  $('#del').onclick = async () => { if (confirm(`刪除「${d.title}」？刪掉就找不回來了。`)) { await db.del('meals', d.id); closeSheet(true); render(); } };
}
async function openMeal(id) { const m = await db.get('meals', id); if (!m) return; draft = structuredClone(m); editSheet(); }

/* ── 選食物 ── */
const ALLOW = { dish: 0, alcohol: 0, common: 1, fda: 9 }; // 一般食物，數字是搜尋排序
// 餐廳類型（kind 'type'）：沒有店家數字的餐廳，搜店名或俗稱時帶出那一類的估計值
const types = () => FOODS.filter(s => s.kind === 'type');
const brandOf = (s, k) => k.length > 1 && s.brands.find(b => norm(b).startsWith(k)), calls = s => { const z = norm(s.zh.split('、')[0]); return [z, z.replace(/(店|館|餐廳)$/, ''), ...s.al.split(' ').map(norm)].filter(Boolean); };
const storeOf = id => FOODS.find(s => s.id === id);
// 篩選與排序。按鈕只是常用的級距，任何數字都能自己填；沒標示的項目不算符合，會另外說有幾項
let flt = {}, fltAsk = {}, fltOpen = false, left = 0; // fltAsk：「選食物」搜尋用的那一份，進到某一類再回來還在。left：那天還剩幾大卡
const CAPS = s => s.id === 'alcohol' ? [100, 150, 200, 300, 400] : s.id === 'fda' ? [50, 100, 200, 300, 400] : /food|fast|type/.test(s.kind) ? [200, 300, 400, 600, 800] : [100, 200, 300, 400, 500];
const isSet = k => flt[k] !== undefined;
const SORTS = { kcal: ['熱量低到高', 1], most: ['熱量高到低', -1], sugar: ['糖少到多', 1], protein: ['蛋白質高到低', -1] };
const wipe = o => { for (const k in o) delete o[k]; };
const myLv = () => +localStorage.fit_sweet || 0; // 上次選的甜度
// 只拿篩選要用的三個數字，不走 foodAt（飲料會順便算加料，幾千筆會慢）。有甜度的飲料用習慣的甜度算
function nutOf(key) {
  const [sid, i] = key.split(':'); if (sid === 'my') { const m = sum(favs[i].items); return { kcal: m.kcal, protein: m.u.protein ? null : m.protein, sugar: m.u.sugar ? null : m.sugar }; }
  const s = storeOf(sid), x = s.items[i], it = { name: x[0], kcal: x[2], protein: x[3], sugar: x[5] };
  return isSweet(s, x) && myLv() ? sweeten(it, SWEET[myLv()][1]) : it;
}
const isSweet = (s, x) => !!s.sw && x[5] >= 5 && x[7] === '杯';
const fltText = () => [isSet('kcal') && `${flt.kcal} 大卡以下`, isSet('sugar') && (flt.sugar ? `糖 ${flt.sugar} 克以下` : '糖 0 克'), isSet('protein') && `蛋白質 ${flt.protein} 克以上`, flt.sort && SORTS[flt.sort][0]].filter(Boolean).join('、');
// 搜尋結果來自很多店，級距照最多的那一類
function mostly(l) { const c = {}; for (const x of l) { const s = storeOf(x[1].split(':')[0]) || {}, k = CAPS(s).join(); (c[k] ??= { n: 0, s }).n++; } return Object.values(c).sort((a, b) => b.n - a.n)[0]?.s || {}; }
function fltBar(s, l, n) {
  const sug = !s || s.items.some(x => x[5] !== null), pro = !s || s.kind !== 'drink' && s.id !== 'alcohol' && s.items.some(x => x[3] !== null), on = fltText();
  const chip = (k, v, z) => `<button class="chip" data-f="${k}:${v}" aria-pressed="${String(flt[k] ?? '') === String(v)}">${z}</button>`, row = (z, c) => `<h3>${z}</h3><div class="chips">${c}</div>`;
  const nums = (k, z, vs) => `<div class="fh"><h3>${z}</h3><input data-fi="${k}" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="自己填" aria-label="${z}，自己填數字" value="${isSet(k) && !vs.includes(flt[k]) ? flt[k] : ''}"></div><div class="chips num5">${vs.map(v => chip(k, v, v)).join('')}</div>`;
  return `<div class="row" style="margin-top:12px"><button class="btn sec grow" data-fopen aria-expanded="${fltOpen}" style="justify-content:flex-start;text-align:left;font-size:15px;font-weight:${on ? 700 : 400}"><svg style="flex:none" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span>${on || '篩選、排序'}</span></button>${on ? '<button class="icon" data-fclr aria-label="清除篩選">✕</button>' : ''}</div>
  ${fltOpen ? `<div class="card" style="margin-top:8px">${s?.sw ? row('甜度（熱量照這個算）', SWEET.map(([z], k) => `<button class="chip" data-lv="${k}" aria-pressed="${k === myLv()}">${z}</button>`).join('')) : ''}${nums('kcal', '熱量，幾大卡以下', CAPS(s || mostly(l)))}<p class="mute" style="margin-top:6px">${dayLabel(curDay)}${left >= 0 ? `還剩 ${nf(left)}` : `已超過 ${nf(-left)}`} 大卡</p>${sug ? nums('sugar', '糖，幾克以下', [0, 5, 10, 20, 30]) : ''}${pro ? nums('protein', '蛋白質，幾克以上', [10, 15, 20, 30, 40]) : ''}${row('排序', Object.entries(SORTS).filter(([k]) => k === 'sugar' ? sug : k === 'protein' ? pro : 1).map(([k, [z]]) => chip('sort', k, z)).join(''))}<button class="btn wide" data-fopen style="margin-top:16px">${n ? `看 ${n} 項` : '沒有符合的，收起來'}</button></div>` : ''}`;
}
// 正在填數字時不能整塊重畫，不然鍵盤會收起來：只更新數字以外的部分
function drawBar(html) {
  const pf = $('#pf'); if (!pf) return;
  if (!html || !pf.contains(document.activeElement) || !document.activeElement.matches('[data-fi]')) { pf.innerHTML = html; return; }
  const t = document.createElement('div'); t.innerHTML = html;
  for (const q of ['.row', '.wide[data-fopen]']) pf.querySelector(q).replaceWith(t.querySelector(q));
  pf.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', t.querySelector(`[data-f="${b.dataset.f}"]`)?.getAttribute('aria-pressed') || 'false'));
}
const doneNum = () => { if (document.activeElement?.matches('[data-fi]')) document.activeElement.blur(); };
let again = [], againAll = false, pKind = 'type', pq = '', pg = -1, pn = 60, pStore = '', favs = [];
async function loadAgain() {
  const c = {}; for (const m of await db.range(addDays(dayStr(), -30), dayStr())) if (m.items?.length) { const o = c[m.title] ??= { n: 0, m }; o.n++; if (m.date + m.time >= o.m.date + o.m.time) o.m = m; }
  again = Object.values(c).sort((a, b) => b.n - a.n || (a.m.date + a.m.time < b.m.date + b.m.time ? 1 : -1)).slice(0, 8).map(o => o.m);
}
async function saveMeal(m) {
  try { await db.put('meals', m); } catch (e) { return toast('存不進手機：' + e.message); }
  closeSheet(true); await render(); toast(`已記到${dayLabel(m.date)}：${m.title}，${nf(mealSum(m).kcal)} 大卡`, async () => { await db.del('meals', m.id); await render(); toast('已復原'); });
}
const logAgain = m => { const { id, date, time, ...rest } = structuredClone(m); return saveMeal({ ...newDraft(m.mode), ...rest }); };
const G100 = u => u === '100g';
const SHARE = u => [[1, '整' + u], [1 / 2, '一半'], [1 / 3, '三分之一'], [1 / 4, '四分之一']];
const PCS = { 顆: [5, 8, 10, 12, 15], 貫: [2, 4, 6, 8, 10], 片: [1, 2, 3, 4, 6] }; // 連鎖店裡按顆、貫、片算的，先問吃了幾個
// key：店家id:第幾項，或 my:第幾個。ask 表示一定要先選份量
function foodAt(key) {
  const [sid, i] = key.split(':');
  if (sid === 'my') { const f = favs[i]; return { name: f.title, items: f.items, u: '份', w: 0, s: f.s || 0, src: '我的食品', fav: f, ask: f.s > 1 }; }
  const s = storeOf(sid), [n, , k, p, c, su, f, u, w, sv] = s.items[i];
  const type = s.kind === 'type', sh = !!s.items[i][10], pcs = s.kind === 'food' || s.kind === 'fast' || type && (/披薩/.test(n) || !/（[1一] /.test(n)) ? PCS[u] : null; // sh：通常幾個人分一盤
  return { name: n, pcs, sh, note: s.items[i][11] || '', items: [{ name: n, grams: w, kcal: k, protein: p, carbs: c, sugar: su, fat: f }], u, w, s: sv, store: sid, est: s.est, sw: isSweet(s, s.items[i]), adds: addsOf(s, s.items[i]), src: `${s.src}${s.est ? '' : `，${s.date} 查詢`}`, ask: G100(u) || sv > 1 || !!pcs || sh };
}
// 加料：店家有標就用店家的，沒標的茶飲店用一般份量估計；咖啡店和超商不列
const ADD = /[加配]料/, NOADD = ['starbucks', 'louisa', 'cama', 'citycafe', 'letscafe', 'hicafe'];
const sizeOf = n => n.match(/([特大中小]+杯|瓶)）$/)?.[1] || '';
function addsOf(s, it) {
  if (s.kind !== 'drink' || NOADD.includes(s.id) || it[7] !== '杯') return null;
  const of = (st, re) => st.items.filter(x => re.test(st.groups[x[1]])), own = of(s, ADD), list = own.length ? own : of(storeOf('dish'), ADD), z = sizeOf(it[0]);
  return { own: !!own.length, list: list.filter(x => !sizeOf(x[0]) || !z || sizeOf(x[0]) === z).map(([n, , k, p, c, su, f]) => ({ name: n.replace(/（(一份|加料.*?|[中大]杯|\d.*?|冬季限定)）$/, ''), size: sizeOf(n), grams: 0, kcal: k, protein: p, carbs: c, sugar: su, fat: f })) };
}
// 飲料店標示的是全糖。調甜度只會少掉「另外加的糖」，牛奶、配料、果汁本身的糖還在；留多少是參考春水堂分開標示的數字估的
const SWEET = [['全糖', 1], ['少糖', .7], ['半糖', .5], ['微糖', .3], ['無糖', 0]];
const ownSugar = n => Math.max(/拿鐵|鮮奶|鮮乳|歐蕾|牛奶|厚乳/.test(n) ? .38 : /奶|可可|巧克力/.test(n) ? .25 : 0, /冰沙|雪沙|多多|優多|養樂多|可爾必思|蜂蜜|冬瓜|黑糖|芒果|百香|梅|水果|果粒|葡萄|荔枝|芋/.test(n) ? .6 : 0, /珍珠|波霸|粉粿|粉角|仙草|布丁|凍|紅豆|椰果|QQ/.test(n) ? .3 : 0);
const sweeten = (it, lv) => { const cut = it.sugar * (1 - ownSugar(it.name)) * (1 - lv); return { ...it, sugar: it.sugar - cut, kcal: Math.max(0, it.kcal - cut * 4) }; };
const scale = (items, x) => items.map(it => ({ ...it, grams: (it.grams || 0) * x, ...Object.fromEntries(FIELDS.map(f => [f, none(it[f]) ? null : it[f] * x])) }));
const logFood = (f, x, text = '') => saveMeal(newDraft('pick', { title: f.name + text, items: scale(f.items, x), store: f.store, src: f.src, ...(f.fav ? { mode: f.fav.mode || 'text', thumb: f.fav.thumb } : {}) }));
const foodLine = (items, u) => { const s = sum(items); return `${s.u.protein && s.u.carbs && s.u.sugar ? '只公布熱量' : `蛋白質 ${show(s, 'protein', n1)}・碳水 ${show(s, 'carbs', n1)}・糖 ${show(s, 'sugar', n1)}`}`; };
const foodRow = (key, where) => { const f = foodAt(key), lv = f.sw ? myLv() : 0; if (lv) f.items = f.items.map(it => sweeten(it, SWEET[lv][1])); return `<div class="food"><button class="grow" data-pickfood="${key}"><b>${esc(f.name)}</b><span class="mute">${where ? esc(where) + '・' : ''}${lv ? SWEET[lv][0] + '・' : ''}${G100(f.u) ? '每 100 克・' : f.s > 1 ? `每份（一包 ${n1(f.s)} 份）・` : f.pcs ? `每${f.u}・` : f.sh ? `整${f.u}・` : ''}${foodLine(f.items)}${f.note ? '<br>' + esc(f.note) : ''}</span></button><span class="num">${nf(sum(f.items).kcal)}</span><button class="plus" data-quick="${key}" aria-label="記錄 ${esc(f.name)}">＋</button></div>`; };
async function vPick(id) {
  if (pStore !== (id || '')) { pStore = id || ''; pg = -1; pn = 60; flt = id ? {} : fltAsk; fltOpen = false; }
  if (!/^#\/pick/.test(last || '')) { wipe(flt); wipe(fltAsk); fltOpen = false; } // 從別頁重新進來就不帶上次的條件
  pq = asked();
  favs = (await db.all('favs')).reverse(); await loadAgain(); const can = baseKcal() + burn(await moves(curDay)); left = can - total(await db.day(curDay)).kcal;
  const s = storeOf(id), when = curDay === dayStr() ? '' : `<div class="warn" style="margin-top:10px">現在會記到<b style="display:inline">${dayLabel(curDay)}</b></div>`;
  const old = s && !s.est && (Date.now() - new Date(s.date)) / 864e5 > 180;
  const box = `<div class="left${left < 0 ? ' dry' : ''}" id="left"><i style="width:${Math.round(Math.max(0, Math.min(1, left / can || 0)) * 1000) / 10}%"></i><span>${left < 0 ? `${dayLabel(curDay)}超過` : '還可以吃'}</span><span><b class="num">${nf(Math.abs(left))}</b> 大卡</span></div>`;
  const find = (title, ph) => finder(back(title), 'pq', ph, '搜尋食物', pq) + box;
  if (id === 'my') return `${favs.length ? find('我的食品', '搜尋我的食品') : back('我的食品') + box}${when}<div id="plist"></div><button class="btn sec wide" data-label style="margin-top:12px">自己輸入新食品</button>`;
  if (s) return `${find(esc(s.zh), '搜尋' + s.zh)}${when}<div class="chips scroll" style="margin-top:12px"><button class="chip" data-pg="-1" aria-pressed="${pg < 0}">全部</button>${s.groups.map((g, i) => `<button class="chip" data-pg="${i}" aria-pressed="${pg === i}">${esc(g)}</button>`).join('')}</div><div id="pf"></div>
  ${s.brands?.length ? `<p style="margin-top:12px">去${s.brands.map(esc).join('、')} 這類店吃，就從這裡選。</p>` : ''}<p class="mute" style="margin-top:${s.brands?.length ? 4 : 12}px">${esc(s.src)}${s.est ? '' : `。${s.date} 查詢`}${old ? '<br><b>資料超過半年了，可能已改版，請對一下包裝。</b>' : ''}</p><div id="plist"></div>`;
  const drink = storeOf('alcohol'), basic = FOODS.filter(x => x.id in ALLOW && x !== drink), of = k => FOODS.filter(x => x.kind === k), tile = x => `<a href="#/pick/${x.id}"><b>${esc(x.zh)}</b><span class="mute">${x.cap ? esc(x.cap) : x.brands?.length ? esc(x.brands.slice(0, 3).join('、')) + '…' : x.items.length + ' 項'}</span></a>`;
  // 每一類：[名稱, 有哪些, 說明]。酒類在餐廳和飲料都找得到
  const SEC = { type: ['餐廳類型', [...types(), drink], '這些店沒有店家的數字，用一般份量估計。'], cvs: ['超商', of('cvs')], fast: ['速食、早餐', of('fast')], food: ['連鎖餐廳、小吃', of('food')], drink: ['飲料、咖啡', [...of('drink'), drink]], basic: ['一般食物', basic] };
  const own = pKind === 'basic' ? `<a href="#/pick/my"><b>我的食品</b><span class="mute">${favs.length} 項</span></a>` : '', most = againAll ? again : again.slice(0, 4);
  return `${find('選食物', '搜尋，例如 義大利麵、八方雲集')}${when}<div id="pf"></div><div id="plist"></div>
  <div id="pbrowse">${again.length ? `<h2>最近常吃</h2><div class="list">${most.map((f, i) => `<button class="food" data-again="${i}"><span class="grow"><b>${esc(f.title)}</b>${storeOf(f.store) ? `<span class="mute">${esc(storeOf(f.store).zh.split('、')[0])}</span>` : ''}</span><span class="num">${nf(mealSum(f).kcal)}</span><span class="plus" aria-hidden="true">＋</span></button>`).join('')}</div>${again.length > most.length ? `<button class="btn sec wide" data-againall style="margin-top:8px">再看 ${again.length - most.length} 個</button>` : ''}` : ''}
  <h2>去哪裡吃</h2><div class="chips scroll">${Object.entries(SEC).map(([k, [z]]) => `<button class="chip" data-pk="${k}" aria-pressed="${k === pKind}">${z}</button>`).join('')}</div>
  <div class="tiles">${SEC[pKind][1].map(tile).join('')}${own}</div>${SEC[pKind][2] ? `<p class="mute" style="margin-top:10px">${SEC[pKind][2]}</p>` : ''}
  <h2>找不到？</h2><button class="btn sec wide" data-label>看著營養標示自己輸入</button></div>`;
}
function pickList() {
  const box = $('#plist'); if (!box) return;
  let ks = pq.toLowerCase().split(/\s+/).map(norm).filter(Boolean), l = [];
  const hit = (n, z) => { const a = norm(n), b = norm(z + n); return ks.every(k => a.includes(k) || b.includes(k)); };
  const find = wide => {
    favs.forEach((f, i) => { if (hit(f.title, '')) l.push([f.title, 'my:' + i, 0, '我的食品', -5]); });
    for (const s of FOODS) {
      const type = s.kind === 'type', whole = type ? ks.map(k => !!brandOf(s, k) || calls(s).includes(k) || wide && s.zh.split('、').some(z => norm(z).startsWith(k))) : [];
      s.items.forEach((x, i) => {
        const n = norm(x[0]), g = norm(s.groups[x[1]]), own = type ? ks.every(k => n.includes(k)) : hit(x[0], s.zh), some = !own && (type ? ks.every((k, j) => n.includes(k) || g.includes(k) || whole[j]) : hit(x[0], s.zh + s.groups[x[1]]));
        if (own || some) l.push([x[0], `${s.id}:${i}`, 0, s.zh, (type ? 0 : ALLOW[s.id] ?? 3) - (n.startsWith(ks[0]) ? 2.5 : 0) + (own ? 0 : type && !whole.some(Boolean) ? 2 : 5), type ? norm(x[0].replace(/（.*/, '')) === ks.join('') ? 0 : 1 : ks.some(k => n.includes(k)) ? x[0].length : 99]); // 餐廳菜照檔案順序，常點的寫在前面
      });
    }
    l.sort((a, b) => a[4] - b[4] || (a[5] || 0) - (b[5] || 0));
  };
  if (pStore === 'my') l = favs.map((f, i) => [f.title, 'my:' + i]).filter(([n]) => hit(n, ''));
  else if (pStore) l = (storeOf(pStore)?.items || []).map((x, i) => [x[0], `${pStore}:${i}`, x[1]]).filter(x => (pg < 0 || x[2] === pg) && hit(x[0], ''));
  else if (ks.length) {
    find();
    if (!l.length) find(true); // 沒有菜名對得上，才用類型名稱的其他詞（合菜、麵包店）帶出整類
    // 店名中間有空格（Mister Donut），或店名和菜名連著打（薩莉亞義大利麵）：整串去掉空格再認一次店名
    if (!l.length) {
      const all = ks.join(''), b = types().flatMap(s => s.brands).map(norm).filter(b => b.length > 1 && (all.startsWith(b) || b.startsWith(all))).sort((x, y) => y.length - x.length)[0];
      if (b) { ks = all.length > b.length ? [b, all.slice(b.length)] : [all]; find(); }
    }
  }
  const near = pStore ? [] : types().map(s => [s, ks.map(k => brandOf(s, k)).find(Boolean)]).filter(x => x[1]);
  if ($('#pbrowse')) $('#pbrowse').hidden = !!ks.length;
  const s0 = storeOf(pStore), had = l.length, want = ['kcal', 'sugar', 'protein'].filter(isSet); let blank = 0;
  const all = l;
  if (want.length || flt.sort) {
    const v = new Map(l.map(x => [x, nutOf(x[1])]));
    l = l.filter(x => { const n = v.get(x); const ok = want.filter(k => !none(n[k])).every(k => { const x = k === 'kcal' ? Math.round(n[k]) : +n[k].toFixed(1); return k === 'protein' ? x >= flt[k] : x <= flt[k]; }); if (ok && want.some(k => none(n[k]))) { blank++; return false; } return ok; }); // 用畫面上看到的數字比
    if (flt.sort) { const k = flt.sort === 'most' ? 'kcal' : flt.sort, d = SORTS[flt.sort][1]; l.sort((a, b) => { const x = v.get(a)[k], y = v.get(b)[k]; return none(x) - none(y) || (x - y) * d || 0; }); }
  }
  drawBar((pStore || ks.length) && had ? fltBar(s0, all, l.length) : '');
  const lack = blank ? `有 ${blank} 項沒標${want.filter(k => k !== 'kcal').map(k => k === 'sugar' ? '糖' : '蛋白質').join('或')}，不知道符不符合，沒有列出來。` : '';
  const note = near.map(([s, b]) => `<a class="warn" style="display:block;margin-top:12px" href="#/pick/${s.id}"><b>沒有「${esc(b)}」店家的數字</b>下面是一般${esc(s.zh)}的估計值，點這裡看整類。</a>`).join('');
  box.innerHTML = !pStore && !ks.length ? '' : l.length ? `${note}<p class="mute" style="margin:12px 0 8px">${want.length ? `符合 ${l.length} 項（全部 ${had} 項）。${lack}` : `${l.length} 項。`}${s0?.sw ? `${myLv() ? `熱量照你習慣的「${SWEET[myLv()][0]}」估算。` : ''}點飲料，可以選甜度和加料。` : l.slice(0, pn).some(x => foodAt(x[1]).sh) ? '寫「整盤」「整份」的是整盤的熱量，點菜名可以選你吃了一半、三分之一或四分之一。' : '按 ＋ 直接記一份，按名稱可以改份量。'}</p><div class="list">${l.slice(0, pn).map(x => foodRow(x[1], x[3])).join('')}</div>${l.length > pn ? `<button class="btn sec wide" data-more style="margin-top:10px">顯示更多（還有 ${l.length - pn} 項）</button>` : ''}`
    : had ? `${note}<div class="card" style="margin-top:12px"><p>${pq.trim() ? `搜到 ${had} 項，但` : ''}沒有符合「${esc(fltText())}」的。</p><p class="mute">${lack || '放寬一點試試。'}</p><button class="btn sec wide" data-fclr style="margin-top:10px">清除篩選</button></div>`
    : pStore === 'my' && !pq ? '<p class="card mute" style="margin-top:12px">還沒有。輸入過營養標示的食物會存在這裡，下次按一下就能記。</p>' : `${note}<div class="card" style="margin-top:12px"><p>找不到「${esc(pq)}」。</p><p class="mute">${/丹丹|三商炸雞|珍煮丹|日出茶太/.test(norm(pq)) ? '這家查不到公布的熱量。可以改搜食物名稱，例如炸雞、珍珠奶茶，用一般份量的估計值。' : '換短一點的詞試試，例如只打「炒飯」「拉麵」，或看著包裝自己輸入。'}</p><button class="btn sec wide" data-label style="margin-top:10px">自己輸入</button></div>`;
}
function foodSheet(f) {
  const byG = G100(f.u), STEP = f.pcs ? 1 : f.sh ? .25 : .5, base = f.items, on = new Set(), AL = f.adds?.list || []; let x = f.ask && !byG ? 0 : 1, lv = 0;
  const all = () => ({ ...f, items: [...f.items, ...[...on].map(k => { const { size, ...it } = AL[k]; return it; })] }), addText = () => (f.sw ? `，${SWEET[lv][0]}` : '') + (on.size ? `，加${[...on].map(k => AL[k].name).join('、')}` : '');
  const setSweet = k => { lv = k; localStorage.fit_sweet = k; f.items = lv ? base.map(it => sweeten(it, SWEET[k][1])) : base; };
  if (f.sw) setSweet(+localStorage.fit_sweet || 0);
  openSheet(`${head(f.name)}<div id="fs"></div>${f.note ? `<p class="card" style="margin-top:12px">${esc(f.note)}</p>` : ''}
  ${f.s > 1 ? `<h2>吃了多少</h2><div class="chips" id="pk"><button class="chip" data-x="1" aria-pressed="false">1 份</button><button class="chip" data-x="${f.s}" aria-pressed="false">整包（${n1(f.s)} 份）</button><button class="chip" data-x="${f.s / 2}" aria-pressed="false">半包</button></div>` : ''}
  ${f.pcs ? `<h2>吃了幾${esc(f.u)}</h2><div class="chips" id="pk">${f.pcs.map(k => `<button class="chip" data-x="${k}" aria-pressed="false">${k} ${esc(f.u)}</button>`).join('')}</div>` : ''}
  ${f.sh ? `<h2>你吃了多少</h2><div class="chips" id="pk">${SHARE(f.u).map(([k, z]) => `<button class="chip" data-x="${k}" aria-pressed="false">${esc(z)}</button>`).join('')}</div><p class="mute" style="margin-top:8px">幾個人分著吃，就選自己大約吃掉的部分。</p>` : ''}
  ${f.sw ? `<h2>甜度</h2><div class="chips" id="sw">${SWEET.map(([z], k) => `<button class="chip" data-k="${k}" aria-pressed="${k === lv}">${z}</button>`).join('')}</div><p class="mute" id="swn" style="margin-top:8px"></p>` : ''}
  ${AL.length ? `<h2>加料</h2><div class="chips" id="ad">${AL.map((a, k) => `<button class="chip" data-k="${k}" aria-pressed="false">${esc(a.name)}${a.size && !sizeOf(f.name) ? `（${esc(a.size)}）` : ''}<span class="mute">&nbsp;+${nf(a.kcal)}</span></button>`).join('')}</div><p class="mute" id="adn" style="margin-top:8px"></p>` : ''}
  ${byG ? '' : `<h2>${f.pcs || f.sh ? '或自己調' : '份數'}</h2><div class="step"><button class="btn sec" data-d="-${STEP}" aria-label="${f.pcs ? '減一' + esc(f.u) : '減少'}">−</button><span class="num" id="sx"></span><button class="btn sec" data-d="${STEP}" aria-label="${f.pcs ? '加一' + esc(f.u) : '增加'}">＋</button><span class="mute">${esc(f.u)}</span></div>`}
  ${f.w ? `<label class="f" style="margin-top:14px">${byG ? '吃了幾克' : '或直接輸入重量（克／毫升）'}<input id="fg2" type="number" inputmode="decimal" min="0"></label>` : ''}
  ${f.est ? `<div class="warn" style="margin-top:12px"><b>這是一般份量的估計值</b>${esc(f.est)}</div>` : ''}
  <p class="mute" style="margin-top:12px">${esc(f.src)}</p>
  <div class="foot">${f.fav ? '<button class="btn sec danger" id="fdel">刪除</button>' : '<button class="btn sec" id="ffav">加到我的食品</button>'}<button class="btn" id="fgo">記到${dayLabel(curDay)}</button></div>`);
  const shareText = () => f.sh && SHARE(f.u).find(([k]) => Math.abs(k - x) < .001)?.[1] || '';
  const draw = from => {
    const s = sum(scale(all().items, x || 1));
    $('#fs').innerHTML = `<div class="sum">${NUT.map(([k, z, u]) => `<div><span class="num ${s.u[k] ? 'sm' : ''}">${show(s, k)}</span>${z}（${u}）</div>`).join('')}</div><p class="mute" style="margin-top:6px;text-align:center">${x ? byG ? `${n1(x * 100)} 克` : `${f.sh ? shareText() || `${n1(x)} ${esc(f.u)}` : `${n1(x)} ${esc(f.u)}`}${f.w ? `，約 ${n0(f.w * x)} 克／毫升` : ''}` : `以上是${f.sh ? '整' + esc(f.u) : ` 1 ${f.pcs ? esc(f.u) : '份'}`}。先選你吃了多少`}</p>`;
    if (f.sw) { $('#swn').textContent = lv ? '店家只標全糖，這是扣掉減少的糖後的估計值' : '店家標示的全糖數字'; $$('#sw .chip').forEach(c => c.setAttribute('aria-pressed', +c.dataset.k === lv)); }
    if (AL.length) {
      const dup = AL.filter(a => f.name.includes(a.name)).map(a => a.name);
      $('#adn').textContent = `${dup.length ? `這杯的熱量已經含${dup.join('、')}，再點就是多加一份。` : ''}${f.adds.own ? '數字是店家標示的一份。' : '這家沒有公布配料的熱量，這裡用一般份量估計。'}`;
      $$('#ad .chip').forEach(c => c.setAttribute('aria-pressed', on.has(+c.dataset.k)));
    }
    if ($('#sx')) $('#sx').textContent = x ? Math.round(x * 100) / 100 : '—';
    if ($('#fg2') && from !== 'g') $('#fg2').value = x ? n0(f.w * x) : '';
    $$('#pk .chip').forEach(c => c.setAttribute('aria-pressed', Math.abs(+c.dataset.x - x) < .001));
  };
  draw();
  $('.step', sheet)?.addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b) { x = Math.max(STEP, Math.round((x + +b.dataset.d) / STEP) * STEP); draw(); } });
  if (f.sw) $('#sw').onclick = e => { const b = e.target.closest('.chip'); if (b) { setSweet(+b.dataset.k); draw(); } };
  if (AL.length) $('#ad').onclick = e => { const b = e.target.closest('.chip'); if (b) { const k = +b.dataset.k; on.has(k) ? on.delete(k) : on.add(k); draw(); } };
  if ($('#pk')) $('#pk').onclick = e => { const b = e.target.closest('.chip'); if (b) { x = +b.dataset.x; draw(); } };
  if ($('#fg2')) $('#fg2').oninput = e => { x = Math.max(0, +e.target.value || 0) / f.w; draw('g'); };
  $('#fgo').onclick = () => { if (!x) return toast('先選吃了多少'); logFood(all(), x, addText() + (byG ? ` ${n0(x * 100)} 克` : f.pcs ? ` ${Math.round(x * 100) / 100} ${f.u}` : x === 1 ? '' : shareText() ? `（吃${shareText()}）` : ` ×${Math.round(x * 100) / 100}`)); };
  if ($('#ffav')) $('#ffav').onclick = async () => { if ((f.pcs || f.sh) && !x) return toast('先選吃了多少'); await db.put('favs', { id: uid(), title: f.name + addText() + (byG ? ' 100 克' : f.pcs ? ` ${Math.round(x * 100) / 100} ${f.u}` : f.sh && x !== 1 ? shareText() ? `（吃${shareText()}）` : ` ×${Math.round(x * 100) / 100}` : ''), items: f.pcs || f.sh ? scale(all().items, x) : all().items, s: f.s > 1 ? f.s : 0, mode: 'pick' }); toast('已加到我的食品'); };
  if ($('#fdel')) $('#fdel').onclick = async () => { if (confirm(`從我的食品刪除「${f.name}」？以前的紀錄不會受影響。`)) { await db.del('favs', f.fav.id); closeSheet(true); render(); } };
}

/* ── 營養標示 ── */
// iPhone 的「掃描文字」會把標示變成一串字，這裡把數字挑出來。挑不到的留空給人填
function parseLabel(t) {
  const L = t.replace(/[Ａ-Ｚａ-ｚ０-９．]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/,(?=\d{3})/g, '').replace(/(熱量|蛋白[質质]|(?:飽和|反式)?脂肪|碳水化合物|膳食纖維|鈉|(?<=[\s\d克])糖)/g, '\n$1').split(/\n+/).map(s => s.trim()).filter(Boolean), o = {};
  const num = '(\\d+(?:\\.\\d+)?)', find = (re, unit) => { const i = L.findIndex(s => re.test(s)); if (i < 0) return null; const at = (L[i].replace(re, ' ') + ' ' + (/\d/.test(L[i]) ? '' : L[i + 1] && /^\d/.test(L[i + 1]) ? L[i + 1] : '')).match(new RegExp(num + '\\s*(?:' + unit + ')', 'i')); return at ? +at[1] : null; };
  const g = '公克|克|g(?![a-z])';
  Object.assign(o, { kcal: find(/熱量/, '大卡|kcal|千卡'), protein: find(/蛋白[質质]/, g), fat: find(/^[^飽和反式]*脂肪/, g), carbs: find(/碳水化合物/, g), sugar: find(/^[^\u4e00-\u9fff]*糖/, g) });
  const all = L.join(' '), sg = all.match(new RegExp('每一?份量?\\s*[:：]?\\s*' + num + '\\s*(?:公克|克|毫升|g|ml)', 'i')), sv = all.match(new RegExp('含\\s*' + num + '\\s*份'));
  if (sg) o.grams = +sg[1]; if (sv) o.serv = +sv[1];
  return o;
}
function labelSheet() {
  let basis = 'serv', eat = '', thumbPic = null;
  const numIn = (id, zh, ph = '') => `<label class="f">${zh}<input id="${id}" type="number" inputmode="decimal" min="0" step="any" placeholder="${ph}"></label>`;
  openSheet(`${head('輸入營養標示')}<div id="lpic"></div><button class="btn sec wide" id="lcam">${camIcon}拍標示，對著照片打</button><p class="mute" style="margin:6px 0 12px">照片只留在手機。</p>
  <label class="f">食物名稱<input id="ln" placeholder="例如：義美小泡芙"></label>
  <details class="card" style="margin-bottom:12px"><summary>不想打數字？用 iPhone 掃描文字</summary><p class="mute" style="margin:8px 0">點下面的框，再點一次，選「掃描文字」（有些版本在「自動填寫」裡），對準標示按「插入」。數字會自動填好，請對一下。</p><textarea id="lt" aria-label="標示文字"></textarea></details>
  <h3>標示上的數字是</h3>${`<div class="chips" id="lb"><button class="chip" data-b="serv" aria-pressed="true">每份</button><button class="chip" data-b="g100" aria-pressed="false">每 100 克／毫升</button></div>`}
  <div class="two" style="margin-top:12px">${numIn('l_kcal', '熱量（大卡）')}${numIn('l_protein', '蛋白質（克）')}${numIn('l_carbs', '碳水化合物（克）')}${numIn('l_sugar', '糖（克）')}${numIn('l_fat', '脂肪（克，可不填）')}${numIn('l_grams', '每份幾克／毫升')}</div>
  <span id="lsv">${numIn('l_serv', '本包裝含幾份', '1')}</span>
  <h3>我吃了</h3><div class="chips" id="le"></div><div id="lx"></div><p id="lsum" class="card" style="margin-top:12px"></p>
  <div class="foot"><button class="btn wide" id="lgo">儲存</button></div>`, '還沒存，要關掉嗎？');
  const V = id => { const v = $('#l_' + id).value; return v === '' ? null : Math.max(0, +v); };
  const eats = () => basis === 'serv' ? [['1', '1 份'], ['all', '整包'], ['n', '自己填份數']] : [['all', '整包'], ['g', '自己填克數']];
  // 回傳吃了「標示單位」的幾倍
  const mult = () => {
    const packs = V('serv') || 1, own = +($('#lown')?.value || 0);
    if (basis === 'serv') return eat === '1' ? 1 : eat === 'all' ? packs : eat === 'n' ? own : 0;
    return eat === 'g' ? own / 100 : eat === 'all' ? (V('grams') || 0) * packs / 100 : 0;
  };
  const drawEat = () => { $('#le').innerHTML = eats().map(([k, z]) => `<button class="chip" data-e="${k}" aria-pressed="${eat === k}">${z}</button>`).join(''); $('#lx').innerHTML = eat === 'n' || eat === 'g' ? `<label class="f" style="margin-top:10px">${eat === 'n' ? '幾份' : '幾克／毫升'}<input id="lown" type="number" inputmode="decimal" min="0" step="any"></label>` : ''; };
  const drawSum = () => {
    const k = V('kcal'), m = mult(), e = 4 * (V('protein') || 0) + 4 * (V('carbs') || 0) + 9 * (V('fat') || 0), full3 = ['protein', 'carbs', 'fat'].every(f => V(f) !== null);
    $('#lsum').innerHTML = k === null ? '先填熱量' : !m ? '選你吃了多少' : `我吃的 = <b>${nf(k * m)} 大卡</b>${['protein', 'carbs', 'sugar'].map((f, i) => V(f) === null ? '' : `・${['蛋白質', '碳水', '糖'][i]} ${n1(V(f) * m)}`).join('')}${full3 && k > 20 && Math.abs(e / k - 1) > .3 ? `<br><span class="pend">照營養素算大約 ${n0(e)} 大卡，和你填的 ${n0(k)} 差很多，再對一下數字</span>` : ''}`;
  };
  drawEat(); drawSum();
  sheet.querySelector('.sheet').oninput = e => {
    if (e.target.id === 'lt') { const o = parseLabel(e.target.value); let n = 0; for (const [k, v] of Object.entries(o)) if (v !== null && v !== undefined) { $('#l_' + k).value = v; n++; } if (n) toast(`填好 ${n} 格，請對一下標示`); else if (e.target.value.length > 15) toast('沒有認出數字，請自己填'); }
    drawSum();
  };
  $('#lb').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; basis = b.dataset.b; eat = ''; $$('.chip', $('#lb')).forEach(c => c.setAttribute('aria-pressed', c === b)); drawEat(); drawSum(); };
  $('#le').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; eat = b.dataset.e; drawEat(); drawSum(); $('#lown')?.focus(); };
  $('#lcam').onclick = async () => { const f = await pick('#cam'); if (!f) return; try { const big = await shrink(f, 1600, .8); thumbPic = await shrink(f, 360, .7); $('#lpic').innerHTML = `<img class="label" src="${big}" alt="營養標示照片">`; $('#lcam').textContent = '重拍'; } catch (x) { toast(x.message); } };
  $('#lgo').onclick = async () => {
    const title = $('#ln').value.trim(), m = mult();
    if (!title) return toast('先填食物名稱'); if (V('kcal') === null) return toast('先填熱量');
    if (V('sugar') !== null && V('carbs') !== null && V('sugar') > V('carbs')) return toast('糖不會比碳水化合物多，請再對一下標示');
    if (basis === 'g100' && eat === 'all' && !V('grams')) return toast('要算整包，請填每份幾克');
    if (!m) return toast('先選你吃了多少');
    const g = basis === 'serv' ? V('grams') || 0 : 100, item = { name: title, grams: g, ...Object.fromEntries(FIELDS.map(f => [f, V(f)])) }, src = '你照包裝標示輸入的';
    const packs = V('serv') || 1;
    try { await db.put('favs', basis === 'serv' ? { id: uid(), title, items: [item], s: packs > 1 ? packs : 0, thumb: thumbPic, mode: 'label' } : { id: uid(), title: `${title}（${n0(m * 100)} 克）`, items: scale([item], m), thumb: thumbPic, mode: 'label' }); } catch (e) { return toast('存不進手機：' + e.message); }
    await saveMeal(newDraft('label', { title, items: scale([item], m), thumb: thumbPic, src }));
  };
}

/* ── 紀錄 ── */
// 週：一頁 7 天，從今天往回排。月：月曆。logAt 是這一頁裡的某一天（週是最後一天），null＝最新一頁；logSel 是打開的那天
let logBy = 'week', logKey = 'kcal', logAt = null, logSel = dayStr();
const noon = d => new Date(d + 'T12:00'), gap = (a, b) => Math.round((noon(b) - noon(a)) / 864e5), WD = '日一二三四五六';
const md = d => `${+d.slice(5, 7)}/${+d.slice(8)}`, wd = d => WD[noon(d).getDay()], monthOf = (d, n) => dayStr(new Date(+d.slice(0, 4), +d.slice(5, 7) - 1 + n, 1));
const logSpan = () => { const at = logAt || dayStr(); return logBy === 'week' ? [addDays(at, -6), at] : [monthOf(at, 0), addDays(monthOf(at, 1), -1)]; };
function logGo(d) { // 翻到有 d 的那一頁，並打開那天
  const now = dayStr(); logSel = d;
  logAt = logBy === 'week' ? addDays(now, -7 * Math.floor(gap(d, now) / 7)) : d;
  if (logBy === 'week' ? logAt >= now : logAt.slice(0, 7) >= now.slice(0, 7)) logAt = null;
}
function logTurn(n) {
  const now = dayStr(), at = logAt || now; logSel = null;
  logAt = logBy === 'week' ? addDays(at, 7 * n) : monthOf(at, n);
  if (logBy === 'week' ? logAt >= now : logAt.slice(0, 7) >= now.slice(0, 7)) logAt = null;
}
const leftText = x => { const l = n0(x.can - x.t.kcal); return l < 0 ? `<span class="over-note">超過 ${nf(-l)}</span>` : `<span class="mute">${x.d === dayStr() ? '還有' : '少吃'} ${nf(l)}</span>`; };
const dayRow = (x, open, fixed) => {
  const ex = burn(x.mv), tag = fixed ? 'div' : 'button', run = [ex ? `運動 ${nf(ex)}` : '', x.pl.length ? `健身 ${x.pl.length} 項` : ''].filter(Boolean).join('・');
  return `<section class="dayr${open ? ' open' : ''}"><${tag} class="dh" ${fixed ? '' : `data-sel="${x.d}" aria-expanded="${open}"`}><span class="grow"><b>${md(x.d)} ${x.d === dayStr() ? '今天' : '週' + wd(x.d)}</b> ${x.ms.length ? leftText(x) : `<span class="mute">${run ? `沒記飲食・${run}` : '沒有紀錄'}</span>`}${x.ms.length && open ? `<span class="mute dn">蛋白質 ${show(x.t, 'protein')}・碳水 ${show(x.t, 'carbs')}・糖 ${show(x.t, 'sugar')} 克</span><span class="mute dn">可以吃 ${nf(x.can)}${ex ? `，含運動 ${nf(ex)}` : ''}${x.pl.length ? `・健身 ${x.pl.length} 項` : ''}</span>` : ''}</span>${x.ms.length ? `<span class="num">${nf(x.t.kcal)}</span>` : ''}${fixed ? '' : '<span class="chev" aria-hidden="true">›</span>'}</${tag}>
  ${open ? `<div class="db">${x.ms.map(mealRow).join('')}${x.mv.map(moveRow).join('')}${x.pl.map(planRow).join('')}<div class="two"><button class="btn sec" data-addfood="${x.d}">＋ 記食物</button><button class="btn sec" data-addmove="${x.d}">＋ 記運動</button></div></div>` : ''}</section>`;
};
async function vLog() {
  const now = dayStr(), [a, z] = logSpan(), week = logBy === 'week', kc = logKey === 'kcal', [, zh, u] = NUT.find(n => n[0] === logKey), eat = {}, run = {}, gy = {};
  for (const m of await db.range(a, z)) (eat[m.date] ??= []).push(m);
  for (const m of await moves(a, z)) (run[m.date] ??= []).push(m);
  for (const p of await plans(a, z)) (gy[p.date] ??= []).push(p);
  const D = Array.from({ length: gap(a, z) + 1 }, (_, i) => { const d = addDays(a, i), ms = (eat[d] || []).sort((p, q) => p.time < q.time ? -1 : 1), mv = run[d] || [], t = total(ms), can = baseKcal() + burn(mv); return { d, ms, mv, pl: gy[d] || [], t, can, v: t[logKey], goal: kc ? can : cfg.goal[logKey] }; });
  // 今天還沒過完、整天都沒公布這項的，不算進平均
  const blank = x => x.t.u[logKey] && !x.v, val = x => x.ms.length ? blank(x) ? '?' : nf(x.v) : '–', done = D.filter(x => x.ms.length && x.d < now && !blank(x)), tod = D.find(x => x.d === now && x.ms.length), n = done.length, mean = f => done.reduce((p, x) => p + f(x), 0) / n, over = x => logKey !== 'protein' && x.v > x.goal;
  const g = cfg.goal[logKey], runs = D.reduce((p, x) => p + x.mv.length, 0), hit = done.filter(x => logKey === 'protein' ? x.v >= x.goal : x.v > x.goal).length;
  const note = [n ? logKey === 'protein' ? `${hit} 天達標` : hit ? `${hit} 天超過` : '沒有超過' : '', runs ? `運動 ${runs} 次` : ''].filter(Boolean).join('・');
  const sumUp = n || tod ? `<p class="avg">${n ? `${tod ? '今天以前記了' : '記了'} ${n} 天，平均一天` : '今天到目前為止'}<br><span class="num">${n ? nf(mean(x => x.v)) : val(tod)}</span> ${u}${note ? `，${note}` : ''}</p>${D.some(x => x.t.u[logKey]) ? '<p class="mute">有些食物沒公布這項，實際會更多</p>' : ''}` : '<p class="mute" style="margin-top:12px">這段時間還沒有飲食紀錄，點任何一天都可以補記。</p>';
  if (!week && !D.some(x => x.d === logSel)) logSel = D.filter(x => x.d <= now && (x.ms.length || x.mv.length || x.pl.length)).pop()?.d || (logAt ? null : now);
  const say = x => `${dayLabel(x.d)} ${x.ms.length ? `${zh} ${nf(x.v)} ${u}${over(x) ? '，超過了' : ''}` : '沒有飲食紀錄'}${x.mv.length || x.pl.length ? '，有運動' : ''}`, max = Math.max(...D.map(x => Math.max(x.v, x.goal))) * 1.12, H = v => v / max * 100;
  // 長條是吃掉的，超過的部分紅色。數字寫在長條上面；快碰到虛線時改寫到虛線上面
  const bar = x => { const o = over(x), v = H(x.v), g = H(x.goal), at = v < g - 13 ? v : Math.max(v, g); return `${o ? `<s style="height:${v}%"></s>` : ''}<i style="height:${o ? g : v}%"></i><u style="bottom:${g}%"></u><span class="num${o ? ' over' : ''}" style="bottom:calc(${at}% + 3px)">${val(x)}</span>`; };
  const chart = week ? `<div class="bars">${D.map(x => `<button data-sel="${x.d}" aria-pressed="${x.d === logSel}" aria-label="${say(x)}"><span class="bx">${bar(x)}</span>${x.d === now ? '今天' : '週' + wd(x.d)}<br>${+x.d.slice(8)}</button>`).join('')}</div><p class="mute key">${kc ? '虛線是那天可以吃的量，含運動。紅色是超過的部分' : logKey === 'protein' ? `虛線是目標 ${nf(g)} 克，到了就達標` : `虛線是目標 ${nf(g)} 克，紅色是超過的部分`}</p>`
    : `<div class="cal">${[...WD].map(w => `<span class="ch">${w}</span>`).join('')}${'<span></span>'.repeat(noon(a).getDay())}${D.map(x => x.d > now ? `<span class="cx off">${+x.d.slice(8)}</span>` : `<button class="cx" data-sel="${x.d}" aria-pressed="${x.d === logSel}" aria-label="${say(x)}"><span class="${x.d === now ? 'now' : ''}${x.mv.length || x.pl.length ? ' ran' : ''}">${+x.d.slice(8)}</span><span class="num${over(x) ? ' over' : ''}">${x.ms.length ? val(x) : ''}</span></button>`).join('')}</div><p class="mute key">${[kc ? '紅字是超過的那幾天' : `目標 ${nf(g)} 克${logKey === 'protein' ? '' : '，紅字是超過的那幾天'}`, runs || D.some(x => x.pl.length) ? '圓點是有運動' : ''].filter(Boolean).join('・')}</p>`;
  const sel = D.find(x => x.d === logSel);
  return `<div class="top"><h1>紀錄</h1><div class="seg">${[['week', '週'], ['month', '月']].map(([k, t]) => `<button data-by="${k}" aria-pressed="${logBy === k}">${t}</button>`).join('')}</div></div>
  <div class="rg"><button class="icon" data-turn="-1" aria-label="${week ? '前 7 天' : '上個月'}">‹</button><b>${week ? `${a.slice(0, 4) === now.slice(0, 4) ? '' : a.slice(0, 4) + '/'}${md(a)} 到 ${md(z)}` : `${+a.slice(0, 4)} 年 ${+a.slice(5, 7)} 月`}</b><button class="icon" data-turn="1" aria-label="${week ? '後 7 天' : '下個月'}" ${logAt ? '' : 'disabled'}>›</button></div>
  <div class="chips scroll">${NUT.map(([k, t]) => `<button class="chip" data-key="${k}" aria-pressed="${logKey === k}">${t}</button>`).join('')}</div>
  ${sumUp}${chart}
  ${week ? `<h2>每一天</h2>${D.reverse().map(x => dayRow(x, x.d === logSel)).join('')}` : `<div style="margin-top:18px">${sel ? dayRow(sel, true, true) : '<p class="mute">點月曆上的日期，就會列出那天的紀錄。</p>'}</div>`}`;
}

/* ── 器材 ── */
let q = '';
const norm = s => s.toLowerCase().replace(/[\s\-／/（）()]/g, '');
const parts = ms => [...new Set(ms.map(m => partOf(m)?.[1]).filter(Boolean))].join('、');
const eqMuscles = e => [...new Set((e.ex || []).flatMap(x => (typeof x === 'string' ? EX[x] : x).p))];
const full = e => `${esc(e.zh)}<span class="en">${esc(e.en)}</span>`;
// 品牌真機：畫面直接用各品牌官方頻道的影片截圖。選過的品牌會記住，下次每台都先看那個牌子
const at = {}, nowBrand = id => { const l = EQ[id].brands, i = at[id] ?? l.findIndex(r => r.b === cfg.brand); return l[i < 0 ? 0 : i]; };
const shotOf = (r, x) => r.own?.[x] || r.t, ytPic = (r, q) => `https://i.ytimg.com/vi/${r.v}/${q}.jpg`;
const LOCAL = new Set(['cable-machine', 'smith-machine']); // 這幾台的真實照片比品牌截圖好認，其他都先放常見品牌的真機
const thumb = (src, spare) => src ? `<img class="pic${/^https|\/photo-/.test(src) ? ' cut' : ''}" src="${esc(src)}" alt="" loading="lazy"${spare ? ` data-spare="${esc(spare)}"` : ''}>` : '<span class="pic"></span>';
// 品牌官網的產品照：直接連官網，裁掉留白，要認的地方畫紅圈
const picOf = id => EQ[id].pic || EQ[id].brands && nowBrand(id).pic; // 沒有的話就是只有影片截圖或手機裡的圖
const sitePic = (id, cls, w, p = picOf(id)) => {
  const { src, crop: [a, b, c, d], m = [] } = p;
  return `<svg class="${cls} site" data-site="${esc(id)}" viewBox="${a} ${b} ${c - a} ${d - b}" role="img" aria-label="${esc(EQ[id].zh)}"><image href="${esc(src.replace('{w}', src.includes('lifefitness') ? 600 : src.includes('concept2') ? 640 : w))}" width="100" height="100"/>${m.map(([l, t, r, e]) => `<ellipse cx="${(l + r) / 2}" cy="${(t + e) / 2}" rx="${(r - l) / 2}" ry="${(e - t) / 2}"/>`).join('')}</svg>`;
};
const eqThumb = (id, x, spare = EQ[id].img) => {
  if (!x && picOf(id) && !myPic[id]) return sitePic(id, 'pic', 400);
  const local = spare ? 'images/' + spare : '', r = EQ[id].brands && nowBrand(id); if (x && r?.pic && shotOf(r, x) === 'pic') return sitePic(id, 'pic', 400, r.pic);
  return !x && myPic[id] ? thumb(myPic[id]) : !x && LOCAL.has(id) ? thumb(local) : r ? thumb(ytPic(r, shotOf(r, x).replace(/^(maxres|sd|hq)/, 'mq')), local) : thumb(local);
};
const exThumb = (id, e) => e.film ? eqThumb(e.film, id, e.d?.[0] || null) : thumb(e.d ? 'images/' + e.d[0] : '');
let toPics = false; document.addEventListener('click', e => { if (e.target.closest?.('[data-pics]')) toPics = true; }, true); // 「都不是？看圖找器材」直接跳到照片，不停在人體圖
document.addEventListener('error', e => { // 沒網路時抓不到真機畫面，換成手機裡的圖；沒有就留白
  const i = e.target, s = i.closest?.('svg.site'), big = i.closest?.('.teach svg');
  if ((s || big) && 'caches' in window && navigator.onLine && !i.dataset.again) { // 留到壞掉的檔案就丟掉，重抓一次
    i.dataset.again = 1; const u = i.getAttribute('href'); return caches.open('photos-1').then(c => c.delete(u)).catch(() => {}).then(() => { i.removeAttribute('href'); i.setAttribute('href', u); });
  }
  if (big) { // 教學頁的照片：放大圖拿掉，剩文字；大圖換成一句話
    const p = big.closest('.pic'), st = big.closest('.st'); if (p) return p.outerHTML = '<p class="card mute" style="margin:12px 0">現在抓不到官網照片，先照下面的文字和圖做。有網路時打開一次，照片就會留在手機裡。</p>';
    big.remove(); return st?.classList.add('np');
  }
  if (s) { const f = EQ[s.dataset.site].img; return s.outerHTML = thumb(f ? 'images/' + f : ''); } // 官網照片連不到：有手機裡的圖就換上
  if (!i.matches?.('img.cut')) return;
  if (i.dataset.spare) { i.src = i.dataset.spare; i.classList.remove('cut'); } else i.replaceWith(Object.assign(document.createElement('span'), { className: 'pic' }));
}, true);
// 動作 → 練哪一段（上胸、後肩…）。用做法分的部位（大腿前側）不算
const AX = {}; for (const a of Object.values(AREAS)) if (!a.move) for (const i of a.list) for (const x of i.ex) if (!(AX[x] ??= []).includes(i.full)) AX[x].push(i.full);
const ALSO = { glutes: '屁股、下臀', abductors: '屁股、臀小肌' }, words = m => M[m] + partOf(m)[1] + (ALSO[m] || ''); // 只給搜尋用的說法
const areaNames = x => (AX[x] || []).join('、');
function eqDoes(e) { // 這台練哪裡：寫到哪一段；整個部位都練得到就只寫部位，太多就全部縮成部位
  const out = PARTS.flatMap(([id, zh, ms]) => {
    const own = e.ex.filter(x => EX[x].p.some(m => ms.includes(m))), a = AREAS[id]; if (!own.length) return [];
    const hit = a && !a.move ? a.list.filter(i => own.some(x => i.ex.includes(x))) : []; return !hit.length || hit.length === a.list.length ? [zh] : [...new Set(hit.map(i => i.full))];
  });
  return out.length > 4 ? parts(eqMuscles(e)) : out.join('、');
}
const eqRow = (id, e, doing) => `<a href="#/eq/${id}">${eqThumb(id)}<span><b>${full(e)}</b><span class="mute">${doing || `練${eqDoes(e)}`}${e.brands?.[0].pic ? '・' + e.brands.map(b => b.b).join('、') : ''}${mine.has(id) ? '・★ 我的健身房' : ''}</span></span></a>`;
const exRow = (id, note) => { const e = EX[id]; return `<a href="#/ex/${id}">${exThumb(id, e)}<span><b>${full(e)}</b><span class="mute">${note || esc(e.eq.map(i => EQ[i].zh).slice(0, 3).join('、'))}</span></span><span class="go">›</span></a>`; };
// 搜尋：叫法不用一字不差。先比名稱（越像排越前面），再列練那個部位的器材；都沒有就給最接近的
const SAY = [[/坐式|座式|座姿/g, '坐姿'], [/躺式|躺姿/g, '臥式'], [/坐著/g, '坐姿'], [/台|的/g, ''], [/机/g, '機'], [/健身車車/g, '健身車']];
const GEN = /(訓練機|訓練器|機器|器材|器械|機台|訓練|機|架|器|椅)$/, core = s => { const c = s.replace(GEN, ''); return c.length > 1 ? c : s; };
const clean = s => SAY.reduce((t, [a, b]) => t.replace(a, b), norm(s)), latin = s => /^[\x00-\x7f]+$/.test(s), wordsOf = s => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map(w => w.length > 3 ? w.replace(/([^s])s$/, '$1') : w);
const near = (a, b) => { if (a === b) return true; if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false; let i = 0, x = a.length - 1, y = b.length - 1; while (i < a.length && a[i] === b[i]) i++; while (x >= i && y >= i && a[x] === b[y]) x--, y--; return x - i < 1 && y - i < 1 || x - i === 1 && y - i === 1 && a[i] === b[i + 1] && a[i + 1] === b[i]; }; // 打錯、漏打或對調一個字母
function like(q, name) { // 0-100，越大越像
  if (latin(q)) {
    if (!/[a-z]/i.test(name)) return 0;
    const a = wordsOf(q), b = wordsOf(name); if (!a.length) return 0;
    if (norm(q) === norm(name) || a.join() === b.join()) return 100;
    if (a.every(w => b.some(v => v === w))) return 86 - Math.min(9, b.length - a.length);
    if (a.every(w => b.some(v => w.length > 1 && v.startsWith(w))) || norm(q).length > 3 && norm(name).startsWith(norm(q))) return 76 - Math.min(9, b.length - a.length);
    return a.every(w => b.some(v => near(w, v))) ? 60 : 0;
  }
  const k = clean(q), n = clean(name), kc = core(k), nc = core(n);
  if (k === n) return 100; if (kc === nc) return 95;
  if (n.startsWith(kc)) return 84; if (n.includes(kc)) return 78;
  if (nc.length > 1 && !latin(nc) && k.includes(nc)) return 70;
  const cs = [...new Set(kc)]; return cs.length > 1 && cs.every(c => n.includes(c)) ? 64 : 0;
}
const best = (q, zh, more) => Math.max(...zh.split('／').map((z, i) => { const n = like(q, z.replace(/（.*?）/g, '')); return n && !i ? n + 3 : n; }), like(q, zh), ...more.map(m => like(q, m)), 0); // 正式名稱比別名優先一點
const bits = (q, names) => { const cs = [...new Set(core(clean(q)))]; return Math.max(...names.map(n => { const t = clean(n); return cs.filter(c => t.includes(c)).length / cs.length; })); };
// 部位的說法 → 哪些動作算練到
const ZONES = [['胸|胸部|胸肌|胸大肌|chest', '胸', x => partOf(EX[x].p[0])?.[0] === 'chest'], ['背|背部|背肌|後背|back', '背', x => EX[x].p.some(m => /lats|midback|lowback|traps/.test(m))], ['背闊肌|背闊|lats', '背闊肌', x => EX[x].p.includes('lats')], ['下背|腰|腰部|後腰|lowerback', '下背', x => EX[x].p.includes('lowback')], ['斜方肌|斜方|traps', '斜方肌', x => EX[x].p.includes('traps')],
  ['肩|肩膀|肩部|三角肌|shoulder|shoulders', '肩膀', x => EX[x].p.some(m => /delt|rotator/.test(m))], ['手臂|手|arm|arms', '手臂', x => EX[x].p.some(m => /biceps|triceps|forearm/.test(m))], ['二頭|二頭肌|biceps|bicep', '二頭', x => EX[x].p.includes('biceps')], ['三頭|三頭肌|掰掰袖|蝴蝶袖|triceps|tricep', '三頭', x => EX[x].p.includes('triceps')], ['前臂|手腕|forearm', '前臂', x => EX[x].p.includes('forearm')],
  ['腿|腿部|下半身|大腿|leg|legs', '腿', x => EX[x].p.some(m => /quads|hams|adductors|abductors/.test(m))], ['大腿前側|股四頭|股四頭肌|quads|quad', '大腿前側', x => EX[x].p.includes('quads')], ['大腿後側|腿後|腿後側|腿後肌|hamstring|hams', '大腿後側', x => EX[x].p.includes('hams')], ['大腿內側|內收肌|innerthigh', '大腿內側', x => EX[x].p.includes('adductors')], ['大腿外側|外展肌|outerthigh', '大腿外側', x => EX[x].p.includes('abductors')], ['臀|臀部|屁股|臀大肌|翹臀|glute|glutes|butt', '臀', x => EX[x].p.some(m => /glutes|abductors/.test(m))], ['小腿|小腿肌|calf|calves', '小腿', x => EX[x].p.includes('calves')], ['小腿前側|脛前肌|脛骨前肌|shin|tibialis', '小腿前側', x => EX[x].p.includes('shin')], ['脖子|頸部|頸|neck', '脖子', x => EX[x].p.includes('neck')],
  ['腹|腹部|腹肌|肚子|小腹|核心|六塊肌|abs|core|abdominal', '腹部', x => EX[x].p.some(m => /abs|obliques/.test(m))], ['側腹|腹斜肌|腰側|人魚線|obliques', '側腹', x => EX[x].p.includes('obliques')], ['有氧|心肺|燃脂|cardio', '心肺', x => EX[x].p.includes('heart')]].map(([w, zh, f]) => [w.split('|'), zh, f]);
for (const a of Object.values(AREAS)) if (!a.move) for (const i of a.list) if (!ZONES.some(z => z[0].includes(i.full))) ZONES.push([[...new Set([i.full, i.full + '肌'])], i.full, x => i.ex.includes(x)]);
const zoneOf = q => { const k = norm(q).replace(/^(練|鍛鍊)/, ''), c = k.replace(/(訓練機|機器|器材|器械|訓練|運動|機|的)+$/, ''); return ZONES.find(z => z[0].includes(k) || z[0].includes(c)); };
const FIXED = i => /^(machine|plate|cable)$/.test(EQ[i].kind || 'machine'), share = (i, f) => EQ[i].ex.filter(f).length / EQ[i].ex.length; // 專練那裡的固定器械排前面
const BRAND = [[/hammer\s*strength|\bhammer\b|\bhs\b|悍馬/i, 'Hammer Strength'], [/\bmatrix\b/i, 'Matrix'], [/\bhoist\b/i, 'HOIST']]; // 「HOIST leg press」：先認出牌子，再找那個牌子的機器
const COMBO = new Set(['chest-back-plate', 'squat-high-pull-plate', 'squat-lunge-plate', 'hack-deadlift-shrug', 'glute-ham-plate', 'ab-oblique-plate']), later = i => EQ[i].kind === 'plate'; // 機器上印的英文名一字不差的排最前面； 一台做好幾種動作的，排在專做那個動作的後面；同樣像的時候，插銷的排在掛片的前面
function find(q) {
  const [re, b] = BRAND.find(x => x[0].test(q)) || [];
  if (b) {
    const has = i => EQ[i].brands?.some(r => r.b === b), k = q.replace(re, ' ').replace(/^[\s・的]+|[\s・的]+$/g, ''); if (!k) return { eqs: Object.keys(EQ).filter(has), exs: [], part: [], almost: [], b };
    const r = find(k), on = r.eqs.filter(has), pt = r.part.filter(has); return on.length || pt.length ? { ...r, eqs: on, part: pt, exs: r.exs.filter(x => EX[x].eq.some(has)), b } : { ...r, none: b };
  }
  const E = Object.entries(EQ).map(([i, e]) => [i, best(q, e.zh, [e.en, ...(e.alias || []), ...(e.find || [])])]).map(([i, n]) => [i, COMBO.has(i) && !latin(q) && norm(q) !== norm(EQ[i].zh) ? Math.max(0, n - 30) : n]).map(([i, n]) => [i, n && EQ[i].brands?.some(r => r.en && norm(r.en) === norm(q)) ? n + 9 : n]), X = Object.keys(EX).map(i => [i, best(q, EX[i].zh, [EX[i].en])]);
  const zone = zoneOf(q), cut = l => { const t = Math.max(0, ...l.map(x => x[1])); return l.filter(x => x[1] > 0 && (t < 95 || x[1] >= 70)).sort((a, b) => b[1] - a[1]); };
  let eqs = cut(E).sort((a, b) => b[1] - a[1] || later(a[0]) - later(b[0])).map(x => x[0]), exs = cut(X).map(x => x[0]), part = [], almost = [];
  if (zone) { eqs = eqs.filter(i => EQ[i].ex.some(zone[2])); part = Object.keys(EQ).filter(i => !eqs.includes(i) && EQ[i].ex.some(zone[2])).sort((a, b) => FIXED(b) - FIXED(a) || share(b, zone[2]) - share(a, zone[2]) || later(a) - later(b) || BYFIX(a, b)); }
  if (!eqs.length && !exs.length && !part.length && !latin(q)) almost = Object.entries(EQ).map(([i, e]) => [i, bits(q, [e.zh, ...(e.alias || []), ...(e.find || [])])]).filter(x => x[1] >= .5).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]);
  return { eqs, exs, part, almost, zone };
}
let qAll = false;
function results() {
  if (!norm(q)) return '';
  const { eqs, exs, part, almost, zone, b, none } = find(q); for (const i of [...eqs, ...part]) { const l = EQ[i].brands || [], k = b ? l.findIndex(r => r.b === b) : l.findIndex(r => r.en && norm(r.en) === norm(q)); if (k >= 0 && (b || l.filter(r => r.en && norm(r.en) === norm(q)).length === 1)) at[i] = k; } // 照片直接換成要找的那個牌子
  const rows = l => `<div class="list">${l.map(i => eqRow(i, EQ[i])).join('')}</div>`, xs = qAll ? exs : exs.slice(0, 5);
  return `${none ? `<p class="mute" style="margin-top:14px">清單裡沒有 ${none} 的這一台，先列其他牌子的：</p>` : ''}${eqs.length ? `<h2>器材（${eqs.length}）</h2>${rows(eqs)}` : ''}${part.length ? `<h2>${eqs.length ? '其他' : ''}練${zone[1]}的器材（${part.length}）</h2>${rows(part)}` : ''}${almost.length ? `<p class="mute" style="margin-top:14px">沒有叫「${esc(q)}」的器材，最接近的是這些：</p>${rows(almost)}` : ''}
  ${exs.length ? `<h2>動作（${exs.length}）</h2><div class="list">${xs.map(i => exRow(i)).join('')}</div>${xs.length < exs.length ? `<button class="btn sec wide" data-allex style="margin-top:12px">看全部 ${exs.length} 個動作</button>` : ''}` : ''}
  ${eqs.length + part.length + almost.length + exs.length ? '' : `<p class="card mute" style="margin-top:14px">找不到「${esc(q)}」。也可以打機器上印的英文，例如 Leg Press。</p>`}
  <a class="btn sec wide" href="#/m/all" data-pics style="margin-top:20px">都不是？看圖找器材</a>`;
}
let gKind = '';
const kindList = () => { const l = Object.entries(EQ).filter(([i, e]) => !gKind || (e.kind || 'machine') === gKind); return `<p class="mute" style="margin:10px 0">${l.length} 種</p><div class="list">${l.map(([i, e]) => eqRow(i, e)).join('')}</div>`; };
// 器材首頁和各部位是同一頁：上面選部位，中間圖和細分並排，下面列器材和動作。gAt 記得上次看的部位
let gAt = 'chest';
const BYFIX = (a, b) => /^(machine|plate|cable)$/.test(EQ[b].kind || 'machine') - /^(machine|plate|cable)$/.test(EQ[a].kind || 'machine') || EQ[a].ex.length - EQ[b].ex.length; // 固定器械排前面，專練這裡的再往前
async function vGym(id, sub) {
  const pl = await plans(dayStr());
  const my = [...mine].filter(eqOf); q = asked().trim();
  if (!id) [id, sub] = gAt.split('/'); if (!/^(all|my)$/.test(id) && !PARTS.some(p => p[0] === id)) id = 'chest'; gAt = sub ? `${id}/${sub}` : id;
  const tabs = [['all', '全部器材'], ...PARTS];
  const body = id === 'all' ? `<div class="pick zone solo bleed">${figure()}<p class="mute" style="text-align:center;margin-top:8px">直接點身體，看那裡怎麼練</p></div>
  <h2 id="pics">看圖找器材</h2><p>機器上印的是哪個牌子？選了照片會跟著換。</p><div class="chips" style="margin:8px 0 14px">${['Hammer Strength', 'Matrix', 'HOIST'].map(b => `<button class="chip" data-gymbrand="${b}" aria-pressed="${cfg.brand === b}">${b}</button>`).join('')}</div><div class="chips scroll">${[['', '全部'], ...Object.entries(KINDS)].map(([k, z]) => `<button class="chip" data-kind="${k}" aria-pressed="${k === gKind}">${z}</button>`).join('')}</div><div id="kinds">${kindList()}</div>`
    : id === 'my' ? `<h2>我的健身房（${my.length}）</h2>${my.length ? `<div class="list">${my.map(i => eqRow(i, eqOf(i))).join('')}</div>` : '<p class="card mute">還沒有選。把你健身房有的器材加進來，下次直接從這裡找。打開器材頁，點「☆ 我的健身房」就會出現在這裡。</p>'}` : partBody(id, sub);
  return `${finder(`<div class="row" style="margin:4px 0 12px"><h1 class="grow">想練哪裡</h1><a class="chip" href="#/m/my" ${id === 'my' ? 'aria-current="true"' : ''} data-replace>★ 我的健身房${my.length ? ` ${my.length}` : ''}</a></div>`, 'q', '搜尋器材、動作或部位', '搜尋器材、動作或部位', q)}
  <div id="res">${results()}</div>
  <div id="browse" ${q ? 'hidden' : ''}>${pl.length ? `<details class="today" id="plan"><summary><span><b>今天的菜單（${pl.length}）</b><span class="mute">${esc(pl.map(p => planOf(p).zh).join('、'))}</span></span></summary>${pl.map(planRow).join('')}</details>` : ''}<div class="chips scroll" id="parts" style="margin-top:12px">${tabs.map(x => `<a class="chip" href="#/m/${x[0]}" ${x[0] === id ? 'aria-current="true"' : ''} data-replace>${x[1]}</a>`).join('')}</div>${body}
  </div>`;
}
const page0 = () => { const [, p, id] = location.hash.split('/'); return p === 'pick' ? id ? '#/pick' : '#/today' : p === 'credits' ? '#/set' : '#/gym'; }; // 沒有上一頁時該回哪裡
const back = t => `<div class="top back"><button class="icon" data-back aria-label="返回">‹</button><h1>${t}</h1></div>`;
function partBody(id, sub) {
  const p = PARTS.find(x => x[0] === id), A = AREAS[id], a = A?.list.find(x => x.id === sub), byLv = l => [...l].sort((x, y) => EX[x].lv - EX[y].lv), names = l => l.slice(0, 2).join('、') + (l.length > 2 ? ` 等 ${l.length} 個動作` : '');
  const all = Object.keys(EX).filter(i => EX[i].p.some(m => p[2].includes(m))), main = byLv(a ? a.ex : all), sec = a ? byLv(a.more) : Object.keys(EX).filter(i => !all.includes(i) && EX[i].s.some(m => p[2].includes(m)));
  const eqs = Object.entries(EQ).filter(([, e]) => e.ex.some(x => main.includes(x))).sort((x, y) => BYFIX(x[0], y[0])), go = s => `#/m/${id}${s ? '/' + s : ''}`, fig = !/heart|recovery/.test(p[2]);
  const what = a ? A.move || A.list.some(x => x !== a && x.full === a.full) ? `${p[1]}・${a.zh}` : a.full : p[1];
  return `${A ? `<div class="zone bleed"><div class="zooms">${areaFigure(id, a?.id)}</div><div class="ar">${[{ id: '', zh: '全部', ex: all }, ...A.list].map(x => `<a class="chip" href="${go(x.id)}" ${x.id === (a?.id || '') ? 'aria-current="true"' : ''} data-replace><span>${x.zh}<small>${x.ex.length}</small></span></a>`).join('')}</div></div><p style="margin-top:12px">${esc(a ? a.say : A.note)}</p>${a && !A.move ? `<p class="mute" style="margin-top:4px">${esc(A.note)}</p>` : ''}` : fig ? `<div class="zone solo bleed">${figure(p[2])}</div>` : ''}
  <h2>${fig ? '練' : ''}${what}的器材（${eqs.length}）</h2><div class="list">${eqs.map(([i, e]) => eqRow(i, e, a && e.ex.length > 2 && `用它做：${esc(names(e.ex.filter(x => main.includes(x)).map(x => EX[x].zh)))}`)).join('')}</div>
  <h2>動作，由易到難（${main.length}）</h2><div class="list">${main.map(i => exRow(i, `${!a && areaNames(i) ? areaNames(i) + '・' : ''}${LV[EX[i].lv]}・${esc(EX[i].eq.map(x => EQ[x].zh).slice(0, 2).join('、'))}`)).join('')}</div>
  ${sec.length ? `<h2>也會順便練到（${sec.length}）</h2><div class="list">${sec.map(i => exRow(i, '主要練：' + (areaNames(i) || EX[i].p.map(m => M[m]).join('、')))).join('')}</div>` : ''}`;
}
const yt = t => `https://www.youtube.com/results?search_query=${encodeURIComponent(t)}`;
// 本次紀錄：跟今天菜單一起存。欄位先帶入上次的，有變再改；已經在菜單裡的話，改了就直接存
async function noteCard(kind, ref, olds = []) { // olds：同一個動作以前記在別的名字下的
  const key = `${kind}:${ref}`, on = await db.get('notes', `plan:${dayStr()}:${key}`), type = EX[planEx({ kind, ref })].type; let n; for (const k of [key, ...olds]) n ??= await db.get('notes', k); n ??= {};
  const v = on || n, prev = (await db.run('notes', 'readonly', o => o.getAll(IDBKeyRange.bound('plan:', `plan:${dayStr()}:`)))).filter(p => [key, ...olds].includes(`${p.kind}:${p.ref}`) && planOf(p) && planSays(p)).pop(), f = (k, zh, ph, num) => `<label class="f">${zh}<input name="${k}" value="${esc(v[k])}" placeholder="${ph}"${num ? ' inputmode="numeric"' : ''} autocomplete="off"></label>`;
  const time = /^[KM]$/.test(type), unit = /^(H2|T1)$/.test(type) ? '秒' : '下';
  return `<h2 id="note">本次紀錄</h2><form class="card" data-note="${esc(key)}">${prev ? `<p style="margin-bottom:10px"><b>上次 ${md(prev.date)}</b>　${esc(planSays(prev))}</p>` : ''}
  <div class="two">${type === 'K' ? f('w', '本次阻力或速度', '例如 5') : f('w', '本次重量', '例如 20 公斤')}${time ? f('m', '幾分鐘', '例如 20', 1) : `<fieldset class="sr"><legend>幾組幾${unit}</legend><input name="sets" value="${esc(v.sets)}" placeholder="3" inputmode="numeric" autocomplete="off" aria-label="幾組"><span>組</span><input name="reps" value="${esc(v.reps)}" placeholder="${unit === '秒' ? 30 : 10}" inputmode="numeric" autocomplete="off" aria-label="每組幾${unit}"><span>${unit}</span><input type="hidden" name="unit" value="${unit}"></fieldset>`}${f('s', '座椅／插銷位置', '例如 第 4 格')}${f('t', '備註', '可以不填')}</div>
  <p class="mute" data-note-say>${noteSay(on)}</p></form>`;
}
const noteSay = on => on ? '已在今天菜單，改了會自動存。' : '按「加入今天菜單」就會一起記住。';
// 長得像、容易走錯的器材
const ALIKE = `chest-press chest-press-converging bench-plate horizontal-bench-plate incline-press-machine decline-press-machine
incline-press-machine super-incline-plate shoulder-press-plate
decline-press-machine wide-chest-plate
chest-back-plate bench-plate high-row-machine
pec-fly-machine pec-fly-handle pec-deck super-fly-plate
lat-pulldown-machine lat-pulldown-fixed front-pulldown-plate wide-pulldown-plate high-row-machine
row-machine row-diverging row-plate low-row-plate dy-row-plate mid-row-rocking
seated-row-cable mid-row-rocking row-machine
t-bar-machine iso-t-bar-plate
pullover-machine lat-pulldown-machine
shoulder-press-machine shoulder-press-converging shoulder-press-plate super-incline-plate
lateral-raise-machine lateral-raise-facing lateral-raise-plate
biceps-machine biceps-back biceps-plate preacher-bench
triceps-machine triceps-overhead seated-dip dip-plate
seated-dip dip-plate assisted-machine
leg-press-machine leg-press-seated squat-press-plate
hack-squat-machine v-squat-plate pendulum-machine hack-deadlift-shrug
belt-squat-plate squat-high-pull-plate squat-lunge-plate
shrug-plate hack-deadlift-shrug squat-high-pull-plate
leg-extension-machine leg-extension-plate seated-leg-curl-machine
seated-leg-curl-machine lying-leg-curl-machine lying-leg-curl-plate kneeling-leg-curl-plate nordic-plate
glute-ham-plate nordic-plate roman-chair
hip-thrust glute-kickback glute-kneeling
adductor abductor
standing-calf seated-calf calf-extension tibia-plate
ab-machine ab-oblique-plate low-back-extension-machine
torso-rotation torso-kneeling
smith-machine power-rack
upright-bike-machine spin-bike-machine recumbent-bike-machine air-bike-machine
elliptical-machine stepper-machine stair-machine
captains-chair dip-bars assisted-machine
roman-chair decline-ab-bench low-back-extension-machine
rower-machine ski-machine`.split('\n').map(l => l.split(' '));
const alike = id => [...new Set(ALIKE.filter(g => g.includes(id)).flat())].filter(i => i !== id && EQ[i]);
// 教學頁：內容和版面在 lessons/，這裡接上今天菜單、本次紀錄、自己的照片、長得像的器材
const photoOf = id => { const l = EQ[id].brands || [], i = l.length ? l.indexOf(nowBrand(id)) : 0; return id==='rower-machine'||l[i]?.pic ? i : Math.max(0, l.findIndex(b => b.pic)); };
const noOne = t => `${back('找不到')}<p class="card">${t}</p>`;
document.addEventListener('toggle',event=>{
  const panel=event.target;
  if(!panel.matches?.('details.fly-film')) return;
  if(panel.open) {
    panel.scrollIntoView({block:'start'});
    panel.querySelector('video')?.play().catch(()=>{}); // 若瀏覽器阻擋播放，保留原生控制列
  }
  else panel.querySelector('video')?.pause();
},true);
async function lesson(id, x, o) { // o.top 標題、o.pick 換掉最上面的選單、o.more 最下面多放的
  const e = EQ[id], al = alike(id), ref = refOf(id, x), olds = [...(EX[x].eq[0] === id ? ['ex:' + x] : []), ...(ref !== id && e.ex[0] === x ? ['eq:' + id] : [])];
  const pic = myPic[id] ? `<img class="own" src="${esc(myPic[id])}" alt="你拍的${esc(e.zh)}"><p class="mute" style="margin-top:6px">你拍的這台。下面是官網照片，號碼是要調的地方。</p>` : '';
  return `${o.top}<div class="teach" data-eq="${id}" data-ex="${x}">${TEACH.page(id, x, photoOf(id), { pick: o.pick, mine: pic, under: al.length ? '<button class="look" data-jump="alike">不是這台？看長得像的</button>' : '' })}</div>
  ${await noteCard('eq', ref, olds)}
  <div class="row" style="margin-top:12px"><button class="btn sec grow" data-mine="${esc(id)}">${mine.has(id) ? '★ 我的健身房' : '☆ 我的健身房'}</button><button class="btn sec" data-mypic="${esc(id)}">${myPic[id] ? '重拍' : '換成我拍的'}</button>${myPic[id] ? `<button class="btn sec" data-rmpic="${esc(id)}">刪照片</button>` : ''}</div>
  ${al.length ? `<h2 id="alike">不是這台？長得像的還有</h2><p style="margin-bottom:10px"><b>怎麼認這台：</b>${esc(e.look)}</p><div class="alike">${al.map(i => `<a href="#/eq/${i}">${eqThumb(i)}<span>${esc(EQ[i].zh)}</span></a>`).join('')}</div>` : ''}${o.more || ''}
  <p class="links"><a href="${yt(o.find + ' 教學')}" target="_blank" rel="noopener">在 YouTube 找更多中文教學</a></p>${e.alias?.length ? `<p class="mute" style="margin-top:14px">也有人叫它：${esc(e.alias.join('、'))}</p>` : ''}
  ${await planBar('eq', ref)}`;
}
const bare = z => z.replace(/（.*?）/g, '');
async function vEq(id, x) { // #/eq/器材/動作，沒寫動作就是第一個
  const e = eqOf(id); if (!e) return noOne('這個器材不存在。'); if (!e.ex.includes(x)) x = e.ex[0];
  const b = e.brands?.[photoOf(id)];
  return lesson(id, x, { top: back(`${esc(e.zh)}<span class="en">${esc(b?.en ? `${b.b} ${b.en}` : e.en)}</span>`), find: bare(e.zh) });
}
async function vEx(x, id) { // #/ex/動作/器材：同一個動作可以用好幾種器材做，最上面選用哪個
  const e = EX[x]; if (!e) return noOne('這個動作不存在。'); if (!e.eq.includes(id)) id = e.eq[0];
  return lesson(id, x, { top: back(full(e)), find: bare(e.zh), pick: `<p class="gp">用什麼做</p><div class="row">${e.eq.map(i => `<button data-with="${i}" aria-pressed="${i === id}">${esc(EQ[i].zh)}</button>`).join('')}</div>`, more: `<h2>這個器材的其他動作</h2><div class="list">${eqRow(id, EQ[id])}</div>` });
}

/* ── 設定 ── */
const bmrOf = b => b.sex && +b.w && +b.h && +b.age ? Math.round(10 * b.w + 6.25 * b.h - 5 * b.age + (b.sex === 'm' ? 5 : -161)) : 0; // Mifflin-St Jeor
function vSet() {
  const b = cfg.body, sel = (k, os) => `<select name="${k}"><option value="">請選擇</option>${os.map(([v, t]) => `<option value="${v}" ${b[k] == v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  const bm = bmrOf(b);
  return `<h1>設定</h1><h2>每日目標</h2><form class="card" id="fg"><div class="two">${NUT.map(([k, z, u]) => `<label class="f">${k === 'kcal' ? '基礎代謝' : z}（${u}）<input name="${k}" type="number" inputmode="numeric" min="1" required value="${cfg.goal[k]}"></label>`).join('')}${cfg.plus ? `<label class="f">日常活動（大卡）<input name="plus" type="number" inputmode="numeric" min="0" required value="${cfg.plus}"></label>` : ''}</div><p class="mute" style="margin-bottom:10px">每天可以吃＝基礎代謝${cfg.plus ? '＋日常活動' : ''}＋當天記的運動。</p><button class="btn wide">儲存目標</button>${bm && bm !== cfg.goal.kcal ? `<p class="mute" style="margin-top:12px">照你填的身高、體重、年齡，公式算出來的基礎代謝是 ${bm}。</p><button type="button" class="btn sec wide" id="ub" style="margin-top:8px">改用 ${bm}</button>` : ''}</form>
  <h2>不知道目標？幫你算</h2><form class="card" id="fb"><div class="two"><label class="f">性別${sel('sex', [['m', '男'], ['f', '女']])}</label><label class="f">年齡<input name="age" type="number" min="18" max="100" required value="${esc(b.age)}"></label><label class="f">身高（公分）<input name="h" type="number" min="120" max="230" required value="${esc(b.h)}"></label><label class="f">體重（公斤）<input name="w" type="number" step=".1" min="30" max="250" required value="${esc(b.w)}"></label><label class="f">想要${sel('aim', [['cut', '減脂'], ['recomp', '增肌減脂'], ['keep', '維持'], ['bulk', '增肌']])}</label></div><button class="btn sec wide">算出建議目標</button><p class="mute" style="margin-top:8px">基礎代謝用 Mifflin-St Jeor 公式估算，適合一般健康成人。減脂和增肌減脂都以基礎代謝為底，維持和增肌會多加一段日常活動。運動不用算進來，到今日頁記就會加上去。有慢性病或懷孕請以醫師、營養師的建議為準。</p></form>
  <h2>備份</h2><div class="card"><p class="mute">紀錄存在這支手機裡，刪掉 APP 就會消失。建議每個月備份一次。${cfg.backup ? `上次備份：${esc(cfg.backup)}` : '還沒備份過。'}</p><div class="row" style="margin-top:12px"><button class="btn sec grow" id="bx">匯出備份</button><button class="btn sec grow" id="bi">匯入備份</button></div></div>
  <p class="links"><a href="#/credits">食物資料與圖片來源</a></p>`;
}
function bindSet() {
  const data = f => Object.fromEntries(new FormData(f));
  $('#fg').onsubmit = e => { e.preventDefault(); for (const [k, v] of Object.entries(data(e.target))) k === 'plus' ? cfg.plus = +v : cfg.goal[k] = +v; saveCfg(); render(); toast('目標已儲存'); };
  if ($('#ub')) $('#ub').onclick = () => { cfg.goal.kcal = bmrOf(cfg.body); saveCfg(); render(); toast(`基礎代謝改成 ${cfg.goal.kcal}`); };
  $('#fb').onsubmit = e => {
    e.preventDefault(); const b = cfg.body = data(e.target); if (!b.sex || !b.aim) return toast('還有選項沒選');
    const kcal = bmrOf(b), plus = Math.round(kcal * { cut: 0, recomp: 0, keep: .2, bulk: .32 }[b.aim]), eat = kcal + plus; // 日常活動抓基礎代謝的兩成，增肌再多吃一成
    const protein = Math.round(b.w * { cut: 1.8, recomp: 1.8, keep: 1.4, bulk: 1.8 }[b.aim]), carbs = Math.max(100, Math.round((eat * .73 - protein * 4) / 4)); // 脂肪留 27%
    cfg.goal = { kcal, protein, carbs, sugar: Math.round(eat * .1 / 4) }; cfg.plus = plus; saveCfg(); render(); toast(`沒運動的日子可以吃 ${eat} 大卡，已套用`);
  };
  $('#bx').onclick = async () => {
    const out = { app: 'fit', v: 1, at: new Date().toISOString(), goal: cfg.goal, plus: cfg.plus || 0, body: cfg.body }; for (const s of ['meals', 'notes', 'favs']) out[s] = await db.all(s);
    const name = `練吃備份-${dayStr()}.json`, file = new File([JSON.stringify(out)], name, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } cfg.backup = dayStr(); saveCfg(); render(); } catch (e) { if (e.name !== 'AbortError') toast('匯出失敗：' + e.message); }
  };
  $('#bi').onclick = async () => {
    const f = await pick('#restore'); if (!f) return;
    try {
      const j = JSON.parse(await f.text()); if (j.app !== 'fit' || !Array.isArray(j.meals)) throw new Error('這不是練吃的備份檔');
      if (!confirm(`匯入 ${j.meals.length} 筆餐點？相同的紀錄會被備份檔覆蓋，其他保留。`)) return;
      for (const s of ['meals', 'notes', 'favs']) for (const v of j[s] || []) await db.put(s, v);
      if (j.goal) { cfg.goal = j.goal; cfg.plus = j.plus || 0; } if (j.body) cfg.body = j.body; saveCfg(); await loadGym(); render(); toast('匯入完成');
    } catch (e) { toast('匯入失敗：' + e.message); }
  };
}

/* ── 來源 ── */
const vCredits = () => `${back('資料與圖片來源')}<h2>食物資料</h2><div class="card">${FOODS.map(s => `<p style="margin-bottom:8px"><b>${esc(s.zh)}</b>（${s.items.length} 項）<br><span class="mute">${esc(s.src)}${s.est ? '' : `，${s.date} 查詢`}</span></p>`).join('')}</div>
  <h2>動作插圖</h2><p class="card">Everkinetic（Greg Priday），<a href="https://github.com/everkinetic/data" target="_blank" rel="noopener"><u>原始檔</u></a>，<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant" target="_blank" rel="noopener"><u>CC BY-SA 4.0</u></a>。有裁切、縮小。</p>
  <h2>器材照片（維基共享資源，有縮小）</h2><div class="card">${CREDITS.map(([n, by, lic, page]) => `<p style="margin-bottom:8px;overflow-wrap:anywhere"><a href="${esc(page)}" target="_blank" rel="noopener"><u>${esc(n)}</u></a><br><span class="mute">${esc(by)}・${esc(lic)}</span></p>`).join('')}</div>`;

/* ── 路由與事件 ── */
const scrolls = {}; let last = '', rid = 0;
async function render() {
  const h = location.hash || '#/today', [, page, id] = h.split('/'), my = ++rid;
  if (!last && page === 'eq' && EQ[id]?.brands) {
    const selected = new URLSearchParams(location.search).get('equipmentBrand');
    const index = EQ[id].brands.findIndex(item => item.b === selected);
    if (selected && index >= 0) at[id] = index;
  }
  if (last && last !== h) scrolls[last] = scrollY;
  let html;
  try { html = await ({ today: vToday, log: vLog, gym: () => vGym(), m: () => vGym(id, h.split('/')[3]), eq: () => vEq(id, h.split('/')[3]), ex: () => vEx(id, h.split('/')[3]), set: vSet, pick: () => vPick(id), credits: vCredits }[page] || vToday)(); }
  catch (e) { html = `<h1>讀不到資料</h1><p class="card" style="margin-top:12px">${esc(e.message || e)}</p>`; }
  if (my !== rid) return;
  const rows = $$('#view .scroll').map(c => c.scrollLeft), same = last === h || stay;
  $('#view').innerHTML = html;
  const guide = $('#view .teach[data-eq]'); if (guide) GUIDE.mount(guide,photoOf(guide.dataset.eq));
  if (same) $$('#view .scroll').forEach((c, i) => { c.scrollLeft = rows[i] || 0; });
  if (page === 'set') bindSet();
  if (page === 'pick') pickList();
  if ($('#parts')) { const c = $('#parts [aria-current]'), r = c?.parentElement; if (c) r.scrollLeft = c.offsetLeft - r.offsetLeft - (r.clientWidth - c.offsetWidth) / 2; }
  const tab = { m: 'gym', eq: 'gym', ex: 'gym', pick: 'today', credits: 'set' }[page] || page || 'today';
  $$('#tabs a').forEach(a => a.getAttribute('href') === '#/' + tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (last !== h) { if (!stay) scrollTo(0, going ? 0 : scrolls[h] || 0); last = h; if (toPics) $('#pics')?.scrollIntoView(); } toPics = false; going = stay = false; flow();
}
let going = false, stay = false; // stay：同一頁裡換選項，捲到哪裡就留在哪裡
/* 搜尋算一層：開始打字就在瀏覽紀錄多放一格，所以「‹」、點標題、從左邊滑回來都先收起搜尋，再一次才離開這頁 */
const asks = JSON.parse(sessionStorage.fit_ask || '{}'), asked = () => history.state?.s && asks[location.hash] || '';
let hush = false, keep = false, hold = false;
const finder = (top, id, ph, label, v) => `<div class="find ${v.trim() ? 'on' : ''}">${top}<div class="ask"><input id="${id}" type="search" enterkeyhint="search" placeholder="${esc(ph)}" aria-label="${esc(label)}" value="${esc(v)}"><button class="icon" data-clr aria-label="清除搜尋" ${v.trim() ? '' : 'hidden'}>✕</button></div></div>`;
const askBox = () => $('#pq') || $('#q');
function showAsk() {
  const i = askBox(), on = !!i.value.trim(); $('.find').classList.toggle('on', on); $('[data-clr]').hidden = !on;
  if (i.id === 'pq') { pq = i.value; pn = 60; pickList(); } else { q = i.value.trim(); qAll = false; $('#res').innerHTML = results(); $('#browse').hidden = !!q; }
}
function onAsk() {
  const v = askBox().value, h = location.hash; asks[h] = v; sessionStorage.fit_ask = JSON.stringify(asks); showAsk();
  if (v.trim() && !history.state?.s) history.pushState({ s: 1 }, '', h);
  else if (!v.trim() && history.state?.s && !hush) { hush = true; history.back(); } // 自己把字刪光，也要拿掉那一格
}
addEventListener('popstate', () => {
  if (hold) { hold = false; return; }
  if (sheet.open && !hush) { hold = true; closeSheet(); history.forward(); return; } // 視窗開著時滑回來：先關視窗，頁面留在原地
  const i = askBox(), was = hush; hush = false;
  if (!i || (location.hash || '#/today') !== last) return; // 換頁交給 render
  if (was) { if (i.value.trim()) onAsk(); return; }
  i.value = asked(); if (!i.value && !keep && !pStore) { wipe(flt); fltOpen = false; } showAsk(); scrollTo(0, 0); if (!keep) i.blur(); keep = false;
});
addEventListener('hashchange', () => { if (!hold) render(); });
document.addEventListener('click', async e => {
  const t = s => e.target.closest(s); let b;
  if (history.state?.s && (t('.find h1, .find [data-back], [data-clr]') || t('a[href^="#/"]')?.getAttribute('href') === location.hash)) { e.preventDefault(); keep = !!t('[data-clr]'); history.back(); }
  else if (b = t('a[href^="#/"]')) {
    going = true;
    if (b.matches('#tabs a[href="#/today"]') && curDay !== dayStr()) { curDay = dayStr(); if ((location.hash || '#/today') === '#/today') render(); } // 下方「今日」一定回到今天
    if (b.hasAttribute('data-replace')) { e.preventDefault(); stay = !b.matches('.btn'); history.replaceState(null, '', b.getAttribute('href')); render(); } // 換部位、換細分時留在原本捲到的位置
  }
  else if (t('[data-back]')) history.length > 1 ? history.back() : location.hash = page0();
  else if (t('[data-move]')) moveSheet();
  else if (b = t('[data-mv]')) moveSheet(b.dataset.mv);
  else if (t('[data-favs]')) location.hash = '#/pick/my';
  else if (t('[data-label]')) labelSheet();
  else if (b = t('[data-again]')) logAgain(again[b.dataset.again]);
  else if (b = t('[data-quick]')) { const f = foodAt(b.dataset.quick); f.ask || f.sw || f.adds ? foodSheet(f) : logFood(f, 1); }
  else if (b = t('[data-pickfood]')) foodSheet(foodAt(b.dataset.pickfood));
  else if (b = t('[data-pg]')) { pg = +b.dataset.pg; pn = 60; $$('[data-pg]').forEach(c => c.setAttribute('aria-pressed', c === b)); pickList(); }
  else if (b = t('[data-pk]')) { pKind = b.dataset.pk; stay = true; render(); }
  else if (t('[data-againall]')) { againAll = true; stay = true; render(); }
  else if (t('[data-more]')) { pn += 120; pickList(); }
  else if (t('[data-fopen]')) { doneNum(); fltOpen = !fltOpen; pickList(); }
  else if (t('[data-fclr]')) { doneNum(); wipe(flt); pn = 60; pickList(); }
  else if (b = t('[data-lv]')) { doneNum(); localStorage.fit_sweet = b.dataset.lv; pickList(); }
  else if (b = t('[data-f]')) { doneNum(); const [k, v] = b.dataset.f.split(':'), n = k === 'sort' ? v : +v; if (flt[k] === n) delete flt[k]; else flt[k] = n; pn = 60; pickList(); }
  else if (b = t('[data-kind]')) { gKind = b.dataset.kind; $$('[data-kind]').forEach(c => c.setAttribute('aria-pressed', c === b)); $('#kinds').innerHTML = kindList(); }
  else if (b = t('[data-mine]')) toggleMine(b.dataset.mine);
  else if (b = t('[data-mypic]')) setMyPic(b.dataset.mypic);
  else if (b = t('[data-rmpic]')) { if (confirm('刪掉這張照片，換回原本的圖？')) { await db.del('notes', 'pic:' + b.dataset.rmpic); delete myPic[b.dataset.rmpic]; render(); } }
  else if (b = t('[data-meal]')) openMeal(b.dataset.meal);
  else if (b = t('[data-day]')) { curDay = addDays(curDay, +b.dataset.day); render(); }
  else if (b = t('[data-by]')) { const d = logSel || logSpan()[1], now = dayStr(); logBy = b.dataset.by; logGo(d > now ? now : d); render(); }
  else if (b = t('[data-turn]')) { logTurn(+b.dataset.turn); render(); }
  else if (b = t('[data-addfood]')) { curDay = b.dataset.addfood; location.hash = '#/pick'; }
  else if (b = t('[data-addmove]')) moveSheet(null, b.dataset.addmove);
  else if (b = t('[data-key]')) { logKey = b.dataset.key; render(); }
  else if (b = t('[data-sel]')) { // 點那天的標題是開關；點圖上的日期是打開並捲過去
    const d = b.dataset.sel, row = b.matches('.dh'); logSel = row && logSel === d ? null : d; await render();
    if (!row) $('.dayr.open')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  else if (t('[data-plan]')) { const k = t('.addbar').dataset.kindRef, on = t('[data-plan]').getAttribute('aria-pressed') === 'true'; setPlan(`plan:${dayStr()}:${k}`, !on); }
  else if (b = t('[data-unplan]')) setPlan(b.dataset.unplan, false);
  else if (t('[data-allex]')) { qAll = true; $('#res').innerHTML = results(); }
  else if (b = t('.teach [data-x], .teach [data-with]')) { const d = b.closest('.teach').dataset, on = location.hash.startsWith('#/ex/'); stay = true; history.replaceState(null, '', on ? `#/ex/${d.ex}/${b.dataset.with}` : `#/eq/${d.eq}/${b.dataset.x}`); render(); } // 換動作、換器材：留在原本捲到的位置
  else if (b = t('[data-jump]')) $('#' + b.dataset.jump)?.scrollIntoView({ behavior: 'smooth' });
  else if (b = t('[data-gymbrand]')) { cfg.brand = b.dataset.gymbrand; for (const k in at) delete at[k]; saveCfg(); $$('[data-gymbrand]').forEach(c => c.setAttribute('aria-pressed', c === b)); $('#kinds').innerHTML = kindList(); }
  else if (b = t('.teach [data-b]')) { const id = b.closest('.teach').dataset.eq; at[id] = +b.dataset.b; cfg.brand = EQ[id].brands[at[id]].b; saveCfg(); stay = true; render(); }
  else if (b = t('[data-yt]')) { const d = document.createElement('div'); d.className = 'video'; d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&playsinline=1&rel=0" title="教學影片" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`; b.replaceWith(d); }
  else if (b = t('.zoom path[data-area]')) { const id = b.dataset.area, [part, cur] = gAt.split('/'); if (AREAS[part].list.some(x => x.id === id)) { stay = true; history.replaceState(null, '', `#/m/${part}${cur === id ? '' : '/' + id}`); render(); } }
  else if (b = t('.pick path[data-m]')) { going = true; location.hash = '#/m/' + partOf(b.dataset.m)[0]; }
});
document.addEventListener('input', e => {
  if (e.target === askBox()) return onAsk();
  if (e.target.closest?.('[data-note]')) return saveNote().catch(x => toast('存不進手機：' + x.message));
  const k = e.target.dataset?.fi; if (!k) return;
  const v = e.target.value.normalize('NFKC').replace(/\D/g, ''); if (v !== e.target.value) e.target.value = v;
  if (v) flt[k] = +v; else delete flt[k]; pn = 60; pickList();
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches?.('[data-fi]')) { doneNum(); fltOpen = false; pickList(); } });
document.addEventListener('submit', e => { if (e.target.closest('[data-note]')) { e.preventDefault(); document.activeElement?.blur(); } });
let seenDay = dayStr();
document.addEventListener('visibilitychange', () => { if (!document.hidden && seenDay !== dayStr()) { if (curDay === seenDay) curDay = dayStr(); seenDay = dayStr(); if (!sheet.open) render(); } }); // 隔天再打開要換到新的一天
async function loadGym() { mine.clear(); for (const n of await db.all('notes')) { if (n.id === 'gym') n.list.forEach(i => mine.add(i)); else if (n.id.startsWith('pic:')) myPic[n.id.slice(4)] = n.img; } }
async function toggleMine(id) { mine.has(id) ? mine.delete(id) : mine.add(id); await db.put('notes', { id: 'gym', list: [...mine] }); toast(mine.has(id) ? '已加到我的健身房' : '已從我的健身房移除'); render(); }
async function setMyPic(id) { const f = await pick('#cam'); if (!f) return; try { const img = await shrink(f, 720, .75); await db.put('notes', { id: 'pic:' + id, img }); myPic[id] = img; mine.add(id); await db.put('notes', { id: 'gym', list: [...mine] }); toast('以後就顯示你拍的這台'); render(); } catch (e) { toast(e.message); } }
(async () => {
  try { await loadGym(); } catch (e) { console.error(e); }
  render(); navigator.storage?.persist?.();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.error);
})();
