#!/usr/bin/env python3
"""Alignment per baris: whisper di file VO per baris (sudah atempo+trim),
lalu petakan kata tampil (naskah) ke token whisper dengan aturan span:
- kata angka (enam/sembilan) <-> token digit ("6"/"9")
- frasa angka "lima puluh empat" <-> token "54" (parse ejaan Indonesia)
- kata gabung "buru-buru" / "dikali" <-> gabungan token ("buru"+"-buru", "di"+"kali")
- sisanya posisional 1:1.
Output: timing.json (format sama seperti assemble.py).
Jalankan dengan Python yang sudah terpasang faster-whisper (venv hasil install.sh),
dan set HF_HUB_OFFLINE=1 agar tidak hang menunggu unduhan model."""
import json, os, subprocess
import numpy as np
from faster_whisper import WhisperModel

BASE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), "public", "quizhack")
data = json.load(open(os.path.join(BASE, "timing.json")))
placements = {p["key"]: p for p in data["placements"]}

model = WhisperModel("small", device="cpu", compute_type="int8")

UNITS = {"satu": 1, "dua": 2, "tiga": 3, "empat": 4, "lima": 5,
         "enam": 6, "tujuh": 7, "delapan": 8, "sembilan": 9, "sepuluh": 10,
         "sebelas": 11}

def norm(w):
    return w.lower().strip(".,!?")

def spell_value(words):
    """Parse ejaan angka Indonesia (1-999: belas, puluh, seratus, ratus).
    None bila bukan angka."""
    total, cur = 0, 0
    seen = False
    for w in words:
        if w in UNITS:
            cur += UNITS[w]
            seen = True
        elif w == "belas":
            cur += 10
            seen = True
        elif w == "puluh":
            total += (cur if cur else 1) * 10
            cur = 0
            seen = True
        elif w == "seratus":
            total += 100
            seen = True
        elif w == "ratus":
            total += (cur if cur else 1) * 100
            cur = 0
            seen = True
        else:
            return None
    return (total + cur) if seen else None

def whisper_words(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True).stdout
    pcm = np.frombuffer(raw, dtype=np.float32)
    segs, _ = model.transcribe(pcm, language="id", word_timestamps=True)
    out = []
    for s in segs:
        for wd in (s.words or []):
            out.append({"w": wd.word.strip(), "s": wd.start, "e": wd.end})
    return out

def align(disp, toks):
    """disp: list kata tampil; toks: list token whisper (lokal). Return list (s,e) per kata tampil."""
    res = []
    j = 0
    i = 0
    while i < len(disp):
        d = norm(disp[i])
        if j >= len(toks):
            # kehabisan token: pakai ujung token terakhir
            e = toks[-1]["e"] if toks else 0.0
            res.append((e, e + 0.15))
            i += 1
            continue
        t = toks[j]
        tn = norm(t["w"])
        # 1) cocok langsung / angka tunggal
        if tn == d or (d in UNITS and tn == str(UNITS[d])):
            res.append((t["s"], t["e"]))
            j += 1
            i += 1
            continue
        # 2) token digit menelan frasa ejaan (lima puluh empat -> 54)
        if tn.isdigit():
            grp = [d]
            k = i
            while spell_value(grp) != int(tn) and k + 1 < len(disp):
                k += 1
                grp.append(norm(disp[k]))
            if spell_value(grp) == int(tn):
                # bagi interval token proporsional panjang kata
                weights = [max(len(g), 1) for g in grp]
                tot = sum(weights)
                tt = t["s"]
                for g, wgt in zip(grp, weights):
                    seg = (t["e"] - t["s"]) * wgt / tot
                    res.append((tt, tt + seg))
                    tt += seg
                i = k + 1
                j += 1
                continue
        # 3) kata tampil = gabungan 2 token (di+kali, buru+-buru)
        if j + 1 < len(toks):
            joined = tn + norm(toks[j + 1]["w"]).lstrip("-")
            joined2 = (tn + "-" + norm(toks[j + 1]["w"]).lstrip("-"))
            if joined == d or joined2 == d:
                res.append((t["s"], toks[j + 1]["e"]))
                j += 2
                i += 1
                continue
        # 4) fallback posisional
        res.append((t["s"], t["e"]))
        j += 1
        i += 1
    return res

lines_out = []
for line in data["lines"]:
    p = placements[line["key"]]
    path = os.path.join(PUB, p["file"])
    toks = whisper_words(path)
    spans = align(line["words"] and [w["t"] for w in line["words"]] or [], toks)
    disp = [w["t"] for w in line["words"]]
    words = []
    off = p["start"]
    for dw, (s, e) in zip(disp, spans):
        words.append({"t": dw, "s": round(off + s, 3), "e": round(off + e, 3)})
    print(line["key"], "tokens:", [t["w"] for t in toks], "->", [(w["t"], w["s"]) for w in words])
    lines_out.append({"key": line["key"], "start": line["start"], "end": line["end"],
                      "text": line["text"], "words": words})

data["lines"] = lines_out
with open(os.path.join(BASE, "timing.json"), "w") as f:
    json.dump(data, f, indent=1, ensure_ascii=False)
print("timing.json diperbarui (align2)")
