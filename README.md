# Quiz Hack Kit — Template Video Kuis Vertikal "Vote Pakai Tombol"

Paket lengkap untuk membuat video kuis vertikal 1080x1920 (Shorts/Reels) format
**Auto Subscribe Hack**: penonton menjawab dengan menekan **Like (opsi A)** atau
**Subscribe (opsi B)**, dan jawaban benar **tidak pernah diungkap** di video —
penonton menulis jawabannya di komentar. Panduan langkah demi langkahnya ada di
file panduan terpisah (`panduan-quiz-hack.md`) yang menyertai paket ini.

## Isi paket

| Path | Fungsi |
|---|---|
| `src/QuizHack.tsx` | Template video Remotion (semua beat + standar visual) |
| `src/quizHackData.ts` | Contoh data timing Ep01 (6 x 9) — digenerate, jangan edit manual |
| `public/fonts/` | Fredoka, Luckiest Guy, Nunito, Baloo 2 (semua OFL/Apache, aman komersial) + lisensi |
| `public/quizhack/` | Aset: 7 pose maskot hitungan + 7 pose varian islami, ikon jempol/lonceng, musik & SFX wav, VO contoh Ep01 |
| `tools/gemtts.py` | TTS Gemini mandiri — kunci dari env `GEMINI_API_KEYS` milikmu sendiri |
| `tools/assemble.py` | Template perakitan VO (atempo + trim + mixing + timing awal) |
| `tools/align2.py` | Alignment kata per baris dengan faster-whisper |
| `tools/gen_ts.py` | Konversi timing.json -> `src/quizHackData.ts` |
| `tools/produce.py` | Driver 1 perintah untuk produksi 1 episode sampai render GHA |
| `tools/synth2.py` / `tools/synth_raya.py` | Generator musik & SFX sintesis (bebas hak cipta) |
| `tools/nametag.py` | Tulis teks name tag di plat dada maskot (PIL, deterministik) |
| `.github/workflows/render-quiz-hack.yml` | Render di GitHub Actions |
| `install.sh` | Instalasi dependensi Node + Python |
| `episodes/` | Folder kerja per episode (dibuat otomatis oleh produce.py) |

## Mulai cepat

```bash
bash install.sh
export GEMINI_API_KEYS="kunci-kamu-1,kunci-kamu-2"   # dari aistudio.google.com
python3 tools/gemtts.py --voice Leda --text "Tes suara" --out /tmp/tes.wav   # tes kunci bunyi
npx remotion render QuizHack out/contoh-ep01.mp4                              # render contoh bawaan
python3 tools/produce.py 02 7 6 42 48                                          # episode baru: 7x6, A=42, B=48
```

## Cek prasyarat dulu

Sebelum produksi pertama, verifikasi satu per satu daftar **"CEK PRASYARAT DI
AKUN PENGGUNA"** di panduan (Node/Python/FFmpeg terpasang, akun GitHub aktif,
repo terbuat, kunci Gemini milik sendiri sudah dibuat **dan terbukti bunyi**,
font & aset terpasang, workflow GHA bisa jalan). Tandai item yang sudah
berhasil, lalu lanjutkan hanya dari item pertama yang belum — jangan mengulang
langkah yang sudah terverifikasi.

## Aturan emas format

1. Jawaban benar TIDAK PERNAH diungkap di video/caption/thumbnail.
2. Opsi jebakan harus "salah tipis" (masuk akal), bukan ngawur.
3. Posisi jawaban benar ACAK BERBOBOT: ±60% di B (Subscribe), ±40% di A (Like),
   urutan acak beneran — bukan pola gantian teratur.
4. Kunci API Gemini adalah milikmu sendiri: jangan dibagikan, jangan di-commit.
