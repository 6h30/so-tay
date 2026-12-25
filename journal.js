// Chức năng nhật ký: cảm xúc, thời tiết, nhãn, ngày, gợi ý viết, lịch, thống kê, tìm kiếm.
// Dùng chung biến với index.html: state, book, $, spreadEl, openBook, goTo, newPage, persist, queueSave.
(() => {
'use strict';
const MOODS = ['Buồn', 'Hơi chùng', 'Bình thường', 'Vui', 'Rất vui'];
const WEATHER = { nang: 'Nắng', may: 'Nhiều mây', mua: 'Mưa', giong: 'Giông', gio: 'Gió', lanh: 'Lạnh' };
const PROMPTS = [
  'Hôm nay điều gì làm mình mỉm cười?', 'Ba điều mình biết ơn hôm nay là gì?', 'Mình vừa học được điều gì mới?',
  'Việc nào hôm nay mình làm tốt hơn hôm qua?', 'Nếu được làm lại một khoảnh khắc trong ngày, mình chọn lúc nào?',
  'Điều gì đang làm mình lo, và bước nhỏ nhất để gỡ nó là gì?', 'Ai đã giúp mình gần đây? Mình muốn nói gì với họ?',
  'Một nơi mình muốn đến, và vì sao?', 'Bữa ăn ngon nhất tuần này có gì?', 'Ngày mai mình muốn ưu tiên một việc nào?',
  'Mình đã chăm sóc bản thân thế nào hôm nay?', 'Viết một lá thư ngắn cho mình của một năm sau.'
];
const moodOf = p => Number.isInteger(p.mood) && p.mood >= 1 && p.mood <= 5 ? p.mood : 0;
const weatherOf = p => WEATHER.hasOwnProperty(p.weather) ? p.weather : '';
const tagsOf = p => Array.isArray(p.tags) ? p.tags.filter(t => typeof t === 'string').slice(0, 12) : [];
const pad = n => String(n).padStart(2, '0');
const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const textOf = p => new DOMParser().parseFromString(p.html || '', 'text/html').body.textContent.trim();
const written = p => !!(p.title || moodOf(p) || (p.audio && p.audio.length) || (p.ink && p.ink.length) || p.trace || /<(img|table|svg)/.test(p.html) || textOf(p));
const make = (tag, cls, text) => { const e = document.createElement(tag); if(cls) e.className = cls; if(text !== undefined) e.textContent = text; return e; };
const icon = (name, alt) => { const i = make('img'); i.src = 'art/' + name + '.svg'; i.alt = alt || ''; return i; };

/* ---------- hàng cảm xúc, thời tiết, nhãn trên mỗi trang ---------- */
let pop = null;
function closePop(){ if(pop){ pop.remove(); pop = null; } }
function popup(anchor, content){
  closePop();
  pop = make('div', 'jpop'); pop.appendChild(content);
  document.body.appendChild(pop);
  const r = anchor.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  pop.style.top = (r.bottom + h + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + 'px';
}
document.addEventListener('pointerdown', e => { if(pop && !pop.contains(e.target)) closePop(); });

function change(sheet, p, fn){
  fn(); p.updated = Date.now(); queueSave();
  render(sheet.querySelector('.jrow'), sheet, p);
}
function chooser(entries, current, pick){
  const box = make('div', 'jchoose');
  entries.forEach(([key, label, img]) => {
    const b = make('button', key === current ? 'on' : '');
    b.append(icon(img), make('span', '', label));
    b.onclick = () => { closePop(); pick(key === current ? '' : key); };
    box.appendChild(b);
  });
  return box;
}
function render(row, sheet, p){
  row.innerHTML = '';
  const m = moodOf(p), w = weatherOf(p);
  const mood = make('button', 'jchip');
  mood.append(m ? icon('cx-' + m) : icon('cx-4', ''), make('span', '', m ? MOODS[m - 1] : 'Cảm xúc'));
  mood.classList.toggle('empty', !m);
  mood.onclick = () => popup(mood, chooser(MOODS.map((n, i) => [i + 1, n, 'cx-' + (i + 1)]), m, v => change(sheet, p, () => { if(v) p.mood = v; else delete p.mood; })));
  const sky = make('button', 'jchip');
  sky.append(icon('tt-' + (w || 'may')), make('span', '', w ? WEATHER[w] : 'Thời tiết'));
  sky.classList.toggle('empty', !w);
  sky.onclick = () => popup(sky, chooser(Object.entries(WEATHER).map(([k, n]) => [k, n, 'tt-' + k]), w, v => change(sheet, p, () => { if(v) p.weather = v; else delete p.weather; })));
  row.append(mood, sky);
  tagsOf(p).forEach(t => {
    const c = make('button', 'jtag', '#' + t);
    c.title = 'Bỏ nhãn này';
    c.onclick = () => { if(confirm('Bỏ nhãn #' + t + '?')) change(sheet, p, () => p.tags = tagsOf(p).filter(x => x !== t)); };
    row.appendChild(c);
  });
  const add = make('button', 'jtag add', '+ nhãn');
  add.onclick = () => {
    const t = (prompt('Tên nhãn (ví dụ: công việc, du lịch):') || '').replace(/^#/, '').trim().slice(0, 24);
    if(t && !tagsOf(p).includes(t)) change(sheet, p, () => p.tags = [...tagsOf(p), t]);
  };
  row.appendChild(add);
  const mic = make('button', 'jtag add', '🎙 ghi âm');
  mic.onclick = () => VOICE.start(p, () => { if(sheet.isConnected) render(sheet.querySelector('.jrow'), sheet, p); else if(book) renderSpread(); });
  row.appendChild(mic);
  if(!textOf(p)){
    const ask = make('button', 'jtag add', '✎ gợi ý viết');
    ask.onclick = () => {
      const body = sheet.querySelector('.body'), n = (body._prompt = ((body._prompt ?? Math.floor(Date.now() / 864e5)) + 1) % PROMPTS.length);
      let q = body.querySelector('blockquote.ask');
      if(!q){ q = make('blockquote', 'ask'); body.prepend(q); if(!q.nextSibling) body.appendChild(make('div')).appendChild(make('br')); }
      q.textContent = PROMPTS[n];
      body.dispatchEvent(new Event('input', { bubbles: true }));
    };
    row.appendChild(ask);
  }
  let voices = sheet.querySelector('.jaudio');
  if(!voices){ voices = make('div', 'jaudio'); row.after(voices); }
  VOICE.render(voices, p, () => render(row, sheet, p));
}
function decorate(sheet, p){
  const row = make('div', 'jrow');
  sheet.querySelector('.ttl').after(row);
  render(row, sheet, p);
  // bấm vào ngày để đổi ngày của trang
  const label = sheet.querySelector('.sh-head span'), pick = make('input', 'jdate');
  pick.type = 'date'; pick.value = dayKey(p.created); pick.tabIndex = -1;
  label.after(pick);
  label.classList.add('jday'); label.title = 'Đổi ngày';
  label.onclick = () => { try{ pick.showPicker(); }catch(e){ pick.classList.add('show'); pick.focus(); } };
  pick.onchange = () => {
    if(!pick.value) return;
    p.created = new Date(pick.value + 'T12:00:00').getTime(); p.updated = Date.now();
    label.textContent = fmtDate(p.created); pick.classList.remove('show'); queueSave();
  };
}

/* ---------- viết cho một ngày ---------- */
const allPages = () => [].concat(...state.books.map(b => b.pages.map(p => ({ b, p }))));
function show(b, p){
  $('#mJournal').classList.remove('show');
  openBook(b.id); goTo(b.pages.indexOf(p));
}
function writeOn(key){
  if(!state.books.length){ toast('Hãy tạo một cuốn sổ trước'); return; }
  const b = book || state.books.find(x => x.id === state.last) || state.books[0];
  let p = b.pages.find(x => dayKey(x.created) === key);
  if(!p){
    const when = key === dayKey(Date.now()) ? Date.now() : new Date(key + 'T12:00:00').getTime();
    p = b.pages[b.pages.length - 1];
    if(written(p)){ p = newPage(); b.pages.push(p); }
    p.created = when; p.updated = Date.now();
    persist();
  }
  show(b, p);
}

/* ---------- lịch, thống kê, tìm kiếm ---------- */
let tab = 'cal', month = null, chosen = dayKey(Date.now()), query = '';
const box = $('#jBody');
function entry({ b, p }){
  const d = make('button', 'jentry');
  const m = moodOf(p);
  d.appendChild(m ? icon('cx-' + m, MOODS[m - 1]) : icon('d-lich'));
  const t = make('div');
  t.append(make('b', '', p.title || textOf(p).slice(0, 50) || 'Trang chưa có chữ'),
    make('small', '', new Date(p.created).toLocaleDateString('vi-VN') + ' · ' + b.title + tagsOf(p).map(x => ' #' + x).join('')));
  d.appendChild(t);
  d.onclick = () => show(b, p);
  return d;
}
function streak(days){
  let n = 0;
  const d = new Date(); d.setHours(12, 0, 0, 0);
  if(!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while(days.has(dayKey(d))){ n++; d.setDate(d.getDate() - 1); }
  return n;
}
function calendar(pages){
  const byDay = new Map();
  pages.forEach(e => { const k = dayKey(e.p.created); if(!byDay.has(k)) byDay.set(k, []); byDay.get(k).push(e); });
  const head = make('div', 'jmonth');
  const prev = make('button', '', '‹'), next = make('button', '', '›');
  prev.setAttribute('aria-label', 'Tháng trước'); next.setAttribute('aria-label', 'Tháng sau');
  prev.onclick = () => { month.setMonth(month.getMonth() - 1); renderJournal(); };
  next.onclick = () => { month.setMonth(month.getMonth() + 1); renderJournal(); };
  head.append(prev, make('b', '', 'Tháng ' + (month.getMonth() + 1) + ' · ' + month.getFullYear()), next);
  const grid = make('div', 'jgrid');
  ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(n => grid.appendChild(make('i', '', n)));
  const first = (month.getDay() + 6) % 7, days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for(let i = 0; i < first; i++) grid.appendChild(make('span'));
  for(let i = 1; i <= days; i++){
    const key = month.getFullYear() + '-' + pad(month.getMonth() + 1) + '-' + pad(i), list = byDay.get(key) || [];
    const c = make('button', (key === chosen ? 'on ' : '') + (key === dayKey(Date.now()) ? 'today ' : '') + (list.length ? 'has' : ''));
    c.appendChild(make('span', '', i));
    const m = list.map(e => moodOf(e.p)).find(Boolean);
    if(m) c.appendChild(icon('cx-' + m, MOODS[m - 1]));
    c.onclick = () => { chosen = key; renderJournal(); };
    grid.appendChild(c);
  }
  box.append(head, grid);
  const list = byDay.get(chosen) || [];
  const d = new Date(chosen + 'T12:00:00');
  box.appendChild(make('h4', '', fmtDate(d.getTime())));
  list.forEach(e => box.appendChild(entry(e)));
  const write = make('button', 'pri wide', list.length ? 'Mở trang của ngày này' : 'Viết cho ngày này');
  write.onclick = () => writeOn(chosen);
  box.appendChild(write);
  const before = pages.filter(e => { const x = new Date(e.p.created); return x.getDate() === d.getDate() && dayKey(x) < dayKey(new Date(d.getFullYear(), d.getMonth(), 1)); });
  if(before.length){
    box.appendChild(make('h4', '', 'Ngày này trước đây'));
    before.sort((a, b) => b.p.created - a.p.created).slice(0, 5).forEach(e => box.appendChild(entry(e)));
  }
}
function stats(pages){
  const days = new Set(pages.map(e => dayKey(e.p.created)));
  const now = dayKey(Date.now()).slice(0, 7);
  const cards = make('div', 'jcards');
  [[streak(days), 'ngày viết liên tiếp'], [[...days].filter(k => k.startsWith(now)).length, 'ngày viết tháng này'], [pages.length, 'trang đã viết']].forEach(([n, t]) => {
    const c = make('div'); c.append(make('b', '', n), make('span', '', t)); cards.appendChild(c);
  });
  box.appendChild(cards);
  box.appendChild(make('h4', '', 'Cảm xúc 30 ngày qua'));
  const since = Date.now() - 30 * 864e5, count = [0, 0, 0, 0, 0];
  pages.forEach(e => { const m = moodOf(e.p); if(m && e.p.created >= since) count[m - 1]++; });
  if(!count.some(Boolean)) box.appendChild(make('p', 'hint', 'Chưa có trang nào ghi cảm xúc trong 30 ngày qua.'));
  else for(let i = 4; i >= 0; i--){
    const r = make('div', 'jbar'), track = make('span'), fill = make('i');
    fill.style.width = count[i] / Math.max(...count) * 100 + '%';
    track.appendChild(fill);
    r.append(icon('cx-' + (i + 1), MOODS[i]), make('em', '', MOODS[i]), track, make('b', '', count[i]));
    box.appendChild(r);
  }
}
function search(pages){
  const input = make('input', 'jfind');
  input.type = 'search'; input.value = query; input.placeholder = 'Tìm chữ hoặc #nhãn trong mọi cuốn sổ';
  const out = make('div');
  const run = () => {
    query = input.value; out.innerHTML = '';
    const q = query.trim().toLowerCase();
    const tags = [...new Set([].concat(...pages.map(e => tagsOf(e.p))))];
    if(!q && tags.length){
      const row = make('div', 'jrow');
      tags.forEach(t => { const c = make('button', 'jtag', '#' + t); c.onclick = () => { input.value = '#' + t; run(); }; row.appendChild(c); });
      out.appendChild(row);
    }
    const hits = pages.filter(({ p }) => !q || (q.startsWith('#') ? tagsOf(p).some(t => t.toLowerCase().startsWith(q.slice(1))) : (p.title + ' ' + textOf(p)).toLowerCase().includes(q)))
      .sort((a, b) => b.p.created - a.p.created);
    hits.slice(0, 50).forEach(e => out.appendChild(entry(e)));
    if(!hits.length) out.appendChild(make('p', 'hint', 'Không tìm thấy trang nào.'));
  };
  input.oninput = run;
  box.append(input, out);
  run();
}
function renderJournal(){
  const top = box.scrollTop;
  box.innerHTML = '';
  document.querySelectorAll('#jTabs button').forEach(b => b.classList.toggle('on', b.dataset.j === tab));
  const pages = allPages().filter(e => written(e.p));
  if(tab === 'cal') calendar(pages); else if(tab === 'stat') stats(pages); else search(pages);
  box.scrollTop = top;
}
function open(){
  closePop();
  chosen = dayKey(Date.now());
  month = new Date(); month.setDate(1); month.setHours(12, 0, 0, 0);
  tab = 'cal';
  openM('#mJournal'); renderJournal();
}
document.querySelectorAll('#jTabs button').forEach(b => b.onclick = () => { tab = b.dataset.j; box.scrollTop = 0; renderJournal(); });
$('#calBtn').onclick = open;
$('#journalBtn').onclick = open;
$('#todayBtn').onclick = () => writeOn(dayKey(Date.now()));

window.JOURNAL = {
  decorate, closePop,
  today: () => writeOn(dayKey(Date.now())),
  writtenToday: () => allPages().some(({ p }) => dayKey(p.created) === dayKey(Date.now()) && written(p)),
  // dòng cảm xúc, thời tiết, nhãn khi in
  line: p => [moodOf(p) ? 'Cảm xúc: ' + MOODS[moodOf(p) - 1] : '', weatherOf(p) ? 'Thời tiết: ' + WEATHER[weatherOf(p)] : '', tagsOf(p).map(t => '#' + t).join(' ')].filter(Boolean).join(' · ')
};
})();
