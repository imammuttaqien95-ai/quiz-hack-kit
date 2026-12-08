// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 1.996, words: [{t:"Seberapa",s:0.05,e:0.61}, {t:"jago",s:0.61,e:1.11}, {t:"kamu",s:1.11,e:1.27}, {t:"berhitung?",s:1.27,e:1.71}] },
  l2: { key: 'l2', start: 1.95, end: 5.091, words: [{t:"Berapakah",s:1.95,e:2.59}, {t:"hasil",s:2.59,e:3.01}, {t:"dari",s:3.01,e:3.17}, {t:"sembilan",s:3.17,e:3.79}, {t:"dikali",s:3.79,e:4.31}, {t:"sebelas?",s:4.31,e:4.97}] },
  l3: { key: 'l3', start: 5.7, end: 8.786, words: [{t:"Apakah",s:5.7,e:6.08}, {t:"sembilan",s:6.08,e:6.32}, {t:"puluh",s:6.32,e:6.47}, {t:"delapan,",s:6.47,e:6.68}, {t:"atau",s:6.68,e:7.46}, {t:"sembilan",s:7.46,e:7.772}, {t:"puluh",s:7.772,e:7.968}, {t:"sembilan?",s:7.968,e:8.28}] },
  l4a: { key: 'l4a', start: 8.95, end: 10.072, words: [{t:"Jangan",s:8.95,e:9.25}, {t:"buru-buru!",s:9.25,e:9.81}] },
  l4b: { key: 'l4b', start: 10.32, end: 12.446, words: [{t:"3!",s:10.32,e:10.74}, {t:"2!",s:11,e:11.54}, {t:"1!",s:11.86,e:12.3}] },
  l5: { key: 'l5', start: 13, end: 15.366, words: [{t:"Kalau",s:13,e:13.22}, {t:"pilihanmu",s:13.22,e:13.6}, {t:"A,",s:13.6,e:14}, {t:"tekan",s:14.28,e:14.62}, {t:"LIKE!",s:14.62,e:15}] },
  l6: { key: 'l6', start: 15.55, end: 17.656, words: [{t:"Kalau",s:15.55,e:15.73}, {t:"pilihanmu",s:15.73,e:16.11}, {t:"B,",s:16.11,e:16.43}, {t:"tekan",s:16.61,e:17.03}, {t:"SUBSCRIBE!",s:17.03,e:17.33}] },
  l7: { key: 'l7', start: 18.35, end: 21.942, words: [{t:"Jadi,",s:18.35,e:18.79}, {t:"mana",s:19.07,e:19.39}, {t:"pilihanmu?",s:19.39,e:19.91}, {t:"A",s:19.91,e:20.13}, {t:"atau",s:20.53,e:20.83}, {t:"B?",s:20.83,e:21.31}] },
  l8: { key: 'l8', start: 23.55, end: 26.408, words: [{t:"Kamu",s:23.55,e:23.99}, {t:"hebat!",s:23.99,e:24.65}, {t:"Tulis",s:24.81,e:25.11}, {t:"jawabanmu",s:25.11,e:25.57}, {t:"di",s:25.57,e:25.69}, {t:"komentar,",s:25.69,e:26.09}, {t:"ya!",s:26.09,e:26.23}] },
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
