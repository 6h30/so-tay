// Lớp mực viết thẳng lên trang, thanh công cụ đáy và các công cụ đi kèm.
// Dùng chung biến với index.html: book, $, spreadEl, queueSave, focusBody, insertHTML, toast.
(() => {
'use strict';
const NS = 'http://www.w3.org/2000/svg';
const W = 600;                       // bề rộng trang quy ước, mọi nét lưu theo đơn vị này
const TOOLS_KEY = 'so-tay-tools';
const PENS = { bi: 'Bút bi', may: 'Bút máy', long: 'Bút lông', chi: 'Bút chì', dut: 'Nét đứt', cham: 'Chấm bi', vien: 'Viền đôi', bong: 'Đổ bóng', bang: 'Băng dán',
  thuphap: 'Thư pháp', sap: 'Bút sáp', nuoc: 'Màu nước', phun: 'Bút phun', neon: 'Neon', cauvong: 'Cầu vồng', song: 'Lượn sóng', sao: 'Rải sao', timve: 'Rải tim' };
const HLS = { tron: 'Đầu tròn', vuong: 'Đầu vuông', 'thang-tron': 'Thẳng tròn', 'thang-vuong': 'Thẳng vuông', song: 'Lượn sóng', gach: 'Gạch chéo' };
const PEN_COLORS = ['#111111', '#4a4a4a', '#8a8a8a', '#24405c', '#2b63c4', '#4ea2ee', '#1f8a82', '#4f9d45', '#3a5a22', '#9ccc65',
  '#f2b52a', '#f7d43a', '#e8743b', '#e05544', '#b0301f', '#d6578f', '#f59fd0', '#8a68c9', '#4a1fb8', '#6b3a5e', '#8b5a2b', '#ffffff'];
const HL_COLORS = ['#ffe14d', '#ffb347', '#ff8fab', '#c9a0ff', '#8ecbff', '#7ee0c0', '#b7e36b', '#d0d0d0'];
const STICKERS = {
  'Trang trí': ['sao', 'tim', 'dung', 'chuy', 'bongden', 'sach', 'ghim', 'co', 'mattroi', 'may', 'tra', 'la', 'tulip', 'hoa5', 'muiten', 'bong'].map(k => 'n-' + k),
  'Bạn nhỏ': ['meo', 'cho', 'ca', 'hoa', 'nui', 'ech', 'vu-tru', 'dua', 'tho', 'cu', 'gau', 'ca-voi', 'xuong-rong', 'nam', 'bach-tuoc', 'canh-cut', 'tron'].map(k => 'goc-' + k)
};
const STICKER_SET = new Set([].concat(...Object.values(STICKERS)));
const SHAPES = { line: 'Đoạn thẳng', arrow: 'Mũi tên', rect: 'Chữ nhật', ellipse: 'Bầu dục', tri: 'Tam giác', star: 'Ngôi sao' };

const DEF = { pen: { k: 'bi', c: '#24405c', w: 2.6, o: 1 }, hl: { k: 'tron', c: '#ffe14d', w: 18, o: .45 },
  er: { mode: 'whole', size: 20, auto: false, scribble: true }, sel: { shape: 'rect', ink: true, hl: true, st: true },
  shape: 'line', finger: true, ruler: false, fav: [] };
const set = (() => {
  let s = {};
  try{ s = JSON.parse(localStorage.getItem(TOOLS_KEY)) || {}; }catch(e){}
  const out = JSON.parse(JSON.stringify(DEF));
  Object.keys(out).forEach(k => {
    if(s[k] === undefined) return;
    if(Array.isArray(out[k])) out[k] = Array.isArray(s[k]) ? s[k] : out[k];
    else if(typeof out[k] === 'object') Object.assign(out[k], s[k]);
    else out[k] = s[k];
  });
  return out;
})();
const saveSet = () => { try{ localStorage.setItem(TOOLS_KEY, JSON.stringify(set)); }catch(e){} };

let tool = 'text', prevTool = 'pen', panelOpen = null;
let undoStack = [], redoStack = [], lastAct = 'text';
let sel = null;                       // { page, svg, ids:Set(stroke) }

/* ---------- dữ liệu nét ---------- */
const num = (v, d) => Number.isFinite(+v) ? +v : d;
const color = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#24405c';
const r1 = v => Math.round(v * 10) / 10;
const inkOf = p => { if(!Array.isArray(p.ink)) p.ink = []; return p.ink; };
const ptsOf = s => { const a = []; for(let i = 0; i + 2 < s.p.length; i += 3) a.push({ x: num(s.p[i], 0), y: num(s.p[i + 1], 0), r: num(s.p[i + 2], .5) }); return a; };
const flat = a => [].concat(...a.map(q => [r1(q.x), r1(q.y), r1(q.r === undefined ? .5 : q.r)]));
function densify(a, step){
  const out = [a[0]];
  for(let i = 1; i < a.length; i++){
    const p = a[i - 1], q = a[i], n = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / step));
    for(let k = 1; k <= n; k++) out.push({ x: p.x + (q.x - p.x) * k / n, y: p.y + (q.y - p.y) * k / n, r: q.r });
  }
  return out;
}

