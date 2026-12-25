// Service worker: lưu app để mở được khi ngoại tuyến.
// Mạng trước, nếu không có mạng thì dùng bản đã lưu.
const CACHE = 'so-tay-v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-512.png',
  './art/i-bang.svg', './art/i-anh.svg', './art/i-ve.svg', './art/i-so-do.svg', './art/i-bieu-do.svg', './art/i-duong-ke.svg', './art/i-nen.svg', './art/i-in.svg', './art/i-cham.svg', './art/i-so.svg', './art/i-muc-luc.svg', './art/ke-so.svg', './art/trang-trong.svg', './art/icon-app.svg',
  './art/bia-meo.svg', './art/bia-cho.svg', './art/bia-ca.svg', './art/bia-hoa.svg', './art/bia-nui.svg', './art/bia-ech.svg', './art/bia-vu-tru.svg', './art/bia-dua.svg', './art/goc-meo.svg', './art/goc-cho.svg', './art/goc-ca.svg', './art/goc-hoa.svg', './art/goc-nui.svg', './art/goc-ech.svg', './art/goc-vu-tru.svg', './art/goc-dua.svg', './art/bia-tho.svg', './art/bia-cu.svg', './art/bia-gau.svg', './art/bia-ca-voi.svg', './art/bia-xuong-rong.svg', './art/bia-nam.svg', './art/bia-bach-tuoc.svg', './art/bia-canh-cut.svg', './art/goc-tho.svg', './art/goc-cu.svg', './art/goc-gau.svg', './art/goc-ca-voi.svg', './art/goc-xuong-rong.svg', './art/goc-nam.svg', './art/goc-bach-tuoc.svg', './art/goc-canh-cut.svg', './art/goc-tron.svg', './art/bang-dinh.svg', './art/gach-chan.svg', './art/vong-gay.svg', './ink.js', './ink.css', './journal.js', './journal.css', './voice.js', './lock.js', './art/cx-1.svg', './art/cx-2.svg', './art/cx-3.svg', './art/cx-4.svg', './art/cx-5.svg', './art/tt-gio.svg', './art/tt-giong.svg', './art/tt-lanh.svg', './art/tt-may.svg', './art/tt-mua.svg', './art/tt-nang.svg', './art/d-lich.svg', './art/d-but.svg', './art/d-doanh.svg', './art/d-chon.svg', './art/d-chu.svg', './art/d-danhdau.svg', './art/d-dongho.svg', './art/d-hinhkhoi.svg', './art/d-hoantac.svg', './art/d-lamlai.svg', './art/d-laser.svg', './art/d-maytinh.svg', './art/d-nhan.svg', './art/d-tay.svg', './art/d-tayviet.svg', './art/d-themtrang.svg', './art/d-thuoc.svg', './art/d-timsach.svg', './art/n-bong.svg', './art/n-bongden.svg', './art/n-chuy.svg', './art/n-co.svg', './art/n-dung.svg', './art/n-ghim.svg', './art/n-hoa5.svg', './art/n-la.svg', './art/n-mattroi.svg', './art/n-may.svg', './art/n-muiten.svg', './art/n-sach.svg', './art/n-sao.svg', './art/n-tim.svg', './art/n-tra.svg', './art/n-tulip.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if(e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});

// Bấm vào thông báo nhắc viết thì mở lại app
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list.length ? list[0].focus() : self.clients.openWindow('./')));
});
