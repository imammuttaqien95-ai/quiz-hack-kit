// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 2.069, words: [{t:"Seberapa",s:0.05,e:0.47}, {t:"jago",s:0.47,e:0.85}, {t:"kamu",s:0.85,e:1.13}, {t:"berhitung?",s:1.13,e:1.77}] },
  l2: { key: 'l2', start: 1.95, end: 5.521, words: [{t:"Berapakah",s:1.95,e:2.53}, {t:"hasil",s:2.53,e:3.01}, {t:"dari",s:3.01,e:3.23}, {t:"dua",s:3.23,e:3.492}, {t:"belas",s:3.492,e:3.93}, {t:"dikali",s:3.93,e:4.89}, {t:"lima?",s:4.89,e:5.23}] },
  l3: { key: 'l3', start: 5.7, end: 8.739, words: [{t:"Apakah",s:5.7,e:6.16}, {t:"enam",s:6.16,e:6.444}, {t:"puluh,",s:6.444,e:6.8}, {t:"atau",s:6.8,e:7.38}, {t:"lima",s:7.38,e:7.632}, {t:"puluh",s:7.632,e:7.948}, {t:"lima?",s:7.948,e:8.2}] },
  l4a: { key: 'l4a', start: 8.95, end: 9.933, words: [{t:"Jangan",s:8.95,e:9.23}, {t:"buru-buru!",s:9.23,e:9.71}] },
  l4b: { key: 'l4b', start: 10.32, end: 12.882, words: [{t:"3!",s:10.32,e:10.84}, {t:"2!",s:11.16,e:11.8}, {t:"1!",s:12.1,e:12.68}] },
  l5: { key: 'l5', start: 13, end: 15.523, words: [{t:"Kalau",s:13,e:13.28}, {t:"pilihanmu",s:13.28,e:13.72}, {t:"A,",s:13.72,e:14.04}, {t:"tekan",s:14.44,e:14.88}, {t:"LIKE!",s:14.88,e:15.38}] },
  l6: { key: 'l6', start: 15.55, end: 18.37, words: [{t:"Kalau",s:15.55,e:15.81}, {t:"pilihanmu",s:15.81,e:16.35}, {t:"B,",s:16.35,e:16.97}, {t:"tekan",s:17.03,e:17.57}, {t:"SUBSCRIBE!",s:17.57,e:17.95}] },
  l7: { key: 'l7', start: 18.35, end: 23.073, words: [{t:"Jadi,",s:18.35,e:18.85}, {t:"mana",s:18.85,e:19.41}, {t:"pilihanmu?",s:19.41,e:20.07}, {t:"A",s:20.43,e:20.83}, {t:"atau",s:20.83,e:21.65}, {t:"B?",s:21.65,e:22.69}] },
  l8: { key: 'l8', start: 23.55, end: 26.428, words: [{t:"Kamu",s:23.55,e:24.03}, {t:"hebat!",s:24.03,e:24.73}, {t:"Tulis",s:24.93,e:25.21}, {t:"jawabanmu",s:25.21,e:25.63}, {t:"di",s:25.63,e:25.75}, {t:"komentar,",s:25.75,e:26.13}, {t:"ya!",s:26.13,e:26.27}] },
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
