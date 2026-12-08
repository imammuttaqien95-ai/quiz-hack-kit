// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 1.822, words: [{t:"Seberapa",s:0.05,e:0.55}, {t:"jago",s:0.55,e:0.95}, {t:"kamu",s:0.95,e:1.13}, {t:"berhitung?",s:1.13,e:1.53}] },
  l2: { key: 'l2', start: 1.95, end: 5.508, words: [{t:"Berapakah",s:1.95,e:2.69}, {t:"hasil",s:2.69,e:3.31}, {t:"dari",s:3.31,e:3.55}, {t:"enam",s:3.55,e:4.11}, {t:"dikali",s:4.11,e:4.65}, {t:"lima",s:4.65,e:4.846}, {t:"belas?",s:4.846,e:5.09}] },
  l3: { key: 'l3', start: 5.7, end: 8.578, words: [{t:"Apakah",s:5.7,e:6.08}, {t:"sembilan",s:6.08,e:6.449}, {t:"puluh,",s:6.449,e:6.68}, {t:"atau",s:6.68,e:7.34}, {t:"delapan",s:7.34,e:7.612}, {t:"puluh",s:7.612,e:7.806}, {t:"empat?",s:7.806,e:8}] },
  l4a: { key: 'l4a', start: 8.95, end: 10.13, words: [{t:"Jangan",s:8.95,e:9.27}, {t:"buru-buru!",s:9.27,e:9.81}] },
  l4b: { key: 'l4b', start: 10.32, end: 13.132, words: [{t:"3!",s:10.32,e:10.86}, {t:"2!",s:11.26,e:11.72}, {t:"1!",s:12.3,e:12.68}] },
  l5: { key: 'l5', start: 13, end: 15.299, words: [{t:"Kalau",s:13,e:13.22}, {t:"pilihanmu",s:13.22,e:13.72}, {t:"A,",s:13.72,e:14.14}, {t:"tekan",s:14.38,e:14.82}, {t:"LIKE!",s:14.82,e:15.14}] },
  l6: { key: 'l6', start: 15.55, end: 17.946, words: [{t:"Kalau",s:15.55,e:15.77}, {t:"pilihanmu",s:15.77,e:16.17}, {t:"B,",s:16.17,e:16.45}, {t:"tekan",s:16.45,e:16.69}, {t:"SUBSCRIBE!",s:16.87,e:17.17}] },
  l7: { key: 'l7', start: 18.35, end: 21.771, words: [{t:"Jadi,",s:18.35,e:18.85}, {t:"mana",s:19.05,e:19.31}, {t:"pilihanmu?",s:19.31,e:20.01}, {t:"A",s:20.25,e:20.61}, {t:"atau",s:20.61,e:21.19}, {t:"B?",s:21.19,e:21.57}] },
  l8: { key: 'l8', start: 23.55, end: 26.414, words: [{t:"Kamu",s:23.55,e:23.89}, {t:"hebat!",s:23.89,e:24.69}, {t:"Tulis",s:24.87,e:25.13}, {t:"jawabanmu",s:25.13,e:25.43}, {t:"di",s:25.43,e:25.55}, {t:"komentar,",s:25.55,e:25.63}, {t:"ya!",s:25.63,e:25.99}] },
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