/* ---------- vẽ một nét ra SVG ---------- */
function el(name, attrs){
  const e = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  return e;
}
function smooth(a){
  if(a.length < 3) return 'M' + a[0].x + ' ' + a[0].y + ' L' + (a[a.length - 1].x + .01) + ' ' + a[a.length - 1].y;
  let d = 'M' + a[0].x + ' ' + a[0].y;
  for(let i = 1; i < a.length - 1; i++) d += ' Q' + a[i].x + ' ' + a[i].y + ' ' + r1((a[i].x + a[i + 1].x) / 2) + ' ' + r1((a[i].y + a[i + 1].y) / 2);
  return d + ' L' + a[a.length - 1].x + ' ' + a[a.length - 1].y;
}
// Nét dày mỏng theo tốc độ tay và lực bút (bút máy, bút lông)
function ribbon(a, w, brush){
  if(a.length === 1) a = [a[0], { ...a[0], x: a[0].x + .5 }];
  let last = w;
  const wid = a.map((q, i) => {
    const p = a[i - 1] || a[i + 1];
    const speed = Math.min(1, Math.hypot(q.x - p.x, q.y - p.y) / 18);
    let v = brush ? w * (2.2 - speed * 1.5) * (.4 + q.r) : w * (1.5 - speed * .7) * (.6 + q.r * .8);
    v = last = last * .6 + v * .4;
    if(brush) v *= Math.min(1, .25 + i / 5, .25 + (a.length - 1 - i) / 5);
    return Math.max(.5, v) / 2;
  });
  const L = [], R = [];
  a.forEach((q, i) => {
    const p = a[Math.max(0, i - 1)], n = a[Math.min(a.length - 1, i + 1)];
    const len = Math.hypot(n.x - p.x, n.y - p.y) || 1, nx = -(n.y - p.y) / len, ny = (n.x - p.x) / len;
    L.push(r1(q.x + nx * wid[i]) + ' ' + r1(q.y + ny * wid[i]));
    R.push(r1(q.x - nx * wid[i]) + ' ' + r1(q.y - ny * wid[i]));
  });
  const cap = i => `M${a[i].x - wid[i]} ${a[i].y}a${wid[i]} ${wid[i]} 0 1 0 ${wid[i] * 2} 0a${wid[i]} ${wid[i]} 0 1 0 ${-wid[i] * 2} 0`;
  return 'M' + L.join('L') + 'L' + R.reverse().join('L') + 'Z' + cap(0) + cap(a.length - 1);
}
// Rải điểm cách đều dọc theo nét
function walk(a, gap){
  const out = [{ ...a[0], nx: 0, ny: 1 }];
  let left = gap;
  for(let i = 1; i < a.length; i++){
    const p = a[i - 1], q = a[i], len = Math.hypot(q.x - p.x, q.y - p.y);
    if(!len) continue;
    let d = left;
    for(; d <= len; d += gap) out.push({ x: p.x + (q.x - p.x) * d / len, y: p.y + (q.y - p.y) * d / len, nx: -(q.y - p.y) / len, ny: (q.x - p.x) / len });
    left = d - len;
  }
  return out;
}
const wavy = (a, amp, len) => walk(a, len / 8).map((q, i) => ({ x: r1(q.x + q.nx * amp * Math.sin(i * Math.PI / 4)), y: r1(q.y + q.ny * amp * Math.sin(i * Math.PI / 4)) }));
// Số "ngẫu nhiên" nhưng cố định theo vị trí, để nét không đổi mỗi lần vẽ lại
const rnd = (x, y, k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
// Ngòi dẹt đặt nghiêng 45 độ
function nib(a, w){
  if(a.length === 1) a = [a[0], { ...a[0], x: a[0].x + 1 }];
  const dx = w * .95, dy = -w * .95;
  let d = '';
  for(let i = 1; i < a.length; i++){
    const p = a[i - 1], q = a[i];
    let c = [[p.x + dx, p.y + dy], [q.x + dx, q.y + dy], [q.x - dx, q.y - dy], [p.x - dx, p.y - dy]];
    const area = c.reduce((n, u, j) => { const v = c[(j + 1) % 4]; return n + u[0] * v[1] - v[0] * u[1]; }, 0);
    if(area < 0) c.reverse();
    d += 'M' + c.map(u => r1(u[0]) + ' ' + r1(u[1])).join('L') + 'Z';
  }
  return d;
}
const STAMP = {
  sao: 'M0-10 2.9-3.1 10-3.1 4.5 1.6 6.2 8.6 0 4.6-6.2 8.6-4.5 1.6-10-3.1-2.9-3.1Z',
  timve: 'M0 8C-14-1-8-13 0-5 8-13 14-1 0 8Z'
};
function node(s){
  const g = el('g', {});
  g._s = s;
  if(s.t === 'st'){
    if(!STICKER_SET.has(s.s)) return g;
    const z = num(s.z, 90);
    g.appendChild(el('image', { href: 'art/' + s.s + '.svg', x: num(s.x, 0) - z / 2, y: num(s.y, 0) - z / 2, width: z, height: z }));
    return g;
  }
  const a = ptsOf(s);
  if(!a.length) return g;
  const c = color(s.c), w = Math.max(.5, num(s.w, 2)), o = Math.min(1, Math.max(.05, num(s.o, 1)));
  const line = (width, extra) => el('path', { d: smooth(a), fill: 'none', stroke: c, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...extra });
  g.setAttribute('opacity', o);
  if(s.t === 'hl' && (s.k === 'song' || s.k === 'gach')){
    if(s.k === 'song') g.appendChild(el('path', { d: smooth(wavy(a, w * .3, w * 2.4)), fill: 'none', stroke: c, 'stroke-width': w * .5, 'stroke-linecap': 'round' }));
    else g.appendChild(el('path', { d: walk(a, w * .45).map(q => `M${r1(q.x - w * .35)} ${r1(q.y + w / 2)}l${r1(w * .7)} ${r1(-w)}`).join(''), stroke: c, 'stroke-width': w * .16, 'stroke-linecap': 'round', fill: 'none' }));
    g.setAttribute('class', 'hl');
  }
  else if(s.t === 'hl'){
    const sq = String(s.k).endsWith('vuong');
    g.appendChild(line(w, { 'stroke-linecap': sq ? 'butt' : 'round', 'stroke-linejoin': sq ? 'miter' : 'round' }));
    g.setAttribute('class', 'hl');
  }
  else if(s.k === 'may' || s.k === 'long') g.appendChild(el('path', { d: ribbon(a, w, s.k === 'long'), fill: c }));
  else if(s.k === 'chi'){
    [[0, 0, .65], [.7, .4, .35], [-.5, -.6, .3]].forEach(([dx, dy, op]) =>
      g.appendChild(line(w * .7, { transform: `translate(${dx} ${dy})`, 'stroke-opacity': op, 'stroke-dasharray': '7 .6 3 .9' })));
  }
  else if(s.k === 'dut') g.appendChild(line(w, { 'stroke-dasharray': `${w * 3} ${w * 2.6}` }));
  else if(s.k === 'cham') g.appendChild(line(w * 1.5, { 'stroke-dasharray': `0 ${w * 3}` }));
  else if(s.k === 'vien'){ g.appendChild(line(w * 2.6)); g.appendChild(line(w * 1.2, { style: 'stroke:var(--paper,#fff)' })); }
  else if(s.k === 'bong'){ g.appendChild(line(w * 1.6, { transform: `translate(${w} ${w})`, 'stroke-opacity': .3 })); g.appendChild(line(w * 1.6)); }
  else if(s.k === 'bang'){
    g.appendChild(line(w * 6, { 'stroke-linecap': 'butt', 'stroke-opacity': .4 }));
    g.appendChild(line(w * 2.5, { 'stroke-dasharray': `0 ${w * 6}`, style: 'stroke:#fff', 'stroke-opacity': .9 }));
  }
  else if(s.k === 'thuphap') g.appendChild(el('path', { d: nib(a, w), fill: c, stroke: c, 'stroke-width': .5 }));
  else if(s.k === 'sap'){
    [-1, -.4, .2, .8].forEach((k, i) => g.appendChild(line(w * .75, { transform: `translate(${r1(k * w * .55)} ${r1(-k * w * .4)})`, 'stroke-opacity': .75, 'stroke-dasharray': `${2 + i} 1.6 ${5 - i} 1.2` })));
  }
  else if(s.k === 'nuoc'){ [[5, .16], [3.6, .18], [2, .22]].forEach(([k, op]) => g.appendChild(line(w * k, { 'stroke-opacity': op }))); g.setAttribute('class', 'hl'); }
  else if(s.k === 'phun'){
    let d = '';
    walk(a, 3).forEach(q => { for(let k = 0; k < 7; k++){ const r = w * 3 * Math.sqrt(rnd(q.x, q.y, k)), t = rnd(q.y, q.x, k + 9) * 6.283; d += `M${r1(q.x + r * Math.cos(t))} ${r1(q.y + r * Math.sin(t))}h.1`; } });
    g.appendChild(el('path', { d, stroke: c, 'stroke-width': Math.max(1, w * .5), 'stroke-linecap': 'round', fill: 'none' }));
  }
  else if(s.k === 'neon'){
    [[6, .14], [3.6, .3], [2, .9]].forEach(([k, op]) => g.appendChild(line(w * k, { 'stroke-opacity': op })));
    g.appendChild(line(w * .7, { style: 'stroke:#fff' }));
  }
  else if(s.k === 'cauvong'){
    const q = walk(a, 9);
    if(q.length < 2) g.appendChild(line(w * 1.6));
    for(let i = 1; i < q.length; i++) g.appendChild(el('path', { d: `M${r1(q[i - 1].x)} ${r1(q[i - 1].y)}L${r1(q[i].x)} ${r1(q[i].y)}`, stroke: `hsl(${(i * 14) % 360},85%,55%)`, 'stroke-width': w * 1.6, 'stroke-linecap': 'round' }));
  }
  else if(s.k === 'song') g.appendChild(el('path', { d: smooth(wavy(a, w * 1.8, w * 9)), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
  else if(STAMP.hasOwnProperty(s.k)) walk(a, w * 7).forEach((q, i) => g.appendChild(el('path', { d: STAMP[s.k], fill: c, transform: `translate(${r1(q.x)} ${r1(q.y)}) rotate(${i % 2 ? 14 : -14}) scale(${r1(w * (i % 3 ? 2.4 : 3) / 10)})` })));
  else g.appendChild(line(w));
  return g;
}
function bounds(s){
  if(s.t === 'st'){ const h = num(s.z, 90) / 2; return [s.x - h, s.y - h, s.x + h, s.y + h]; }
  const a = ptsOf(s), h = num(s.w, 2) / 2;
  return [Math.min(...a.map(q => q.x)) - h, Math.min(...a.map(q => q.y)) - h, Math.max(...a.map(q => q.x)) + h, Math.max(...a.map(q => q.y)) + h];
}
const unionBounds = list => list.map(bounds).reduce((u, b) => [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])]);

/* ---------- gắn lớp mực vào trang ---------- */
const sheetOf = page => [...spreadEl.querySelectorAll('.sheet')].find(s => s._page === page);
// Ảnh mẫu để đồ theo: nằm dưới mọi nét, không bị tẩy hay chọn nhầm, không in ra
function traceOf(page){
  const t = page.trace;
  return t && /^data:image\/(png|jpeg|webp|gif);base64,/.test(t.src) ? t : null;
}
const traceH = t => num(t.z, 420) * Math.min(5, Math.max(.2, num(t.r, 1)));
function draw(sheet){
  const t = traceOf(sheet._page), list = inkOf(sheet._page).map(node);
  if(t){
    const img = el('image', { href: t.src, x: num(t.x, 0), y: num(t.y, 0), width: num(t.z, 420), height: traceH(t), opacity: Math.min(1, Math.max(.05, num(t.o, .35))), class: 'trace' });
    if(t.g) img.style.filter = 'grayscale(1) contrast(1.7) brightness(1.1)';
    list.unshift(img);
  }
  sheet._ink.replaceChildren(...list);
}
function paint(sheet){
  const svg = sheet._ink, page = sheet._page;
  draw(sheet);
  grow(sheet);
  sheet.classList.toggle('marked', !!page.mark);
}
function fit(svg){
  const r = svg.getBoundingClientRect();
  if(r.width) svg.setAttribute('viewBox', `0 0 ${W} ${r.height * W / r.width}`);
}
// Trang tự dài ra để chứa hết nét đã viết trên máy rộng hơn
function grow(sheet){
  const ink = inkOf(sheet._page).filter(s => s.t === 'st' || (s.p && s.p.length));
  sheet.style.minHeight = '';
  const t = traceOf(sheet._page), low = Math.max(ink.length ? unionBounds(ink)[3] : 0, t ? num(t.y, 0) + traceH(t) : 0);
  if(low){
    const need = low * sheet.clientWidth / W + 40;
    if(need > sheet.offsetHeight) sheet.style.minHeight = need + 'px';
  }
  fit(sheet._ink);
}
const ro = new ResizeObserver(list => list.forEach(e => e.target._ink && fit(e.target._ink)));
function attach(sheet, page){
  sheet._page = page;
  const svg = el('svg', { class: 'ink', preserveAspectRatio: 'xMinYMin meet' });
  sheet._ink = svg;
  sheet.appendChild(svg);
  bind(svg, sheet);
  requestAnimationFrame(() => { if(sheet.isConnected){ paint(sheet); ro.observe(sheet); } });
}

/* ---------- hoàn tác ---------- */
function commit(page, before){
  const after = JSON.stringify(inkOf(page));
  if(after === before) return;
  undoStack.push({ page, before, after });
  if(undoStack.length > 80) undoStack.shift();
  redoStack = []; lastAct = 'ink';
  page.updated = Date.now(); queueSave(); syncButtons();
}
function step(from, to, key){
  const h = from.pop(); if(!h) return false;
  to.push(h);
  h.page.ink = JSON.parse(h[key]);
  clearSel();
  const s = sheetOf(h.page);
  if(s) paint(s); else { book.at = book.pages.indexOf(h.page); renderSpread(); }
  queueSave(); syncButtons();
  return true;
}
function undo(){
  if(lastAct === 'ink' && step(undoStack, redoStack, 'before')) return;
  if(tool === 'text' && focusBody()){ document.execCommand('undo'); activeBody.dispatchEvent(new Event('input')); }
  else step(undoStack, redoStack, 'before');
}
function redo(){
  if(lastAct === 'ink' && step(redoStack, undoStack, 'after')) return;
  if(tool === 'text' && focusBody()){ document.execCommand('redo'); activeBody.dispatchEvent(new Event('input')); }
  else step(redoStack, undoStack, 'after');
}
function syncButtons(){}
spreadEl.addEventListener('input', () => { lastAct = 'text'; });

/* ---------- thao tác bút trên trang ---------- */
const segDist = (p, a, b) => {
  const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
};
function hit(s, p, r){
  if(s.t === 'st') return Math.hypot(p.x - s.x, p.y - s.y) < r + s.z * .4;
  const a = ptsOf(s), rr = r + s.w / 2;
  return a.length === 1 ? Math.hypot(p.x - a[0].x, p.y - a[0].y) < rr : a.some((q, i) => i && segDist(p, a[i - 1], q) < rr);
}
function erase(sheet, p){
  const page = sheet._page, r = set.er.size / 2;
  let changed = false;
  const out = [];
  inkOf(page).forEach(s => {
    if(!hit(s, p, r)){ out.push(s); return; }
    changed = true;
    if(set.er.mode === 'whole' || s.t === 'st') return;
    // xóa bán phần: cắt nét thành các đoạn nằm ngoài vòng tẩy
    let run = [];
    const push = () => { if(run.length > 1) out.push({ ...s, p: flat(run) }); run = []; };
    densify(ptsOf(s), 3).forEach(q => { if(Math.hypot(q.x - p.x, q.y - p.y) < r + s.w / 2) push(); else run.push(q); });
    push();
  });
  if(changed){ page.ink = out; draw(sheet); }
}
// Gạch nguệch ngoạc qua lại nhiều lần lên nét cũ thì xóa nét đó
function isScribble(a){
  if(a.length < 12) return false;
  const b = unionBounds([{ t: 'pen', w: 0, p: flat(a) }]), diag = Math.hypot(b[2] - b[0], b[3] - b[1]);
  let len = 0, turns = 0, dir = 0, far = a[0].x;
  a.forEach((q, i) => {
    if(!i) return;
    len += Math.hypot(q.x - a[i - 1].x, q.y - a[i - 1].y);
    if(dir >= 0 && q.x < far - 8){ if(dir) turns++; dir = -1; far = q.x; }
    else if(dir <= 0 && q.x > far + 8){ if(dir) turns++; dir = 1; far = q.x; }
    else if((dir > 0 && q.x > far) || (dir < 0 && q.x < far)) far = q.x;
  });
  return turns >= 4 && len > diag * 3.2;
}
function snapLine(a, b){
  const len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x), stp = Math.PI / 12, near = Math.round(ang / stp) * stp;
  const t = Math.abs(ang - near) < .09 ? near : ang;
  return { x: a.x + len * Math.cos(t), y: a.y + len * Math.sin(t), r: b.r };
}
function shapePoints(kind, a, b){
  const x0 = a.x, y0 = a.y, x1 = b.x, y1 = b.y, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const P = (x, y) => ({ x, y, r: .5 });
  if(kind === 'line') return [[P(x0, y0), snapLine(a, b)]];
  if(kind === 'arrow'){
    const e = snapLine(a, b), t = Math.atan2(e.y - y0, e.x - x0), h = Math.min(22, Math.hypot(e.x - x0, e.y - y0) * .4);
    return [[P(x0, y0), e], [P(e.x - h * Math.cos(t - .5), e.y - h * Math.sin(t - .5)), e, P(e.x - h * Math.cos(t + .5), e.y - h * Math.sin(t + .5))]];
  }
  if(kind === 'rect') return [[P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), P(x0, y0)]];
  if(kind === 'tri') return [[P(cx, y0), P(x1, y1), P(x0, y1), P(cx, y0)]];
  const rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
  if(kind === 'ellipse') return [Array.from({ length: 49 }, (_, i) => P(cx + rx * Math.cos(i * Math.PI / 24), cy + ry * Math.sin(i * Math.PI / 24)))];
  return [Array.from({ length: 11 }, (_, i) => { const k = i % 2 ? .45 : 1, t = i * Math.PI / 5 - Math.PI / 2; return P(cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)); })];
}

