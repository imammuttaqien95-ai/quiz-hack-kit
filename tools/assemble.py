#!/usr/bin/env python3
"""Rakit VO: per-line atempo + trim silence, tempatkan di timeline beat,
mix jadi vo-full.wav, lalu alignment whisper -> timing.json.

File ini adalah TEMPLATE: tools/produce.py menyalinnya ke folder episode dan
menimpa blok LINES sesuai soal episode itu. Timeline total 26,6 dtk:
  L1 hook | L2 soal | L3 opsi | L4a+L4b countdown | L5 voteA | L6 voteB | L7 tutup | L8 perayaan
"""
import json, os, subprocess, sys

BASE = os.path.dirname(os.path.abspath(__file__))
VO = os.path.join(BASE, "vo")
PUB = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "public", "quizhack")
os.makedirs(PUB, exist_ok=True)
SR = 44100

# (key, file, start_detik, atempo, teks_naskah, kata_tampil)
LINES = [
    ("l1", "line1.wav", 0.05, 1.15, "Seberapa jago kamu berhitung?",
     ["Seberapa", "jago", "kamu", "berhitung?"]),
    ("l2", "line2.wav", 1.95, 1.05, "Berapakah hasil dari enam dikali sembilan?",
     ["Berapakah", "hasil", "dari", "enam", "dikali", "sembilan?"]),
    ("l3", "line3.wav", 5.70, 1.45, "Apakah 54, atau 56?",
     ["Apakah", "lima", "puluh", "empat,", "atau", "lima", "puluh", "enam?"]),
    ("l4a", "line4a.wav", 8.95, 1.32, "Jangan buru-buru!",
     ["Jangan", "buru-buru!"]),
    ("l4b", "line4b.wav", 10.32, 1.25, "Tiga! Dua! Satu!",
     ["3!", "2!", "1!"]),
    ("l5", "line5.wav", 13.00, 1.30, "Kalau pilihanmu A, tekan LIKE!",
     ["Kalau", "pilihanmu", "A,", "tekan", "LIKE!"]),
    ("l6", "line6.wav", 15.55, 1.42, "Kalau pilihanmu B, tekan SUBSCRIBE!",
     ["Kalau", "pilihanmu", "B,", "tekan", "SUBSCRIBE!"]),
    ("l7", "line7.wav", 18.35, 1.10, "Jadi, mana pilihanmu? A, atau B?",
     ["Jadi,", "mana", "pilihanmu?", "A", "atau", "B?"]),
    ("l8", "line8.wav", 23.55, 1.20, "Kamu hebat! Tulis jawabanmu di komentar, ya!",
     ["Kamu", "hebat!", "Tulis", "jawabanmu", "di", "komentar,", "ya!"]),
]
TOTAL = 26.6

def dur(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "csv=p=0", path], capture_output=True, text=True)
    return float(out.stdout.strip())

def run(cmd):
    subprocess.run(cmd, check=True, capture_output=True)

# 1) proses tiap baris: trim silence ujung + atempo, simpan ke public
placements = []
for key, fname, start, atempo, text, disp in LINES:
    src = os.path.join(VO, fname)
    dst = os.path.join(PUB, f"vo-{key}.wav")
    filt = (f"silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
            f"areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
            f"areverse,atempo={atempo}")
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", filt, "-ar", str(SR), dst])
    d = dur(dst)
    placements.append({"key": key, "file": f"vo-{key}.wav", "start": start,
                       "dur": round(d, 3), "end": round(start + d, 3),
                       "text": text, "display": disp})
    print(key, "start", start, "dur", round(d, 2), "end", round(start + d, 2))

# 2) mix vo-full.wav
inputs = []
filters = []
for i, p in enumerate(placements):
    inputs += ["-i", os.path.join(PUB, p["file"])]
    delay = int(p["start"] * 1000)
    filters.append(f"[{i}]adelay={delay}:all=1[a{i}]")
mix = "".join(f"[a{i}]" for i in range(len(placements)))
filters.append(f"{mix}amix=inputs={len(placements)}:normalize=0,atrim=0:{TOTAL},"
               f"apad=whole_dur={TOTAL}[out]")
fc = ";".join(filters)
full = os.path.join(BASE, "vo-full.wav")
run(["ffmpeg", "-y", "-v", "error"] + inputs + ["-filter_complex", fc,
                                                "-map", "[out]", "-ar", str(SR), full])
print("vo-full.wav", dur(full))

# 3) alignment whisper
import numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", full, "-ac", "1", "-ar", "16000",
                      "-f", "f32le", "-"], capture_output=True).stdout
pcm = np.frombuffer(raw, dtype=np.float32)
model = WhisperModel("small", device="cpu", compute_type="int8")
segs, _ = model.transcribe(pcm, language="id", word_timestamps=True)
whisper_words = []
for s in segs:
    for wd in (s.words or []):
        whisper_words.append({"w": wd.word.strip(), "s": round(wd.start, 3), "e": round(wd.end, 3)})
print("whisper words:", len(whisper_words))
for ww in whisper_words:
    print("  ", ww["s"], ww["w"])

# 4) petakan kata naskah ke timing whisper per baris (jendela = placement +/- 0.35)
lines_out = []
wi = 0
for p in placements:
    lo, hi = p["start"] - 0.35, p["end"] + 0.45
    cand = [x for x in whisper_words if lo <= x["s"] < hi]
    disp = p["display"]
    words = []
    if len(cand) == len(disp):
        for dw, cw in zip(disp, cand):
            words.append({"t": dw, "s": cw["s"], "e": cw["e"]})
        mode = "whisper"
    else:
        # fallback proporsional berbobot panjang kata dalam rentang bicara baris
        span_s = cand[0]["s"] if cand else p["start"]
        span_e = cand[-1]["e"] if cand else p["end"]
        weights = [max(len(d), 1) for d in disp]
        tot = sum(weights)
        t = span_s
        for dw, wt in zip(disp, weights):
            dseg = (span_e - span_s) * wt / tot
            words.append({"t": dw, "s": round(t, 3), "e": round(t + dseg, 3)})
            t += dseg
        mode = f"fallback({len(cand)}v{len(disp)})"
    print(p["key"], mode)
    lines_out.append({"key": p["key"], "start": p["start"], "end": p["end"],
                      "text": p["text"], "words": words})

data = {"fps": 30, "totalSec": TOTAL, "lines": lines_out, "placements": placements}
with open(os.path.join(BASE, "timing.json"), "w") as f:
    json.dump(data, f, indent=1, ensure_ascii=False)
print("timing.json OK")
