// Khóa mật khẩu và nhắc viết hằng ngày.
// Khóa là lớp che trong app (dữ liệu trong máy không được mã hóa). Mật khẩu chỉ lưu dạng băm PBKDF2.
(() => {
'use strict';
const LOCK = 'so-tay-lock', REMIND = 'so-tay-remind';
const q = s => document.querySelector(s);
const get = k => { try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));
async function hash(text, salt){
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(text), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 200000 }, key, 256));
}
const tidy = code => code.toUpperCase().replace(/[^0-9A-F]/g, '');

/* ---------- màn hình khóa ---------- */
function lock(){
  if(!get(LOCK)) return;
  if(document.activeElement) document.activeElement.blur();
  document.documentElement.classList.add('locked');
  q('#lockPass').value = ''; q('#lockCode').value = ''; q('#lockMsg').textContent = '';
  q('#lockForgot').hidden = true;
}
function unlock(){ document.documentElement.classList.remove('locked'); }
let wrong = 0, busy = false;
async function attempt(text, salt, want){
  if(busy) return false;
  busy = true;
  q('#lockMsg').textContent = 'Đang kiểm tra…';
  await new Promise(r => setTimeout(r, Math.min(wrong, 10) * 500));   // sai càng nhiều, chờ càng lâu
  const ok = await hash(text, salt) === want;
  busy = false;
  wrong = ok ? 0 : wrong + 1;
  return ok;
}
q('#lockForm').onsubmit = async e => {
  e.preventDefault();
  const l = get(LOCK);
  if(!l) return unlock();
  if(await attempt(q('#lockPass').value, l.salt, l.hash)){ q('#lockPass').value = ''; unlock(); }
  else q('#lockMsg').textContent = 'Mật khẩu chưa đúng.';
};
q('#lockAsk').onclick = () => { q('#lockForgot').hidden = false; q('#lockCode').focus(); };
q('#lockReset').onclick = async () => {
  const l = get(LOCK);
  if(!l) return unlock();
  if(await attempt(tidy(q('#lockCode').value), l.rsalt, l.rhash)){
    localStorage.removeItem(LOCK); unlock(); toast('Đã gỡ khóa. Bạn có thể đặt mật khẩu mới.');
  } else q('#lockMsg').textContent = 'Mã khôi phục chưa đúng.';
};
// Rời app quá 1 phút thì khóa lại (không khóa giữa lúc đang ghi âm)
let away = 0;
document.addEventListener('visibilitychange', () => {
  if(document.hidden) away = Date.now();
  else { if(away && Date.now() - away > 60000 && !(window.VOICE && VOICE.busy())) lock(); check(); }
});

/* ---------- cài đặt khóa ---------- */
function showSettings(){
  const has = !!get(LOCK), r = get(REMIND) || {};
  q('#lkOld').hidden = !has; q('#lkNow').hidden = !has; q('#lkOff').hidden = !has; q('#lkCode').hidden = true;
  q('#lkSet').textContent = has ? 'Đổi mật khẩu' : 'Đặt mật khẩu';
  q('#lkState').textContent = has ? 'Đang bật. Mở app phải nhập mật khẩu.' : 'Đang tắt.';
  ['#lkOld', '#lkNew', '#lkAgain'].forEach(s => q(s).value = '');
  q('#rmOn').checked = !!r.on; q('#rmTime').value = r.time || '20:00';
  noteState();
}
q('#setBtn').onclick = () => { openM('#mSet'); showSettings(); };
async function oldOk(){
  const l = get(LOCK);
  if(!l) return true;
  if(await hash(q('#lkOld').value, l.salt) === l.hash) return true;
  toast('Mật khẩu cũ chưa đúng'); return false;
}
q('#lkSet').onclick = async () => {
  if(!window.crypto || !crypto.subtle) return toast('Trình duyệt này không hỗ trợ khóa. Hãy mở app qua địa chỉ https.');
  const a = q('#lkNew').value, b = q('#lkAgain').value;
  if(a.length < 4) return toast('Mật khẩu cần ít nhất 4 ký tự');
  if(a !== b) return toast('Hai lần nhập chưa giống nhau');
  if(!await oldOk()) return;
  const code = random(6).toUpperCase(), salt = random(16), rsalt = random(16);
  localStorage.setItem(LOCK, JSON.stringify({ salt, hash: await hash(a, salt), rsalt, rhash: await hash(code, rsalt) }));
  showSettings();
  q('#lkCode').hidden = false;
  q('#lkCodeText').textContent = code.match(/.{4}/g).join('-');
};
q('#lkOff').onclick = async () => {
  if(!await oldOk()) return;
  localStorage.removeItem(LOCK); showSettings(); toast('Đã tắt khóa');
};
q('#lkNow').onclick = () => { closeM(); lock(); };