function bind(svg, sheet){
  let act = null;
  const at = e => {
    const r = svg.getBoundingClientRect(), k = W / r.width;
    return { x: r1((e.clientX - r.left) * k), y: r1((e.clientY - r.top) * k), r: e.pointerType === 'pen' ? e.pressure : .5 };
  };
  svg.addEventListener('pointerdown', e => {
    if(act || tool === 'text' || e.button > 0) return;
    if(e.pointerType === 'touch' && !set.finger) return;
    e.preventDefault();
    closePanel();
    if(document.activeElement) document.activeElement.blur();
    svg.setPointerCapture(e.pointerId);
    const p = at(e), page = sheet._page;
    act = { id: e.pointerId, start: p, pts: [p], before: JSON.stringify(inkOf(page)) };
    activeBody = sheet.querySelector('.body');
    book.at = book.pages.indexOf(page);
    if(tool === 'trace') act.last = p;
    else if(tool === 'eraser') erase(sheet, p);
    else if(tool === 'lasso'){
      const inBox = sel && sel.page === page && (() => { const b = unionBounds(sel.list); return p.x >= b[0] - 8 && p.x <= b[2] + 8 && p.y >= b[1] - 8 && p.y <= b[3] + 8; })();
      if(inBox) act.drag = { last: p };
      else { clearSel(); act.loop = el(set.sel.shape === 'rect' ? 'rect' : 'path', { class: 'loop' }); svg.appendChild(act.loop); }
    }
    else {
      act.live = el('g', {}); svg.appendChild(act.live);
      if(tool === 'laser') act.live.setAttribute('class', 'laser');
    }
    if(tool === 'pen' || tool === 'hl') preview(act);
  });
  function strokeFrom(pts){
    const c = tool === 'hl' ? set.hl : set.pen;
    return { t: tool === 'hl' ? 'hl' : 'pen', k: c.k, c: c.c, w: c.w, o: c.o, p: flat(pts) };
  }
  function preview(a){
    if(!a.live) return;
    if(tool === 'laser'){ a.live.replaceChildren(el('path', { d: smooth(a.pts.length ? a.pts : [a.start]) })); return; }
    if(tool === 'shape') a.live.replaceChildren(...shapePoints(set.shape, a.start, a.pts[a.pts.length - 1]).map(l => node({ t: 'pen', k: 'bi', c: set.pen.c, w: set.pen.w, o: set.pen.o, p: flat(l) })));
    else a.live.replaceChildren(node(strokeFrom(a.pts)));
  }
  const straight = () => (tool === 'pen' || tool === 'hl') && (set.ruler || (tool === 'hl' && set.hl.k.startsWith('thang')));
  svg.addEventListener('pointermove', e => {
    if(!act || e.pointerId !== act.id) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (list.length ? list : [e]).forEach(ev => {
      const p = at(ev), last = act.pts[act.pts.length - 1];
      if(Math.hypot(p.x - last.x, p.y - last.y) < 1.2) return;
      if(tool === 'eraser') erase(sheet, p);
      act.pts.push(p);
    });
    const p = act.pts[act.pts.length - 1];
    if(tool === 'trace'){
      const t = traceOf(sheet._page);
      if(t){ t.x = r1(t.x + p.x - act.last.x); t.y = r1(t.y + p.y - act.last.y); act.last = p; draw(sheet); }
    }
    else if(tool === 'lasso'){
      if(act.drag){
        const dx = p.x - act.drag.last.x, dy = p.y - act.drag.last.y;
        act.drag.last = p; shift(dx, dy);
      } else if(set.sel.shape === 'rect'){
        const a = act.start;
        Object.entries({ x: Math.min(a.x, p.x), y: Math.min(a.y, p.y), width: Math.abs(p.x - a.x), height: Math.abs(p.y - a.y) }).forEach(([k, v]) => act.loop.setAttribute(k, v));
      } else act.loop.setAttribute('d', smooth(act.pts) + 'Z');
    } else if(tool !== 'eraser'){
      if(straight()) act.pts = [act.start, snapLine(act.start, p)];
      preview(act);
    }
  });
  const end = e => {
    if(!act || e.pointerId !== act.id) return;
    const a = act, page = sheet._page, p = a.pts[a.pts.length - 1];
    act = null;
    if(tool === 'trace'){ grow(sheet); queueSave(); return; }
    if(tool === 'lasso'){
      if(a.drag){ commit(page, a.before); grow(sheet); showSelBar(); }
      else { a.loop.remove(); if(a.pts.length > 2) select(sheet, a); }
      return;
    }
    if(tool === 'eraser'){
      commit(page, a.before);
      if(set.er.auto) setTool(prevTool);
      return;
    }
    if(tool === 'laser'){ a.live.classList.add('fade'); setTimeout(() => a.live.remove(), 1300); return; }
    a.live.remove();
    if(tool === 'shape'){
      if(Math.hypot(p.x - a.start.x, p.y - a.start.y) < 6) return;
      shapePoints(set.shape, a.start, p).forEach(l => inkOf(page).push({ t: 'pen', k: 'bi', c: set.pen.c, w: set.pen.w, o: set.pen.o, p: flat(densify(l, 6)) }));
    } else if(tool === 'pen' && set.er.scribble && !set.ruler && isScribble(a.pts) && inkOf(page).some(s => a.pts.some(q => s.t !== 'st' && hit(s, q, 2)))){
      page.ink = inkOf(page).filter(s => s.t === 'st' || !a.pts.some(q => hit(s, q, 2)));
    } else {
      inkOf(page).push(strokeFrom(straight() && a.pts.length > 1 ? densify(a.pts, 6) : a.pts));
    }
    commit(page, a.before);
    paint(sheet);
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  // Bút cảm ứng luôn để viết, không cuộn trang, kể cả khi đang tắt viết bằng ngón tay
  const noScroll = e => { if(tool !== 'text' && [...e.changedTouches].some(t => t.touchType === 'stylus')) e.preventDefault(); };
  svg.addEventListener('touchstart', noScroll, { passive: false });
  svg.addEventListener('touchmove', noScroll, { passive: false });
}

/* ---------- công cụ chọn ---------- */
function inside(p, poly){
  let c = false;
  for(let i = 0, j = poly.length - 1; i < poly.length; j = i++)
    if((poly[i].y > p.y) !== (poly[j].y > p.y) && p.x < (poly[j].x - poly[i].x) * (p.y - poly[i].y) / (poly[j].y - poly[i].y) + poly[i].x) c = !c;
  return c;
}
function select(sheet, a){
  const s = a.start, e = a.pts[a.pts.length - 1];
  const poly = set.sel.shape === 'rect' ? [s, { x: e.x, y: s.y }, e, { x: s.x, y: e.y }] : a.pts;
  const list = inkOf(sheet._page).filter(st => {
    if(!set.sel[st.t === 'st' ? 'st' : st.t === 'hl' ? 'hl' : 'ink']) return false;
    const pts = st.t === 'st' ? [{ x: st.x, y: st.y }] : ptsOf(st);
    return pts.filter(q => inside(q, poly)).length > pts.length / 2;
  });
  if(!list.length) return;
  sel = { page: sheet._page, sheet, list };
  outline(); showSelBar();
}
function outline(){
  if(!sel) return;
  const svg = sel.sheet._ink, b = unionBounds(sel.list);
  svg.querySelectorAll('.selbox').forEach(n => n.remove());
  svg.appendChild(el('rect', { class: 'selbox', x: b[0] - 6, y: b[1] - 6, width: b[2] - b[0] + 12, height: b[3] - b[1] + 12, rx: 8 }));
}
function transform(fx, fy, k){
  sel.list.forEach(s => {
    if(s.t === 'st'){ s.x = r1(fx(s.x)); s.y = r1(fy(s.y)); s.z = r1(s.z * k); }
    else { s.p = flat(ptsOf(s).map(q => ({ x: fx(q.x), y: fy(q.y), r: q.r }))); s.w = r1(s.w * k); }
  });
  draw(sel.sheet);
  outline();
}
const shift = (dx, dy) => { if(sel) transform(x => x + dx, y => y + dy, 1); };
function clearSel(){
  if(sel && sel.sheet._ink) sel.sheet._ink.querySelectorAll('.selbox').forEach(n => n.remove());
  sel = null; $('#selBar').hidden = true;
}
function showSelBar(){ $('#selBar').hidden = !sel; }
function selDo(what){
  if(!sel) return;
  const page = sel.page, sheet = sel.sheet, before = JSON.stringify(inkOf(page));
  const b = unionBounds(sel.list), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  if(what === 'del'){ page.ink = inkOf(page).filter(s => !sel.list.includes(s)); clearSel(); paint(sheet); }
  else if(what === 'dup'){
    const copy = sel.list.map(s => JSON.parse(JSON.stringify(s)));
    inkOf(page).push(...copy); sel.list = copy; shift(18, 18);
  }
  else if(what === 'big' || what === 'small'){ const k = what === 'big' ? 1.15 : 1 / 1.15; transform(x => cx + (x - cx) * k, y => cy + (y - cy) * k, k); }
  else if(what === 'color'){ sel.list.forEach(s => { if(s.t !== 'st') s.c = s.t === 'hl' ? set.hl.c : set.pen.c; }); transform(x => x, y => y, 1); }
  commit(page, before);
}

/* ---------- nhãn dán ---------- */
function addSticker(key){
  const body = activeBody || spreadEl.querySelector('.body');
  if(!body) return;
  const sheet = body.closest('.sheet'), svg = sheet._ink, r = svg.getBoundingClientRect(), desk = $('#desk').getBoundingClientRect();
  const k = W / r.width, visible = (Math.max(r.top, desk.top) + Math.min(r.bottom, desk.bottom - 160)) / 2;
  const before = JSON.stringify(inkOf(sheet._page));
  const s = { t: 'st', s: key, x: W / 2, y: r1(Math.max(70, (visible - r.top) * k)), z: 130 };
  inkOf(sheet._page).push(s);
  commit(sheet._page, before);
  setTool('lasso'); paint(sheet);
  sel = { page: sheet._page, sheet, list: [s] };
  outline(); showSelBar();
}

/* ---------- thanh công cụ đáy ---------- */
const DOCK = [
  ['pen', 'd-but', 'Bút'], ['hl', 'd-danhdau', 'Đánh dấu'], ['eraser', 'd-tay', 'Tẩy'], ['lasso', 'd-chon', 'Chọn'], ['text', 'd-chu', 'Gõ chữ'],
  ['sticker', 'd-nhan', 'Nhãn dán'], ['finger', 'd-tayviet', 'Viết bằng ngón tay'], null,
  ['image', 'i-anh', 'Ảnh'], ['trace', 'd-doanh', 'Đồ theo hình'], ['shape', 'd-hinhkhoi', 'Hình khối'], ['laser', 'd-laser', 'Bút chỉ laser'], ['ruler', 'd-thuoc', 'Thước kẻ'], null,
  ['calc', 'd-maytinh', 'Máy tính'], ['timer', 'd-dongho', 'Hẹn giờ'], ['mark', 'd-timsach', 'Đánh dấu trang']
];
const DRAW = ['pen', 'hl', 'eraser', 'lasso', 'shape', 'laser', 'trace'];
const PANELS = ['pen', 'hl', 'eraser', 'lasso', 'shape', 'sticker'];
const dock = $('#dock');
DOCK.forEach(d => {
  if(!d){ dock.appendChild(document.createElement('i')); return; }
  const [key, icon, name] = d, b = document.createElement('button');
  b.dataset.tool = key; b.title = name; b.setAttribute('aria-label', name);
  b.innerHTML = '<img src="art/' + icon + '.svg" alt="">';
  b.addEventListener('mousedown', e => e.preventDefault());
  b.onclick = () => press(key);
  dock.appendChild(b);
});
function press(key){
  if(key === 'finger'){ set.finger = !set.finger; saveSet(); syncDock(); toast(set.finger ? 'Đang viết được bằng ngón tay' : 'Ngón tay để cuộn trang, bút cảm ứng để viết'); return; }
  if(key === 'ruler'){ set.ruler = !set.ruler; saveSet(); if(set.ruler && tool !== 'pen' && tool !== 'hl') setTool('pen'); syncDock(); toast(set.ruler ? 'Thước kẻ bật: nét vẽ ra là đường thẳng' : 'Đã cất thước'); return; }
  if(key === 'image'){ setTool('text'); $('#imgIn').click(); return; }
  if(key === 'trace'){ if(traceOf(currentPage())){ setTool('trace'); } else $('#traceIn').click(); return; }
  if(key === 'calc'){ closePanel(); $('#calc').hidden = !$('#calc').hidden; return; }
  if(key === 'timer'){ closePanel(); $('#timer').hidden = !$('#timer').hidden; return; }
  if(key === 'mark'){
    const body = activeBody || spreadEl.querySelector('.body'); if(!body) return;
    const p = body._page; p.mark = !p.mark; body.closest('.sheet').classList.toggle('marked', p.mark);
    queueSave(); syncDock(); toast(p.mark ? 'Đã đánh dấu trang' : 'Đã bỏ đánh dấu'); return;
  }
  if(key === 'sticker'){ panelOpen === 'sticker' ? closePanel() : openPanel('sticker'); return; }
  if(tool === key && PANELS.includes(key)){ panelOpen === key ? closePanel() : openPanel(key); return; }
  setTool(key);
  if(key === 'shape') openPanel(key);
}
function setTool(t){
  if(tool === 'pen' || tool === 'hl') prevTool = tool;
  if(t !== 'lasso') clearSel();
  tool = t;
  closePanel();
  showTrace();
  if(t !== 'text' && document.activeElement) document.activeElement.blur();
  syncDock();
}
function syncDock(){
  const page = activeBody && activeBody._page;
  dock.querySelectorAll('button').forEach(b => {
    const k = b.dataset.tool;
    b.classList.toggle('on', k === tool || (k === 'finger' && set.finger) || (k === 'ruler' && set.ruler) || (k === 'mark' && !!(page && page.mark)));
  });
  const v = $('#bookView');
  v.classList.toggle('drawing', DRAW.includes(tool));
  v.classList.toggle('finger', set.finger);
}

/* ---------- bảng tùy chọn ---------- */
const panel = $('#panel');
panel.addEventListener('mousedown', e => { if(e.target.tagName !== 'INPUT') e.preventDefault(); });
function closePanel(){ panelOpen = null; panel.hidden = true; }
function make(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html !== undefined) e.innerHTML = html; return e; }
function choice(label, on, onclick, inner){
  const b = make('button', 'opt' + (on ? ' on' : ''), (inner || '') + '<span></span>');
  b.querySelector('span').textContent = label;
  b.onclick = onclick;
  return b;
}
function sample(s){
  const svg = el('svg', { viewBox: '0 0 60 34' });
  const pts = Array.from({ length: 25 }, (_, i) => ({ x: 6 + i * 2, y: 17 - 9 * Math.sin(i / 24 * Math.PI * 2), r: .5 }));
  svg.appendChild(node({ ...s, p: flat(s.k.startsWith('thang') ? [{ x: 8, y: 17 }, { x: 52, y: 17 }] : pts) }));
  return svg.outerHTML;
}
function slider(label, val, min, max, stp, oninput){
  const l = make('label', 'sl', '<span></span><input type="range"><b></b>');
  l.querySelector('span').textContent = label;
  const i = l.querySelector('input'), b = l.querySelector('b');
  Object.assign(i, { min, max, step: stp }); i.value = val; b.textContent = val;
  i.oninput = () => { b.textContent = i.value; oninput(+i.value); saveSet(); };
  return l;
}
function toggle(label, hint, val, onchange){
  const l = make('label', 'tg', '<div><b></b><small></small></div><input type="checkbox">');
  l.querySelector('b').textContent = label; l.querySelector('small').textContent = hint;
  const i = l.querySelector('input'); i.checked = val; i.onchange = () => { onchange(i.checked); saveSet(); };
  return l;
}
function penPanel(kind){
  const c = set[kind], kinds = kind === 'hl' ? HLS : PENS, base = kind === 'hl' ? { t: 'hl', w: 8, o: .6 } : { t: 'pen', w: 2.6, o: 1 };
  if(set.fav.some(f => f.t === kind)){
    const row = make('div', 'favs');
    set.fav.forEach((f, i) => {
      if(f.t !== kind || !kinds[f.k]) return;
      const b = make('button', 'fav', sample({ ...base, k: f.k, c: color(f.c) }));
      b.title = kinds[f.k] + ' (giữ để bỏ)';
      b.onclick = () => { Object.assign(c, { k: f.k, c: color(f.c), w: num(f.w, c.w), o: num(f.o, c.o) }); saveSet(); openPanel(kind); };
      b.oncontextmenu = e => { e.preventDefault(); set.fav.splice(i, 1); saveSet(); openPanel(kind); };
      row.appendChild(b);
    });
    panel.appendChild(row);
  }
  const grid = make('div', 'opts');
  Object.entries(kinds).forEach(([k, name]) => grid.appendChild(choice(name, c.k === k, () => { c.k = k; saveSet(); openPanel(kind); }, sample({ ...base, k, c: c.c }))));
  panel.appendChild(grid);
  const cols = make('div', 'colors');
  (kind === 'hl' ? HL_COLORS : PEN_COLORS).forEach(col => {
    const b = make('button', 'dot' + (c.c === col ? ' on' : ''));
    b.style.background = col; b.setAttribute('aria-label', 'Màu ' + col);
    b.onclick = () => { c.c = col; saveSet(); openPanel(kind); };
    cols.appendChild(b);
  });
  const custom = make('input', 'dot'); custom.type = 'color'; custom.value = c.c; custom.title = 'Chọn màu khác';
  custom.onchange = () => { c.c = custom.value; saveSet(); openPanel(kind); };
  cols.appendChild(custom);
  panel.appendChild(cols);
  panel.appendChild(slider('Kích cỡ', c.w, kind === 'hl' ? 8 : 1, kind === 'hl' ? 40 : 12, kind === 'hl' ? 1 : .2, v => c.w = v));
  panel.appendChild(slider('Độ đậm', c.o, .1, 1, .05, v => c.o = v));
  const f = make('button', 'wide', '★ Thêm vào yêu thích');
  f.onclick = () => { set.fav.unshift({ t: kind, k: c.k, c: c.c, w: c.w, o: c.o }); set.fav.length = Math.min(set.fav.length, 12); saveSet(); openPanel(kind); };
  panel.appendChild(f);
}
function openPanel(key){
  const top = panel.scrollTop, same = panelOpen === key;
  panelOpen = key; panel.innerHTML = ''; panel.hidden = false;
  if(key === 'pen' || key === 'hl') penPanel(key);
  else if(key === 'eraser'){
    const g = make('div', 'opts two');
    [['whole', 'Cả nét'], ['part', 'Một phần']].forEach(([k, n]) => g.appendChild(choice(n, set.er.mode === k, () => { set.er.mode = k; saveSet(); openPanel(key); })));
    panel.appendChild(g);
    panel.appendChild(slider('Kích cỡ', set.er.size, 6, 70, 2, v => set.er.size = v));
    panel.appendChild(toggle('Tự quay về bút', 'Nhấc tẩy lên là dùng lại bút vừa viết.', set.er.auto, v => set.er.auto = v));
    panel.appendChild(toggle('Gạch nguệch ngoạc để xóa', 'Đang cầm bút, gạch qua lại lên nét cũ là xóa.', set.er.scribble, v => set.er.scribble = v));
    const all = make('button', 'wide danger', 'Xóa hết nét trên trang này');
    all.onclick = () => {
      const body = activeBody; if(!body || !inkOf(body._page).length || !confirm('Xóa mọi nét vẽ và nhãn dán trên trang này?')) return;
      const before = JSON.stringify(body._page.ink); body._page.ink = []; paint(body.closest('.sheet')); commit(body._page, before); closePanel();
    };
    panel.appendChild(all);
  }
  else if(key === 'lasso'){
    const g = make('div', 'opts two');
    [['rect', 'Khung vuông'], ['free', 'Vẽ tự do']].forEach(([k, n]) => g.appendChild(choice(n, set.sel.shape === k, () => { set.sel.shape = k; saveSet(); openPanel(key); })));
    panel.appendChild(g);
    panel.appendChild(toggle('Chọn nét bút', 'Bút mực, bút chì, hình khối.', set.sel.ink, v => set.sel.ink = v));
    panel.appendChild(toggle('Chọn nét đánh dấu', 'Các nét tô màu.', set.sel.hl, v => set.sel.hl = v));
    panel.appendChild(toggle('Chọn nhãn dán', 'Hình dán trên trang.', set.sel.st, v => set.sel.st = v));
  }
  else if(key === 'shape'){
    const g = make('div', 'opts');
    Object.entries(SHAPES).forEach(([k, n]) => {
      const svg = el('svg', { viewBox: '0 0 60 34' });
      shapePoints(k, { x: 14, y: 4, r: .5 }, { x: 46, y: 30, r: .5 }).forEach(l => svg.appendChild(node({ t: 'pen', k: 'bi', c: set.pen.c, w: 2, o: 1, p: flat(l) })));
      g.appendChild(choice(n, set.shape === k, () => { set.shape = k; saveSet(); closePanel(); }, svg.outerHTML));
    });
    panel.appendChild(g);
    panel.appendChild(make('p', 'hint', 'Kéo trên trang để vẽ. Màu và độ dày lấy theo bút.'));
  }
  else if(key === 'sticker'){
    Object.entries(STICKERS).forEach(([cat, keys]) => {
      const h = make('h4'); h.textContent = cat; panel.appendChild(h);
      const g = make('div', 'stickers');
      keys.forEach(k => {
        const b = make('button', '', '<img alt="" src="art/' + k + '.svg">');
        b.setAttribute('aria-label', 'Nhãn ' + k);
        b.onclick = () => { closePanel(); addSticker(k); };
        g.appendChild(b);
      });
      panel.appendChild(g);
    });
  }
  if(same) panel.scrollTop = top;
}

