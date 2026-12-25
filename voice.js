// Ghi âm vào trang sổ. Âm thanh nằm trong IndexedDB (localStorage quá nhỏ), trang chỉ giữ mã bản ghi.
(() => {
'use strict';
const q = s => document.querySelector(s);
const MAX = 30 * 60;
let dbp = null;
function db(){
  return dbp || (dbp = new Promise((ok, fail) => {
    const r = indexedDB.open('so-tay-audio', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('a');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => { dbp = null; fail(r.error); };
  }));
}
function run(mode, fn){
  return db().then(d => new Promise((ok, fail) => {
    const t = d.transaction('a', mode), r = fn(t.objectStore('a'));
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => fail(t.error);
  }));
}
const save = (id, blob) => run('readwrite', s => s.put(blob, id));
const read = id => run('readonly', s => s.get(id));
const remove = id => run('readwrite', s => s.delete(id));
const list = p => Array.isArray(p.audio) ? p.audio.filter(a => a && typeof a.id === 'string') : [];
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

let rec = null, starting = false;
async function start(page, done){
  if(rec || starting) return toast('Đang ghi âm rồi');
  if(!navigator.mediaDevices || !window.MediaRecorder) return toast('Trình duyệt này không ghi âm được');
  starting = true;
  let stream;
  try{ stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch(e){ starting = false; return toast('Chưa dùng được micro. Hãy cho phép micro trong trình duyệt.'); }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
  const mr = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 48000 });
  const chunks = [], from = Date.now();
  mr.ondataavailable = e => { if(e.data.size) chunks.push(e.data); };
  mr.onstop = async () => {
    clearInterval(rec.timer); rec = null;
    stream.getTracks().forEach(t => t.stop());
    q('#recBar').hidden = true;
    if(!chunks.length) return toast('Bản ghi trống');
    const id = 'r' + uid(), blob = new Blob(chunks, { type: (mr.mimeType || 'audio/webm').split(';')[0] });
    try{ await save(id, blob); }
    catch(e){ download(blob, 'ghi-am-' + id + '.' + (blob.type.includes('mp4') ? 'm4a' : 'webm')); return toast('Máy đầy bộ nhớ, bản ghi được tải xuống thành tệp.'); }
    page.audio = [...list(page), { id, at: from, dur: Math.round((Date.now() - from) / 1000) }];
    page.updated = Date.now(); persist(); done();
  };
  rec = { mr, timer: setInterval(() => {
    const s = (Date.now() - from) / 1000;
    q('#recTime').textContent = clock(s);
    if(s >= MAX) stop();
  }, 500) };
  starting = false;
  mr.start(1000);
  q('#recTime').textContent = '0:00';
  q('#recBar').hidden = false;
}
function stop(){ if(rec && rec.mr.state !== 'inactive') rec.mr.stop(); }
q('#recStop').onclick = stop;

/* ---------- các bản ghi trên trang ---------- */
const urls = new Map();
function render(box, page, changed){
  box.innerHTML = '';
  list(page).forEach(a => {
    const row = document.createElement('div'), label = document.createElement('small'), del = document.createElement('button');
    label.textContent = new Date(a.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' · ' + clock(a.dur || 0);
    del.textContent = '✕'; del.title = 'Xóa bản ghi';
    del.onclick = () => {
      if(!confirm('Xóa bản ghi ' + label.textContent + '? Không khôi phục được.')) return;
      page.audio = list(page).filter(x => x.id !== a.id); page.updated = Date.now(); persist();
      drop([{ audio: [a] }]); changed();
    };
    row.append(label);
    const player = document.createElement('audio');
    player.controls = true; player.preload = 'metadata';
    const use = url => player.src = url;
    if(urls.has(a.id)) use(urls.get(a.id));
    else read(a.id).then(blob => {
      if(!blob){ label.textContent += ' (không còn tệp trên máy này)'; player.remove(); return; }
      if(!urls.has(a.id)) urls.set(a.id, URL.createObjectURL(blob));
      use(urls.get(a.id));
    }).catch(() => player.remove());
    row.append(player, del);
    box.appendChild(row);
  });
}
function drop(pages){
  pages.forEach(p => list(p).forEach(a => {
    if(urls.has(a.id)){ URL.revokeObjectURL(urls.get(a.id)); urls.delete(a.id); }
    remove(a.id).catch(() => {});
  }));
}

/* ---------- đưa vào và lấy ra khỏi bản sao lưu JSON ---------- */
const toData = blob => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(blob); });
async function pack(books){
  const out = {};
  for(const b of books) for(const p of b.pages) for(const a of list(p)){
    const blob = await read(a.id);
    if(blob) out[a.id] = await toData(blob);
  }
  return out;
}
async function unpack(map){
  for(const [id, url] of Object.entries(map || {})){
    if(typeof url !== 'string' || !/^data:(audio|video)\/(mp4|webm|ogg|mpeg|wav)[;,]/.test(url)) continue;
    await save(id, await (await fetch(url)).blob());
  }
}
window.VOICE = { start, render, drop, pack, unpack, list, busy: () => !!rec || starting };
})();
