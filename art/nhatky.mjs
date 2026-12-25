// Mặt cảm xúc (cx-1..5, buồn đến vui), thời tiết (tt-*), lịch
// node <skill>/scripts/ve.mjs art/nhatky.mjs --out art --colors art/mau.json
const f = (name, cmds) => ({ name, cmds });
const face = c => `=${c} c 50 50 42`;
export default [
  f('cx-1', [face('tim'), 'M 28 42 L 40 46', 'M 72 42 L 60 46', '=den c 35 52 4', '=den c 65 52 4', 'M 34 74 Q 50 58 66 74', '=ngoc M 30 56 C 22 70 30 74 34 70 C 37 66 34 62 30 56 Z']),
  f('cx-2', [face('ngoc'), '=den c 35 46 4', '=den c 65 46 4', 'M 36 70 Q 50 62 64 70']),
  f('cx-3', [face('vang'), '=den c 35 46 4', '=den c 65 46 4', 'M 36 66 L 64 66']),
  f('cx-4', [face('cam'), 'M 29 46 Q 35 39 41 46', 'M 59 46 Q 65 39 71 46', 'M 34 62 Q 50 76 66 62']),
  f('cx-5', [face('san'), 'M 29 44 Q 35 37 41 44', 'M 59 44 Q 65 37 71 44', '=den M 30 58 C 34 82 66 82 70 58 Z', '=hong c 24 58 6', '=hong c 76 58 6']),
  f('tt-nang', ['=vang c 50 50 24', 'M 50 6 L 50 16', 'M 50 84 L 50 94', 'M 6 50 L 16 50', 'M 84 50 L 94 50', 'M 19 19 L 26 26', 'M 74 74 L 81 81', 'M 19 81 L 26 74', 'M 74 26 L 81 19']),
  f('tt-may', ['=vang c 66 32 18', '=ngoc c 34 60 20', '=ngoc c 52 50 24', '=ngoc c 72 64 16', '=ngoc r 32 60 42 20 10']),
  f('tt-mua', ['=xanh c 34 40 18', '=xanh c 52 30 22', '=xanh c 70 44 15', '=xanh r 32 38 40 22 11', '=ngoc e 32 76 4 8', '=ngoc e 52 84 4 8', '=ngoc e 70 74 4 8']),
  f('tt-giong', ['=xam c 34 40 18', '=xam c 52 30 22', '=xam c 70 44 15', '=xam r 32 38 40 22 11', '=vang M 52 58 L 38 80 L 50 78 L 44 96 L 66 70 L 54 72 L 62 58 Z']),
  f('tt-gio', ['M 8 36 L 58 36 C 74 36 74 16 60 18', 'M 8 52 L 78 52 C 96 52 96 76 78 74', 'M 8 68 L 46 68 C 60 68 60 86 48 84', '=la M 66 30 Q 82 18 92 28 Q 80 42 66 30 Z']),
  f('tt-lanh', ['=ngoc c 50 50 10', 'M 50 8 L 50 92', 'M 14 29 L 86 71', 'M 14 71 L 86 29', 'M 40 14 L 50 22 L 60 14', 'M 40 86 L 50 78 L 60 86']),
  f('d-lich', ['=trang r 12 18 76 72 10', '=san r 12 18 76 20 8', 'r 12 18 76 72 10', 'M 30 8 L 30 26', 'M 70 8 L 70 26', '=ngoc r 24 48 14 12 3', '=vang r 44 48 14 12 3', '=cam r 64 48 14 12 3', '=hong r 24 68 14 12 3', '=ngoc r 44 68 14 12 3']),
];
