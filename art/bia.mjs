// Bìa sổ (khung 75x100, chừa nửa trên cho nhãn tên) và hình góc trang cùng nhân vật.
// node <skill>/scripts/ve.mjs art/bia.mjs --out art --colors art/mau.json
const zz = (x, y, k) => `M ${x} ${y} L ${x + k} ${y} L ${x} ${y + k} L ${x + k} ${y + k}`;
export const BIA = {
  meo: ['ngoc', [
    '=be M 8 92 C 4 70 20 62 36 64 C 56 60 70 72 66 92 C 58 97 16 97 8 92 Z',
    '=cam M 13 72 L 12 54 L 26 66 Z', '=cam M 30 65 L 42 52 L 44 68 Z',
    'M 17 78 Q 20 81 23 78', 'M 33 78 Q 36 81 39 78', '=den M 26 81 L 30 81 L 28 83 Z', 'M 28 83 Q 26 87 23 85 M 28 83 Q 30 87 33 85',
    '=hong c 15 84 3', '=hong c 41 84 3',
    '=cam M 64 88 C 76 86 72 68 64 74 C 62 78 68 80 66 84 C 62 86 56 84 56 90 Z',
    '=vang M 62 46 C 50 48 50 66 68 64 C 59 61 58 52 62 46 Z' ], 44],
  cho: ['san', [
    '=vang r 6 72 48 17 8', '=vang c 56 66 13', '=vang e 66 70 7 6',
    '=vang r 10 84 8 12 3', '=vang r 22 84 8 12 3', '=vang r 40 84 8 12 3', '=vang r 50 82 8 14 3',
    '=nau e 50 68 5 13 14', 'M 59 63 Q 62 60 65 63', '=den c 71 68 3', 'M 63 75 Q 67 78 71 74', '=hong c 58 72 2.6',
    '=ngoc r 22 72 6 17', '=ngoc r 33 72 6 17', 'M 7 78 C 1 76 1 66 7 62' ], 50],
  ca: ['xanh', [
    '=cam e 34 74 22 17', '=cam M 52 74 L 70 58 L 68 90 Z', '=vang M 26 59 Q 36 46 48 62 Z',
    '=trang c 24 70 6', '=den c 23 70 2.8', 'M 13 80 Q 19 84 24 79', '=hong c 32 80 3.2',
    'M 40 68 Q 46 74 40 80', '=ngoc c 12 56 4', '=ngoc c 20 46 2.6', '=trang c 62 46 2',
    '=la M 6 99 C 14 88 2 84 10 74 C 12 84 22 88 14 99 Z', '=la M 60 99 C 70 92 60 88 68 82 C 70 90 76 92 70 99 Z' ], 44],
  hoa: ['vang', [
    '=ngoc r 35 74 5 24 2', '=la M 37 90 Q 20 92 16 78 Q 32 76 37 90 Z', '=la M 39 86 Q 54 86 60 72 Q 44 70 39 86 Z',
    '=san c 37 52 9', '=san c 50 61 9', '=san c 45 76 9', '=san c 29 76 9', '=san c 24 61 9', '=trang c 37 65 12',
    'M 31 63 Q 33 65 35 63', 'M 40 63 Q 42 65 44 63', 'M 32 69 Q 37 74 43 69',
    '=den e 62 52 4 3', '=trang e 61 48 3 2', 'M 58 55 Q 52 62 56 68' ], 42],
  nui: ['man', [
    '=cam c 52 60 11', 'M 46 58 Q 48 60 50 58', 'M 55 58 Q 57 60 59 58', 'M 48 64 Q 52 68 57 64',
    '=ngoc M 0 98 L 24 62 L 50 98 Z', '=la M 26 98 L 52 68 L 75 98 Z',
    '=trang M 18 71 L 24 62 L 30 71 L 27 69 L 24 73 L 21 69 Z', '=trang M 46 75 L 52 68 L 58 75 L 52 74 Z',
    '=hong e 16 55 9 4', '=hong c 14 52 4', '=trang c 66 45 1.4', '=trang c 40 48 1' ], 42],
  ech: ['la', [
    '=ngoc e 37 90 32 8', '=vang e 37 77 22 15', '=vang c 25 61 9', '=vang c 49 61 9',
    '=trang c 25 60 5', '=trang c 49 60 5', '=den c 26 61 2.4', '=den c 48 61 2.4',
    'M 26 77 Q 37 87 48 77', '=hong c 21 76 3.4', '=hong c 53 76 3.4',
    '=san c 37 50 4', 'M 37 54 L 37 62', '=vang e 20 90 6 3', '=vang e 54 90 6 3', '=hong e 66 84 5 4' ], 44],
  'vu-tru': ['xam', [
    '=tim c 28 76 18', '=vang e 28 78 30 5 -18', '=tim M 12 70 C 16 58 34 54 44 68 Z',
    'M 21 76 Q 23 78 25 76', 'M 31 74 Q 33 76 35 74', 'M 24 83 Q 29 87 34 81',
    '=trang M 58 40 C 68 46 68 60 64 68 L 52 68 C 48 60 48 46 58 40 Z', 'M 58 40 C 68 46 68 60 64 68 L 52 68 C 48 60 48 46 58 40 Z', '=ngoc c 58 52 4.5', '=san M 52 62 L 45 72 L 52 70 Z', '=san M 64 62 L 71 72 L 64 70 Z', '=cam M 53 68 L 58 82 L 63 68 Z',
    '=vang c 10 52 1.8', '=trang c 44 46 1.2', '=vang c 66 90 1.6', '=trang c 8 94 1' ], 38],
  dua: ['hong', [
    '=ngoc M 0 86 Q 12 80 24 86 Q 36 92 48 86 Q 62 80 75 86 L 75 100 L 0 100 Z',
    '=la M 10 74 C 14 96 60 96 66 74 Z', '=san M 14 74 C 18 90 56 90 62 74 Z',
    '=den e 26 79 1.2 2', '=den e 50 79 1.2 2', 'M 32 78 Q 34 80 36 78', 'M 41 78 Q 43 80 45 78', 'M 34 82 Q 38 85 43 82',
    'l 38 44 38 74', '=trang M 40 46 L 60 68 L 40 68 Z', 'M 40 46 L 60 68 L 40 68 Z', '=vang M 36 50 L 20 68 L 36 68 Z', '=cam M 38 44 L 48 40 L 38 36 Z' ], 36],
};
// dời mọi tọa độ y lên trên để cắt riêng nhân vật làm hình góc trang
function up(cmd, dy) {
  const [, pre, rest] = cmd.match(/^([=~\-]\S*\s+(?=[celrdM])|[~\-]?)(.*)$/);
  const t = rest.split(/\s+/), k = t[0];
  if (k === 'M') { let i = 0; return pre + rest.replace(/-?\d+(\.\d+)?/g, v => (i++ % 2 ? +(v - dy).toFixed(1) : v)); }
  const ys = { c: [2], e: [2], d: [2], r: [2], l: [2, 4] }[k];
  ys.forEach(j => t[j] = +(t[j] - dy).toFixed(1));
  return pre + t.join(' ');
}
const covers = Object.entries(BIA).map(([k, [bg, cmds]]) => ({ name: 'bia-' + k, box: [75, 100], cmds: [`=${bg} r -1 -1 77 102`, ...cmds] }));
const corners = Object.entries(BIA).map(([k, [bg, cmds, top]]) => ({ name: 'goc-' + k, box: [75, 100 - top], cmds: cmds.map(c => up(c, top)) }));
export default [
  ...covers, ...corners,
  // góc trang cho sổ bìa trơn
  { name: 'goc-tron', box: [75, 56], cmds: ['=la M 40 52 Q 14 50 12 26 Q 36 28 40 52 Z', '=ngoc M 40 52 Q 40 20 62 12 Q 68 36 40 52 Z', '=san c 30 16 7', '=vang c 30 16 3', 'M 40 52 Q 36 32 31 22'] },
  // băng dính giấy, gạch chân tiêu đề vẽ tay, một vòng gáy xoắn
  { name: 'bang-dinh', box: [120, 26], cmds: ['=vang M 4 6 L 116 2 L 112 9 L 118 14 L 113 22 L 6 24 L 10 17 L 3 12 Z', '=trang c 24 14 3', '=trang c 44 12 3', '=trang c 64 14 3', '=trang c 84 12 3', '=trang c 102 14 3'] },
  { name: 'gach-chan', box: [200, 12], cmds: ['M 3 7 C 30 2 50 11 80 6 C 110 2 130 10 160 6 C 175 4 188 7 197 5'] },
  { name: 'vong-gay', box: [40, 20], cmds: ['=xam c 6 12 4', '=xam c 34 12 4', 'M 7 11 C 10 1 30 1 33 11', 'M 7 14 C 12 5 28 5 33 14'] },
];