/* ---------- đồ theo hình ---------- */
const currentBody = () => activeBody || spreadEl.querySelector('.body');
const currentPage = () => currentBody() && currentBody()._page;
const bar = $('#traceBar');
function showTrace(){
  const page = book && currentPage(), t = page && traceOf(page);
  bar.hidden = !t || !['trace', 'pen', 'hl', 'eraser', 'shape'].includes(tool);
  if(!t) return;
  $('#trO').value = Math.round(num(t.o, .35) * 100);
  $('#trZ').value = num(t.z, 420);
  $('#trG').checked = !!t.g;
  $('#trMove').classList.toggle('pri', tool === 'trace');
  $('#trDraw').classList.toggle('pri', tool !== 'trace');
}
function changeTrace(fn){
  const page = currentPage(), t = page && traceOf(page);
  if(!t) return;
  fn(t); page.updated = Date.now();
  const s = sheetOf(page); draw(s); grow(s); queueSave();
}
$('#trO').oninput = e => changeTrace(t => t.o = e.target.value / 100);
$('#trZ').oninput = e => changeTrace(t => { const z = +e.target.value, cx = t.x + t.z / 2; t.x = r1(cx - z / 2); t.z = z; });
$('#trG').onchange = e => changeTrace(t => t.g = e.target.checked);
$('#trMove').onclick = () => setTool('trace');
$('#trDraw').onclick = () => setTool('pen');
$('#trNew').onclick = () => $('#traceIn').click();
$('#trDel').onclick = () => {
  const page = currentPage();
  if(!page || !confirm('Bỏ ảnh mẫu khỏi trang này? Nét bạn đã vẽ vẫn giữ nguyên.')) return;
  delete page.trace; paint(sheetOf(page)); queueSave(); setTool('pen');
};
$('#traceIn').onchange = e => {
  const f = e.target.files[0]; e.target.value = '';
  const page = currentPage();
  if(!f || !page) return;
  shrink(f).then(src => {
    const im = new Image();
    im.onload = () => {
      const sheet = sheetOf(page);
      if(!sheet) return;
      const r = im.height / im.width, z = Math.min(520, 620 / r);
      page.trace = { src, x: r1((W - z) / 2), y: 120, z: r1(z), r: Math.round(r * 1000) / 1000, o: .35, g: false };
      page.updated = Date.now();
      setTool('pen'); paint(sheet); queueSave();
      toast('Ảnh mẫu đã mờ sẵn. Cứ vẽ đè lên để đồ theo.');
    };
    im.src = src;
  }).catch(() => toast('Không đọc được ảnh'));
};

