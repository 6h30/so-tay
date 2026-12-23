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
  tho: ['tim', [
    '=trang e 30 56 6 16 -8', '=trang e 46 56 6 16 8', '=hong e 30 56 2.6 11 -8', '=hong e 46 56 2.6 11 8', 'e 30 56 6 16 -8', 'e 46 56 6 16 8',
    '=trang c 38 80 17', 'c 38 80 17', 'M 29 77 Q 32 74 35 77', 'M 41 77 Q 44 74 47 77', '=hong c 38 83 2.4', 'M 38 85 Q 35 89 32 86 M 38 85 Q 41 89 44 86',
    '=hong c 26 84 3', '=hong c 50 84 3',
    '=cam M 56 72 L 70 72 L 62 98 Z', '=la M 62 72 Q 52 62 58 60 Q 64 64 62 72 Z', '=la M 62 72 Q 70 58 72 66 Q 70 72 62 72 Z', 'M 60 80 L 65 80 M 59 86 L 62 86' ], 36],
  cu: ['xanh', [
    '=nau M 6 92 Q 40 86 72 92 L 72 97 Q 40 93 6 97 Z',
    '=cam M 16 66 L 16 46 L 28 56 Q 38 52 48 56 L 60 46 L 60 66 C 66 86 52 92 38 92 C 24 92 10 86 16 66 Z',
    '=be e 38 79 14 11', '=trang c 29 65 9', '=trang c 47 65 9', '=den c 30 66 4', '=den c 46 66 4', '=trang c 31 64.5 1.4', '=trang c 47 64.5 1.4',
    '=vang M 34 72 L 42 72 L 38 79 Z', 'M 32 82 Q 35 85 38 82 Q 41 85 44 82', '=vang c 66 42 2', '=vang c 10 40 1.4' ], 38],
  gau: ['cam', [
    '=nau c 22 58 9', '=nau c 54 58 9', '=be c 22 58 4', '=be c 54 58 4', '=nau c 38 76 21', '=be e 38 84 11 8',
    '=den c 30 72 2.6', '=den c 46 72 2.6', '=den e 38 81 4 3', 'M 38 84 Q 34 90 31 86 M 38 84 Q 42 90 45 86',
    '=vang r 54 80 16 16 4', '=san r 52 78 20 5 2', 'M 58 89 Q 62 93 66 89', '=hong c 24 80 3', '=hong c 52 72 2.4' ], 46],
  'ca-voi': ['ngoc', [
    '=xanh M 8 78 C 8 56 54 52 60 74 Q 68 72 66 60 Q 72 66 76 58 C 78 74 68 84 58 84 C 46 98 8 96 8 78 Z',
    '=trang M 11 83 C 24 88 44 88 54 83 C 42 96 18 95 11 83 Z', '=den c 22 74 2.6', 'M 14 80 Q 20 84 26 80', '=hong c 30 79 3',
    'M 34 57 C 34 46 26 46 24 50 M 34 57 C 34 44 44 44 45 50', '=trang c 24 52 2', '=trang c 45 52 2',
    'M 2 97 Q 10 92 18 97 Q 26 102 34 97' ], 40],
  'xuong-rong': ['hong', [
    '=san M 20 80 L 56 80 L 51 98 L 25 98 Z', '=cam r 17 76 42 8 3',
    '=la r 28 46 20 32 10', '=la M 29 68 C 14 68 14 60 15 54 C 17 50 22 51 22 55 C 22 61 24 62 29 62 Z', '=la M 47 62 C 62 62 62 54 61 48 C 59 44 54 45 54 49 C 54 55 52 56 47 56 Z',
    'M 32 60 Q 34 58 36 60', 'M 40 60 Q 42 58 44 60', 'M 34 66 Q 38 70 42 66', '=vang c 38 45 4', '=san c 34 44 2.4', '=san c 42 44 2.4',
    'M 34 52 L 34 54 M 42 52 L 42 54 M 38 72 L 38 74', '=vang c 66 44 5' ], 36],
  nam: ['be', [
    '=trang M 28 72 C 26 98 50 98 48 72 Z', 'M 28 72 C 26 98 50 98 48 72', '=san M 8 74 C 8 40 68 40 68 74 Q 38 82 8 74 Z',
    '=trang c 22 60 5', '=trang c 42 53 6', '=trang c 57 66 4', 'M 32 83 Q 34 81 36 83', 'M 40 83 Q 42 81 44 83', 'M 34 88 Q 38 92 42 88',
    '=hong c 30 87 2.4', '=hong c 46 87 2.4',
    '=la M 2 99 C 8 86 14 90 16 99 Z', '=la M 56 99 C 62 84 70 88 74 99 Z', '=vang c 64 88 3', 'M 64 91 L 64 98' ], 38],
  'bach-tuoc': ['vang', [
    '=tim M 16 76 C 14 46 62 46 60 76 C 64 86 74 82 70 92 C 62 98 56 90 54 84 C 54 98 40 100 42 86 L 34 86 C 36 100 22 98 22 84 C 20 90 14 98 6 92 C 2 82 12 86 16 76 Z',
    '=trang c 30 68 6', '=trang c 46 68 6', '=den c 31 69 2.8', '=den c 45 69 2.8', 'M 33 78 Q 38 83 43 78', '=hong c 23 77 3', '=hong c 53 77 3',
    '=ngoc c 66 50 3', '=ngoc c 10 56 2' ], 42],
  'canh-cut': ['xanh', [
    '=trang e 38 96 36 6', '=den M 16 92 C 14 40 62 40 60 92 Z', '=trang M 23 92 C 20 62 34 58 38 70 C 42 58 56 62 53 92 Z',
    '=den c 30 68 2.6', '=den c 46 68 2.6', '=cam M 33 74 L 43 74 L 38 81 Z', '=hong c 26 76 3', '=hong c 50 76 3',
    '=san r 20 82 36 6 3', '=san r 44 84 7 13 2', '=cam e 28 94 7 3', '=cam e 48 94 7 3',
    '=trang c 10 50 1.6', '=trang c 66 44 1.6', '=trang c 70 68 1.2' ], 40],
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
