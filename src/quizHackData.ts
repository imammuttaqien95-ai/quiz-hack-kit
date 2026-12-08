// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 1.697, words: [{t:"Seberapa",s:0.05,e:0.53}, {t:"jago",s:0.53,e:0.97}, {t:"kamu",s:0.97,e:1.11}, {t:"berhitung?",s:1.11,e:1.47}] },
  l2: { key: 'l2', start: 1.95, end: 5.508, words: [{t:"Berapakah",s:1.95,e:2.51}, {t:"hasil",s:2.51,e:2.91}, {t:"dari",s:2.91,e:3.11}, {t:"tujuh",s:3.11,e:3.55}, {t:"dikali",s:3.55,e:4.55}, {t:"delapan?",s:4.55,e:5.15}] },
  l3: { key: 'l3', start: 5.7, end: 8.041, words: [{t:"Apakah",s:5.7,e:6.08}, {t:"lima",s:6.08,e:6.38}, {t:"puluh",s:6.38,e:6.84}, {t:"empat,",s:6.84,e:7.18}, {t:"atau",s:7.18,e:7.6}, {t:"lima",s:7.6,e:7.94}, {t:"puluh",s:7.94,e:8.09}, {t:"enam?",s:7.94,e:8.09}] },
  l4a: { key: 'l4a', start: 8.95, end: 9.771, words: [{t:"Jangan",s:8.95,e:9.23}, {t:"buru-buru!",s:9.23,e:9.61}] },
  l4b: { key: 'l4b', start: 10.32, end: 12.128, words: [{t:"3!",s:10.32,e:10.84}, {t:"2!",s:11.02,e:11.3}, {t:"1!",s:11.68,e:11.88}] },
  l5: { key: 'l5', start: 13, end: 15.509, words: [{t:"Kalau",s:13,e:13.22}, {t:"pilihanmu",s:13.22,e:13.64}, {t:"A,",s:13.64,e:14.12}, {t:"tekan",s:14.3,e:14.74}, {t:"LIKE!",s:14.74,e:15.18}] },
  l6: { key: 'l6', start: 15.55, end: 18.186, words: [{t:"Kalau",s:15.55,e:15.91}, {t:"pilihanmu",s:15.91,e:16.41}, {t:"B,",s:16.41,e:16.77}, {t:"tekan",s:17.03,e:17.41}, {t:"SUBSCRIBE!",s:17.41,e:17.83}] },
  l7: { key: 'l7', start: 18.35, end: 23.318, words: [{t:"Jadi,",s:18.35,e:18.81}, {t:"mana",s:19.07,e:19.41}, {t:"pilihanmu?",s:19.41,e:20.13}, {t:"A",s:20.53,e:20.97}, {t:"atau",s:20.97,e:22.01}, {t:"B?",s:22.01,e:23.05}] },
  l8: { key: 'l8', start: 23.55, end: 26.264, words: [{t:"Kamu",s:23.55,e:23.93}, {t:"hebat!",s:23.93,e:24.59}, {t:"Tulis",s:24.79,e:25.09}, {t:"jawabanmu",s:25.09,e:25.47}, {t:"di",s:25.47,e:25.57}, {t:"komentar,",s:25.57,e:25.99}, {t:"ya!",s:25.99,e:26.11}] },
};
export const BEATS: Record<string, [number, number]> = {
  hook: [0, 58],
  soal: [58, 171],
  pilihan: [171, 268],
  countdown: [268, 390],
  votea: [390, 466],
  voteb: [466, 550],
  tutup: [550, 702],
  rayakan: [702, 798],
};