/* ---------- phím tắt, nút trên ---------- */
$('#undoBtn').onclick = undo;
$('#redoBtn').onclick = redo;
['#undoBtn', '#redoBtn'].forEach(s => $(s).addEventListener('mousedown', e => e.preventDefault()));
document.querySelectorAll('#selBar button').forEach(b => b.onclick = () => selDo(b.dataset.sel));
document.addEventListener('keydown', e => {
  if(!book || /INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable) return;
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.shiftKey ? redo() : undo(); }
  else if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y'){ e.preventDefault(); redo(); }
  else if(sel && (e.key === 'Delete' || e.key === 'Backspace')){ e.preventDefault(); selDo('del'); }
});
spreadEl.addEventListener('focusin', () => syncDock());
spreadEl.addEventListener('pointerup', () => showTrace());

/* ---------- máy tính ---------- */
// Tự phân tích biểu thức, không dùng eval
function calc(src){
  const s = src.replace(/\s/g, '').replace(/,/g, '.').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  const tk = s.match(/\d+\.?\d*|\.\d+|sin|cos|tan|log|ln|√|π|[-+*/^()%!]/g) || [];
  if(!tk.length || tk.join('') !== s) return NaN;
  let i = 0;
  const peek = () => tk[i], next = () => tk[i++];
  const expr = () => { let v = term(); while(peek() === '+' || peek() === '-') v = next() === '+' ? v + term() : v - term(); return v; };
  const term = () => {
    let v = unary();
    for(;;){
      if(peek() === '*'){ next(); v *= unary(); }
      else if(peek() === '/'){ next(); v /= unary(); }
      else if(peek() && /^(\(|π|√|sin|cos|tan|log|ln)$/.test(peek())) v *= unary();
      else return v;
    }
  };
  const unary = () => { if(peek() === '-'){ next(); return -unary(); } if(peek() === '+'){ next(); return unary(); } return power(); };
  const power = () => { const v = post(); if(peek() === '^'){ next(); return Math.pow(v, unary()); } return v; };
  const post = () => {
    let v = atom();
    while(peek() === '%' || peek() === '!'){
      if(next() === '%') v /= 100;
      else { if(v < 0 || v > 170 || v % 1) return NaN; let f = 1; for(let k = 2; k <= v; k++) f *= k; v = f; }
    }
    return v;
  };
  const rad = d => d * Math.PI / 180;
  const atom = () => {
    const t = next();
    if(t === '('){ const v = expr(); if(peek() === ')') next(); return v; }
    if(t === 'π') return Math.PI;
    if(t === '√') return Math.sqrt(post());
    const fn = { sin: x => Math.sin(rad(x)), cos: x => Math.cos(rad(x)), tan: x => Math.tan(rad(x)), log: Math.log10, ln: Math.log }[t];
    if(fn) return fn(post());
    return t === undefined ? NaN : Number(t);
  };
  const v = expr();
  return i === tk.length ? v : NaN;
}
function asFraction(v){
  if(!Number.isFinite(v) || Number.isInteger(v)) return '';
  for(let d = 2; d <= 1000; d++){
    const n = Math.round(v * d);
    if(Math.abs(n / d - v) < 1e-10) return n + '/' + d;
  }
  return '';
}
const cIn = $('#calcIn'), cOut = $('#calcOut');
let cRes = '';
function calcShow(){
  const v = calc(cIn.value);
  cRes = Number.isFinite(v) ? Number(v.toPrecision(12)).toLocaleString('vi-VN', { maximumFractionDigits: 10 }) : '';
  const f = asFraction(v);
  cOut.textContent = cRes ? '= ' + (f ? f + ' ≈ ' : '') + cRes : cIn.value ? '…' : '';
}
['(', ')', '^', '√', '%', 'C', 'sin', 'cos', 'tan', 'log', 'ln', 'π', '7', '8', '9', '÷', '!', '⌫', '4', '5', '6', '×', 'x²', '', '1', '2', '3', '−', '', '', '0', ',', '=', '+'].forEach(k => {
  const b = make('button', /\d|,/.test(k) ? 'd' : '');
  b.textContent = k;
  if(!k) b.style.visibility = 'hidden';
  b.onclick = () => {
    if(k === 'C') cIn.value = '';
    else if(k === '⌫') cIn.value = cIn.value.slice(0, -1);
    else if(k === '=') { if(cRes) cIn.value = cRes.replace(/\./g, ''); }
    else cIn.value += k === 'x²' ? '^2' : /sin|cos|tan|log|ln/.test(k) ? k + '(' : k;
    calcShow();
  };
  $('#calcKeys').appendChild(b);
});
cIn.oninput = calcShow;
$('#calcIns').onclick = () => {
  if(!cRes){ toast('Chưa có kết quả'); return; }
  const text = cIn.value + ' ' + cOut.textContent;
  setTool('text'); $('#calc').hidden = true;
  insertHTML('<div>' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</div>');
};

/* ---------- hẹn giờ ---------- */
let tLeft = 0, tUp = false, tRun = null, tBase = 0, tStart = 0;
const tFace = $('#tFace');
const clock = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function tick(){
  const gone = (Date.now() - tStart) / 1000;
  const v = tUp ? tBase + gone : Math.max(0, tBase - gone);
  tLeft = v; tFace.textContent = clock(Math.ceil(v - (tUp ? .999 : 0)));
  if(!tUp && v <= 0){ tStop(); ring(); toast('Hết giờ!'); $('#timer').hidden = false; }
}
function tStop(){ clearInterval(tRun); tRun = null; $('#tGo').textContent = 'Chạy'; }
function ring(){
  try{
    const a = new (window.AudioContext || window.webkitAudioContext)();
    [0, .25, .5].forEach(d => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g).connect(a.destination); o.start(a.currentTime + d); o.stop(a.currentTime + d + .15); });
    setTimeout(() => a.close(), 1200);
  }catch(e){}
}
function tSet(min){ tStop(); tUp = min === 0; tLeft = tBase = min * 60; tFace.textContent = clock(tLeft); }
document.querySelectorAll('[data-min]').forEach(b => b.onclick = () => tSet(+b.dataset.min));
$('#tGo').onclick = () => {
  if(tRun){ tick(); tBase = tLeft; tStop(); return; }
  if(!tUp && tLeft <= 0) tSet(5);
  tBase = tLeft; tStart = Date.now(); tRun = setInterval(tick, 200); $('#tGo').textContent = 'Tạm dừng';
};
$('#tReset').onclick = () => tSet(tUp ? 0 : 5);
tSet(5);
document.querySelectorAll('.float .x').forEach(b => b.onclick = () => b.closest('.float').hidden = true);

/* ---------- cho index.html gọi ---------- */
window.INK = {
  attach,
  get tool(){ return tool; },
  sync(){ syncDock(); showTrace(); },
  reset(){ undoStack = []; redoStack = []; lastAct = 'text'; clearSel(); closePanel(); tool = 'text'; $('#calc').hidden = true; $('#traceBar').hidden = true; syncDock(); },
  leavePage(){ clearSel(); closePanel(); ro.disconnect(); },
  // ảnh lớp mực để in kèm trang
  print(page){
    const ink = inkOf(page);
    if(!ink.length) return null;
    const svg = el('svg', { class: 'printink', viewBox: `0 0 ${W} ${unionBounds(ink)[3] + 20}` });
    svg.append(...ink.map(node));
    return svg;
  }
};
})();
