// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
  l1: { key: 'l1', start: 0.05, end: 1.981, words: [{t:"Seberapa",s:0.05,e:0.55}, {t:"jago",s:0.55,e:0.95}, {t:"kamu",s:0.95,e:1.29}, {t:"berhitung?",s:1.29,e:1.77}] },
  l2: { key: 'l2', start: 1.95, end: 5.529, words: [{t:"Berapakah",s:1.95,e:2.75}, {t:"hasil",s:2.75,e:3.27}, {t:"dari",s:3.27,e:3.49}, {t:"dua",s:3.49,e:5.09}, {t:"puluh",s:5.09,e:5.24}, {t:"lima",s:5.09,e:5.24}, {t:"dikali",s:5.09,e:5.24}, {t:"empat?",s:5.09,e:5.24}] },
  l3: { key: 'l3', start: 5.7, end: 8.321, words: [{t:"Apakah",s:5.7,e:6.12}, {t:"sembilan",s:6.12,e:6.44}, {t:"puluh",s:6.44,e:6.64}, {t:"enam,",s:6.64,e:6.8}, {t:"atau",s:6.8,e:7.5}, {t:"seratus?",s:7.5,e:7.96}] },
  l4a: { key: 'l4a', start: 8.95, end: 9.847, words: [{t:"Jangan",s:8.95,e:9.25}, {t:"buru-buru!",s:9.25,e:9.73}] },
  l4b: { key: 'l4b', start: 10.32, end: 12.607, words: [{t:"3!",s:10.32,e:10.78}, {t:"2!",s:11.08,e:11.42}, {t:"1!",s:11.98,e:12.3}] },
  l5: { key: 'l5', start: 13, end: 15.082, words: [{t:"Kalau",s:13,e:13.2}, {t:"pilihanmu",s:13.2,e:13.74}, {t:"A,",s:13.74,e:14.02}, {t:"tekan",s:14.26,e:14.64}, {t:"LIKE!",s:14.64,e:14.9}] },
  l6: { key: 'l6', start: 15.55, end: 17.403, words: [{t:"Kalau",s:15.55,e:15.77}, {t:"pilihanmu",s:15.77,e:16.15}, {t:"B,",s:16.15,e:16.43}, {t:"tekan",s:16.61,e:16.89}, {t:"SUBSCRIBE!",s:16.89,e:17.09}] },
  l7: { key: 'l7', start: 18.35, end: 22.449, words: [{t:"Jadi,",s:18.35,e:18.99}, {t:"mana",s:19.29,e:19.65}, {t:"pilihanmu?",s:19.65,e:20.39}, {t:"A",s:20.75,e:21.15}, {t:"atau",s:21.15,e:21.77}, {t:"B?",s:21.77,e:22.31}] },
  l8: { key: 'l8', start: 23.55, end: 26.624, words: [{t:"Kamu",s:23.55,e:23.99}, {t:"hebat!",s:23.99,e:24.83}, {t:"Tulis",s:25.01,e:25.29}, {t:"jawabanmu",s:25.29,e:25.75}, {t:"di",s:25.75,e:25.87}, {t:"komentar,",s:25.87,e:26.29}, {t:"ya!",s:26.29,e:26.43}] },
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
