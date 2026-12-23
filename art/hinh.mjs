// Hình của app Sổ tay, dựng bằng skill ve-sang-tao:
// node <skill>/scripts/ve.mjs art/hinh.mjs --out art --colors art/mau.json
export default [
  // Bảng: thanh sô-cô-la kẻ ô, một ô đã bị cắn mất
  { name: 'i-bang', cmds: [
    '=ngoc M 8 14 L 66 14 Q 66 30 76 30 Q 78 44 92 40 L 92 86 L 8 86 Z',
    '=vang r 12 40 24 20', '=trang r 40 40 24 20', '=trang r 68 48 20 12',
    '=trang r 12 64 24 18', '=trang r 40 64 24 18', '=trang r 68 64 20 18',
    '=trang r 12 20 24 16', '=trang r 40 20 24 16' ] },
  // Ảnh: khung hình có ông mặt trời nháy mắt
  { name: 'i-anh', cmds: [
    '=cam r 5 12 90 76 10', '=trang r 13 20 74 60 4',
    '=ngoc M 13 80 L 38 48 L 56 68 L 68 56 L 87 80 Z',
    '=vang c 64 37 13', 'M 57 35 Q 60 32 63 35', 'd 70 35 1.8', 'M 59 42 Q 64 46 69 42' ] },
  // Vẽ: cây bút chì mập đang ngoáy một đường lượn
  { name: 'i-ve', cmds: [
    '=vang M 58 6 L 90 34 L 46 80 L 18 56 Z', '=hong M 58 6 Q 72 -0 86 12 Q 98 24 90 34 Z',
    '=be M 18 56 L 46 80 L 12 90 Z', '=den M 15 76 L 24 85 L 12 90 Z',
    'M 46 36 Q 50 40 54 36', 'M 58 46 Q 62 50 66 46', 'M 45 48 Q 50 56 57 53',
    'M 24 94 C 40 82 52 104 68 92 C 76 86 86 90 92 94' ] },
  // Sơ đồ: ba hòn sỏi nắm tay nhau
  { name: 'i-so-do', cmds: [
    'M 28 34 Q 48 24 66 30', 'M 26 46 Q 30 66 48 74',
    '=ngoc c 22 30 18', '=cam r 60 12 34 32 10', '=vang e 66 74 28 19',
    'd 16 28 2', 'd 28 28 2', 'M 17 36 Q 22 40 27 36', 'M 58 72 Q 61 69 64 72', 'M 72 72 Q 75 69 78 72', 'M 63 80 Q 68 84 73 80' ] },
  // Biểu đồ: ba cột đứng khoe chiều cao, cột lớn nhất đội vương miện
  { name: 'i-bieu-do', cmds: [
    '=ngoc r 8 56 24 34 5', '=cam r 38 42 24 48 5', '=san r 68 26 24 64 5',
    '=vang M 68 22 L 68 6 L 74 14 L 80 4 L 86 14 L 92 6 L 92 22 Z',
    'd 74 42 2', 'd 86 42 2', 'M 75 50 Q 80 55 85 50', 'l 4 93 96 93' ] },
  // Đường kẻ: chú sâu nằm duỗi thẳng làm thước
  { name: 'i-duong-ke', cmds: [
    '=la c 18 58 13', '=vang c 36 58 13', '=la c 54 58 13', '=vang c 70 58 13', '=cam c 82 50 15',
    'd 78 47 2', 'd 88 47 2', 'M 77 54 Q 83 59 89 54', 'M 78 36 L 73 25', 'M 87 36 L 91 25', 'd 73 24 2.6', 'd 91 24 2.6',
    'l 4 76 96 76' ] },
  // Nền trang: xấp giấy màu xòe ra, tờ trên cùng quăn góc
  { name: 'i-nen', cmds: [
    '=san M 6 30 L 46 14 L 66 78 L 26 92 Z', '=vang M 50 10 L 94 24 L 76 86 L 34 74 Z',
    '=ngoc M 24 16 L 62 16 L 78 32 L 78 88 L 24 88 Z', '=trang M 62 16 L 62 32 L 78 32 Z',
    'l 33 46 68 46', 'l 33 60 68 60', 'l 33 74 56 74' ] },
  // In: cái máy in thè lưỡi giấy
  { name: 'i-in', cmds: [
    '=trang r 28 6 44 34 3', 'r 28 6 44 34 3', '=ngoc r 8 34 84 40 12',
    '=trang M 26 64 L 74 64 L 74 88 Q 50 100 26 88 Z', 'M 26 64 L 74 64 L 74 88 Q 50 100 26 88 Z',
    'M 34 46 Q 38 50 42 46', 'M 58 46 Q 62 50 66 46', '=vang c 82 44 4' ] },
  // Dấu đầu dòng: ba quả bóng nhỏ xếp hàng
  { name: 'i-cham', cmds: [
    '=san c 18 22 11', '=vang c 18 52 11', '=ngoc c 18 82 11',
    '=den r 38 18 56 8 4', '=den r 38 48 44 8 4', '=den r 38 78 52 8 4' ] },
  // Đánh số: ba lá cờ cao thấp
  { name: 'i-so', cmds: [
    '=san r 6 8 24 24 7', '=vang r 6 40 24 24 7', '=ngoc r 6 72 24 24 7',
    '=trang c 18 20 4', '=trang c 13 52 3.6', '=trang c 23 52 3.6', '=trang c 18 78 3.4', '=trang c 13 89 3.4', '=trang c 23 89 3.4',
    '=den r 40 16 54 8 4', '=den r 40 48 42 8 4', '=den r 40 80 50 8 4' ] },
  // Mục lục: cuốn sổ mọc ba cái tai đánh dấu
  { name: 'i-muc-luc', cmds: [
    '=vang r 68 16 24 16 4', '=san r 68 42 26 16 4', '=hong r 68 68 22 16 4',
    '=ngoc r 14 8 64 84 9', '=trang r 30 24 34 22 3', 'M 36 62 Q 40 66 44 62', 'M 52 62 Q 56 66 60 62', 'M 42 74 Q 48 80 54 74' ] },
  // Kệ sổ: chú chó lạp xưởng cõng cả chồng sổ
  { name: 'ke-so', box: [200, 100], cmds: [
    '=cam r 30 56 120 26 13', '=cam e 158 46 22 20', '=cam e 180 52 16 10',
    '=cam r 38 72 13 22 5', '=cam r 60 72 13 22 5', '=cam r 112 72 13 22 5', '=cam r 134 72 13 22 5',
    'M 31 64 C 14 62 12 46 22 40', '=nau e 148 46 9 21 14',
    '=ngoc r 46 22 20 34 3', '=vang r 68 14 16 42 3', '=san r 86 28 22 28 3', '=tim M 112 56 L 124 24 L 140 30 L 128 56 Z',
    'r 50 30 12 8', 'r 89 36 16 7',
    'M 162 40 Q 166 36 170 40', '=den c 194 50 4', 'M 176 58 Q 182 62 188 58', '=hong c 168 52 4',
    'l 14 95 186 95' ] },
  // Trang trống: cây bút chì ngủ quên trên tờ giấy
  { name: 'trang-trong', cmds: [
    '=trang r 18 8 64 80 6', 'r 18 8 64 80 6', 'l 28 24 72 24', 'l 28 36 72 36',
    '=vang M 14 66 L 70 56 L 73 74 L 17 84 Z', '=hong M 70 56 Q 88 52 90 62 Q 92 72 73 74 Z',
    '=be M 14 66 L 2 79 L 17 84 Z', '=den M 7 74 L 2 79 L 8 81 Z',
    'M 34 70 Q 38 73 42 69', 'M 50 67 Q 54 70 58 66', 'M 44 76 Q 47 78 50 75',
    'M 66 40 L 74 40 L 66 48 L 74 48', 'M 80 18 L 92 18 L 80 30 L 92 30' ] },
  // Biểu tượng app: cuốn sổ cười, thè dây đánh dấu
  { name: 'icon-app', cmds: [
    '=vang r 0 0 100 100 22', '=trang r 30 17 52 70 7', '=ngoc r 20 13 54 72 9',
    '=san M 56 80 L 68 80 L 68 97 L 62 91 L 56 97 Z', '=den r 27 13 4 72',
    '=trang e 45 38 6 6', '=trang e 63 38 6 6', 'd 46 39 2.6', 'd 64 39 2.6',
    '=hong c 39 52 4.5', '=hong c 68 52 4.5', 'M 45 53 Q 54 63 63 53' ] },
];
