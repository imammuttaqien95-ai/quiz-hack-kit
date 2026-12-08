// CONTOH DATA EPISODE 01 (6 x 9) — file ini DIGENERATE dari timing.json
// oleh tools/assemble.py + tools/align2.py + tools/gen_ts.py. Jangan edit manual;
// untuk episode baru jalankan tools/produce.py.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 702;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 1.555, words: [{t:"Seberapa",s:0.05,e:0.47}, {t:"jago",s:0.47,e:0.87}, {t:"kamu",s:0.87,e:1.05}, {t:"berhitung?",s:1.05,e:1.43}] },
  l2: { key: 'l2', start: 1.95, end: 4.187, words: [{t:"Berapakah",s:1.95,e:2.43}, {t:"hasil",s:2.43,e:2.83}, {t:"dari",s:2.83,e:3.01}, {t:"enam",s:3.01,e:3.3}, {t:"dikali",s:3.3,e:3.6}, {t:"sembilan?",s:3.6,e:3.9}] },
  l3: { key: 'l3', start: 5.7, end: 8.633, words: [{t:"Apakah",s:5.7,e:6.12}, {t:"lima",s:6.12,e:6.337}, {t:"puluh",s:6.337,e:6.609}, {t:"empat,",s:6.609,e:6.88}, {t:"atau",s:6.88,e:7.48}, {t:"lima",s:7.48,e:7.695}, {t:"puluh",s:7.695,e:7.965}, {t:"enam?",s:7.965,e:8.18}] },
  l4a: { key: 'l4a', start: 8.95, end: 9.856, words: [{t:"Jangan",s:8.95,e:9.21}, {t:"buru-buru!",s:9.21,e:9.73}] },
  l4b: { key: 'l4b', start: 10.32, end: 12.44, words: [{t:"3!",s:10.32,e:10.78}, {t:"2!",s:10.96,e:11.48}, {t:"1!",s:11.94,e:12.14}] },
  l5: { key: 'l5', start: 13, end: 14.888, words: [{t:"Kalau",s:13,e:13.2}, {t:"pilihanmu",s:13.2,e:13.68}, {t:"A,",s:13.68,e:13.96}, {t:"tekan",s:14.24,e:14.6}, {t:"LIKE!",s:14.6,e:14.8}] },
  l6: { key: 'l6', start: 15.55, end: 17.763, words: [{t:"Kalau",s:15.55,e:15.77}, {t:"pilihanmu",s:15.77,e:16.23}, {t:"B,",s:16.23,e:16.63}, {t:"tekan",s:16.77,e:17.01}, {t:"SUBSCRIBE!",s:17.01,e:17.41}] },
  l7: { key: 'l7', start: 18.35, end: 21.242, words: [{t:"Jadi,",s:18.35,e:18.79}, {t:"mana",s:18.79,e:19.23}, {t:"pilihanmu?",s:19.23,e:19.77}, {t:"A",s:19.77,e:20.35}, {t:"atau",s:20.35,e:20.83}, {t:"B?",s:20.83,e:21.13}] },
};
export const BEATS: Record<string, [number, number]> = {
  hook: [0, 58],
  soal: [58, 171],
  pilihan: [171, 268],
  countdown: [268, 390],
  votea: [390, 466],
  voteb: [466, 550],
  tutup: [550, 702],
};