/* ---------- nhắc viết hằng ngày ---------- */
function saveRemind(){
  const old = get(REMIND) || {}, time = q('#rmTime').value || '20:00';
  localStorage.setItem(REMIND, JSON.stringify({ on: q('#rmOn').checked, time, last: time === old.time ? old.last : '' }));
  check();
}
q('#rmOn').onchange = saveRemind; q('#rmTime').onchange = saveRemind;
function noteState(){
  const b = q('#rmNote');
  b.hidden = !('Notification' in window);
  if(!b.hidden){ b.disabled = Notification.permission !== 'default';
    b.textContent = Notification.permission === 'granted' ? 'Thông báo: đã bật' : Notification.permission === 'denied' ? 'Thông báo: đã chặn' : 'Bật thông báo'; }
}
q('#rmNote').onclick = () => Notification.requestPermission().then(noteState);
function notify(){
  if(!('Notification' in window) || Notification.permission !== 'granted') return;
  const title = 'Đến giờ viết sổ', opt = { body: 'Hôm nay bạn chưa viết trang nào.', icon: 'icon-180.png', tag: 'so-tay-nhac' };
  const plain = () => { try{ new Notification(title, opt); }catch(e){} };
  if(navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r ? r.showNotification(title, opt) : plain());
  else plain();
}
function check(){
  const r = get(REMIND);
  if(!r || !r.on || !window.JOURNAL){ q('#remindBar').hidden = true; return; }
  const d = new Date(), today = d.toDateString(), now = d.toTimeString().slice(0, 5);
  if(JOURNAL.writtenToday()){ q('#remindBar').hidden = true; return; }
  if(now < r.time || r.last === today) return;
  localStorage.setItem(REMIND, JSON.stringify({ ...r, last: today }));
  q('#remindBar').hidden = false;
  if(document.hidden) notify();
}
q('#remindGo').onclick = () => { q('#remindBar').hidden = true; closeM(); JOURNAL.today(); };
q('#remindNo').onclick = () => q('#remindBar').hidden = true;
// Sự kiện lặp hằng ngày trong lịch của máy: nhắc được cả khi app đã đóng
q('#rmIcs').onclick = () => {
  const [h, m] = (q('#rmTime').value || '20:00').split(':'), d = new Date(), p = n => String(n).padStart(2, '0');
  const day = '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate());
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//So tay//VI', 'BEGIN:VEVENT', 'UID:so-tay-nhac-viet',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + day + 'T' + h + m + '00', 'DURATION:PT15M',
    'RRULE:FREQ=DAILY', 'SUMMARY:Viết sổ tay', 'DESCRIPTION:' + location.href.split('?')[0],
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Đến giờ viết sổ', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
  download(new Blob([ics], { type: 'text/calendar' }), 'nhac-viet-so-tay.ics');
};
setInterval(check, 30000);
setTimeout(check, 1500);
window.LOCKER = { lock };
if(get(LOCK)) lock();
})();
