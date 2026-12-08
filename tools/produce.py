#!/usr/bin/env python3
"""Driver produksi satu episode QuizHack (VO heboh + paket audio heboh).
Pakai (dari root proyek): python3 tools/produce.py <ep> <f1> <f2> <A> <B>
Contoh: python3 tools/produce.py 03 8 8 56 64   (soal 8x8, opsi A=56, B=64)
Tahap: TTS Leda --style heboh -> assemble.py -> align2.py -> gen_ts ->
update CONFIG+workflow -> commit/push -> GitHub Actions dispatch+watch+download ->
salin output ke out/ + ffprobe + contact sheet QC di folder episode.
Prasyarat: env GEMINI_API_KEYS terisi (lihat tools/gemtts.py), repo sudah
terhubung ke GitHub, dan perintah gh sudah login (untuk jalur render GHA)."""
import json, os, re, subprocess, sys

EP, F1, F2, OA, OB = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
KIT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BATCH = os.path.join(KIT, "tools")
EDIR = os.path.join(KIT, "episodes", f"ep{EP}")
REPO = KIT
GEMTTS = os.path.join(BATCH, "gemtts.py")
_venvpy = os.path.join(KIT, ".venv", "bin", "python")
WPY = _venvpy if os.path.exists(_venvpy) else sys.executable
STYLE = ("Pembawa acara kuis anak yang SANGAT semangat, heboh, dan ceria dengan energi tinggi. "
         "Intonasi naik-turun ekspresif, penekanan kuat pada angka dan kata kunci seperti LIKE dan SUBSCRIBE, "
         "seperti host game show anak di televisi. Tetap ucapkan semua angka dengan jelas dan tepat.")

UNITS = ["nol","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan","sepuluh","sebelas"]
def spell(n):
    if n < 12: return UNITS[n]
    if n < 20: return UNITS[n-10] + " belas"
    if n < 100:
        s = UNITS[n//10] + " puluh"
        return s + (" " + UNITS[n % 10] if n % 10 else "")
    if n < 200:
        s = "seratus"
        return s + (" " + spell(n-100) if n % 100 else "")
    s = UNITS[n//100] + " ratus"
    return s + (" " + spell(n % 100) if n % 100 else "")

def sw(n):  # spell words list
    return spell(n).split()

def run(cmd, cwd=None, check=True, **kw):
    print("+", " ".join(str(c) for c in cmd)[:160], flush=True)
    r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, **kw)
    if r.stdout: print(r.stdout[-3000:], flush=True)
    if r.returncode != 0:
        print("STDERR:", (r.stderr or "")[-2000:], flush=True)
        if check: raise SystemExit(f"GAGAL: {cmd[0]} rc={r.returncode}")
    return r

def silent(path):
    r = subprocess.run(["ffmpeg", "-i", path, "-af", "volumedetect", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.search(r"mean_volume:\s*(-?[\d.]+) dB", r.stderr)
    x = re.search(r"max_volume:\s*(-?[\d.]+) dB", r.stderr)
    if not m or not x: return True
    return float(m.group(1)) < -45 or float(x.group(1)) < -20

# ---------- 1) folder episode + assemble.py terpatch ----------
os.makedirs(os.path.join(EDIR, "vo"), exist_ok=True)
os.makedirs(os.path.join(EDIR, "dl"), exist_ok=True)
tmpl = open(os.path.join(BATCH, "assemble.py")).read()

def disp_l2():
    w = ["Berapakah", "hasil", "dari"] + sw(F1) + ["dikali"] + sw(F2)
    w[-1] += "?"
    return w
def disp_l3():
    a = sw(OA); b = sw(OB)
    a[-1] += ","; b[-1] += "?"
    return ["Apakah"] + a + ["atau"] + b

LINES = [
    ("l1", "line1.wav", 0.05, 1.15, "Seberapa jago kamu berhitung?",
     ["Seberapa", "jago", "kamu", "berhitung?"]),
    ("l2", "line2.wav", 1.95, 1.05, f"Berapakah hasil dari {spell(F1)} dikali {spell(F2)}?", disp_l2()),
    # l3 TTS pakai DIGIT ("132"/"144"), bukan ejaan — pelajaran produksi:
    # ejaan "seratus..." pernah bikin model TTS mengembalikan kandidat kosong
    # (finishReason OTHER, tanpa audio). Display/caption tetap ejaan;
    # align2.py memetakan token digit ke frasa ejaan.
    ("l3", "line3.wav", 5.70, 1.45, f"Apakah {OA}, atau {OB}?", disp_l3()),
    ("l4a", "line4a.wav", 8.95, 1.32, "Jangan buru-buru!", ["Jangan", "buru-buru!"]),
    ("l4b", "line4b.wav", 10.32, 1.25, "Tiga! Dua! Satu!", ["3!", "2!", "1!"]),
    ("l5", "line5.wav", 13.00, 1.30, "Kalau pilihanmu A, tekan LIKE!",
     ["Kalau", "pilihanmu", "A,", "tekan", "LIKE!"]),
    ("l6", "line6.wav", 15.55, 1.42, "Kalau pilihanmu B, tekan SUBSCRIBE!",
     ["Kalau", "pilihanmu", "B,", "tekan", "SUBSCRIBE!"]),
    ("l7", "line7.wav", 18.35, 1.10, "Jadi, mana pilihanmu? A, atau B?",
     ["Jadi,", "mana", "pilihanmu?", "A", "atau", "B?"]),
    ("l8", "line8.wav", 23.55, 1.20, "Kamu hebat! Tulis jawabanmu di komentar, ya!",
     ["Kamu", "hebat!", "Tulis", "jawabanmu", "di", "komentar,", "ya!"]),
]
block = "LINES = [\n"
for k, fn, st, at, tx, dp in LINES:
    block += f'    ("{k}", "{fn}", {st}, {at}, "{tx}",\n     {dp}),\n'
block += "]\n"
new_tmpl, n = re.subn(r"LINES = \[.*?\n\]\n", block, tmpl, count=1, flags=re.S)
assert n == 1, "patch LINES gagal"
new_tmpl = new_tmpl.replace("TOTAL = 23.4", "TOTAL = 26.6")
open(os.path.join(EDIR, "assemble.py"), "w").write(new_tmpl)
subprocess.run(["cp", os.path.join(BATCH, "align2.py"), os.path.join(EDIR, "align2.py")], check=True)
print(f"== Ep{EP}: {F1}x{F2} A={OA} B={OB} | l2='{LINES[1][4]}' | l3='{LINES[2][4]}'", flush=True)

# ---------- 2) TTS heboh ----------
for k, fn, st, at, tx, dp in LINES:
    out = os.path.join(EDIR, "vo", fn)
    if os.path.exists(out) and os.path.getsize(out) > 8000 and not silent(out):
        print(f"  TTS {fn} sudah ada, lewati", flush=True)
        continue
    ok = False
    import time as _t
    for attempt in range(6):
        r = subprocess.run(["python3", GEMTTS, "--voice", "Leda", "--text", tx,
                            "--style", STYLE, "--out", out],
                           capture_output=True, text=True)
        if r.returncode == 0 and os.path.exists(out) and os.path.getsize(out) > 8000 and not silent(out):
            ok = True; break
        print(f"  TTS {fn} attempt {attempt+1} gagal: rc={r.returncode} {(r.stdout or '')[-200:]} {(r.stderr or '')[-200:]}", flush=True)
        if attempt < 5:
            wait = 25 * (attempt + 1)
            print(f"  ... jeda {wait}s (kemungkinan rate-limit) lalu retry", flush=True)
            _t.sleep(wait)
    if not ok:
        # Fallback hemat kuota: baris yang teksnya IDENTIK di semua episode
        # (l1, l4a, l4b, l5, l6, l7, l8) boleh memakai take cadangan dari
        # episodes/_cache-vo/ bila kamu menyimpannya di sana (salin vo/*.wav
        # dari satu episode yang berhasil). Baris soal/opsi (l2/l3) TIDAK
        # pernah memakai fallback — selalu generate segar.
        if fn not in ("line2.wav", "line3.wav"):
            fb = os.path.join(KIT, "episodes", "_cache-vo", fn)
        else:
            fb = None
        if fb and os.path.exists(fb) and not silent(fb):
            subprocess.run(["cp", fb, out], check=True)
            print(f"  TTS {fn}: pakai FALLBACK take identik", flush=True)
        else:
            raise SystemExit(f"GAGAL TTS {fn} setelah 6x")
    else:
        print(f"  TTS {fn} OK", flush=True)
    _t.sleep(6)  # pacing antar baris agar tidak kena 429

# ---------- 3) assemble + align, atempo ADAPTIF ----------
# VO heboh durasinya bervariasi per take: bila ada baris meluber >0.15 dtk ke
# start baris berikutnya, naikkan atempo baris itu secara proporsional lalu
# rakit ulang (maks 4 iterasi). TTS mentah tidak berubah.
atempos = {k: at for k, fn, st, at, tx, dp in LINES}
asm_path = os.path.join(EDIR, "assemble.py")
for iteration in range(4):
    run(["python3", "assemble.py"], cwd=EDIR)
    run([WPY, "align2.py"], cwd=EDIR)
    run(["python3", os.path.join(BATCH, "gen_ts.py")], cwd=EDIR)
    tj = json.load(open(os.path.join(EDIR, "timing.json")))
    starts = [p["start"] for p in tj["placements"]] + [26.6]
    luber = []
    for p, nxt in zip(tj["placements"], starts[1:]):
        over = p["end"] - nxt
        flag = "  <-- LUBER" if over > 0.15 else ""
        if flag: luber.append((p, nxt))
        print(f"  timing {p['key']}: {p['start']} -> {p['end']} (beat berikut {nxt}){flag}", flush=True)
    if not luber:
        break
    if iteration == 3:
        raise SystemExit(f"GAGAL timing: {[p['key'] for p, _ in luber]} tetap meluber setelah 4 iterasi atempo")
    src = open(asm_path).read()
    for p, nxt in luber:
        key = p["key"]
        slot = (nxt - 0.08) - p["start"]
        factor = (p["dur"] / slot) * 1.03
        new_at = round(min(atempos[key] * factor, 1.80), 3)
        pat = rf'("{key}", "[^"]+", [\d.]+, )[\d.]+'
        src, nsub = re.subn(pat, rf'\g<1>{new_at}', src, count=1)
        assert nsub == 1, f"patch atempo {key} gagal"
        print(f"  atempo {key}: {atempos[key]} -> {new_at} (dur {p['dur']}, slot {round(slot,2)})", flush=True)
        atempos[key] = new_at
    open(asm_path, "w").write(src)

# ---------- 4) repo: CONFIG + workflow ----------
tsx = os.path.join(REPO, "src/QuizHack.tsx")
src = open(tsx).read()
src, _nt = re.subn(r'theme: "[^"]*"', 'theme: "hitung"', src, count=1)
src, _nh1 = re.subn(r'hookTop: "[^"]*"', 'hookTop: "Seberapa"', src, count=1)
src, _nh2 = re.subn(r'hookMid: "[^"]*"', 'hookMid: "Jago Kamu"', src, count=1)
src, _nh3 = re.subn(r'hookKeyword: "[^"]*"', 'hookKeyword: "BERHITUNG?"', src, count=1)
src, _nq1 = re.subn(r'questionLine1: "[^"]*"', 'questionLine1: "Hasil dari"', src, count=1)
src, _nw1 = re.subn(r'qWord1: \d+', 'qWord1: 1', src, count=1)
src, _nw2 = re.subn(r'qWord2: \d+', 'qWord2: 3', src, count=1)
assert (_nt, _nh1, _nh2, _nh3, _nq1, _nw1, _nw2) == (1, 1, 1, 1, 1, 1, 1), f"patch reset CONFIG hitungan gagal {(_nt,_nh1,_nh2,_nh3,_nq1,_nw1,_nw2)}"
src, n1 = re.subn(r'questionText: "[^"]*"', f'questionText: "{F1} × {F2} = ?"', src, count=1)
src, n2 = re.subn(r'optionA: "[^"]*"', f'optionA: "{OA}"', src, count=1)
src, n3 = re.subn(r'optionB: "[^"]*"', f'optionB: "{OB}"', src, count=1)
assert (n1, n2, n3) == (1, 1, 1), f"patch CONFIG gagal {(n1,n2,n3)}"
open(tsx, "w").write(src)

WF = """name: Render QuizHack EpXX (Auto Subscribe Hack - Hitungan)

on:
  workflow_dispatch:

jobs:
  render:
    runs-on: ubuntu-latest
    timeout-minutes: 60
    steps:
      - uses: actions/checkout@v4
      - name: Install CJK fonts
        run: sudo apt-get update -qq && sudo apt-get install -y -qq fonts-noto-cjk > /dev/null 2>&1 || true
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - name: Render QuizHack (HQ pro)
        run: |
          START=$(date +%s)
          npx remotion render QuizHack out/kuis-hack-epXX-hitung.mp4 --concurrency=$(nproc) --crf=17 --jpeg-quality=100 --x264-preset=slow --log=info
          echo "RENDER_SECONDS=$(( $(date +%s) - START ))" >> $GITHUB_STEP_SUMMARY
          ls -lh out/kuis-hack-epXX-hitung.mp4 >> $GITHUB_STEP_SUMMARY
      - uses: actions/upload-artifact@v4
        with:
          name: quiz-hack-epXX-render
          path: out/kuis-hack-epXX-hitung.mp4
          retention-days: 7
"""
wf = os.path.join(REPO, ".github/workflows/render-quiz-hack.yml")
open(wf, "w").write(WF.replace("XX", EP))
print("CONFIG + workflow -> Ep" + EP, flush=True)

# ---------- 5) commit, push, dispatch, watch, download ----------
run(["git", "add", "src/QuizHack.tsx", "src/quizHackData.ts", "public/quizhack",
     ".github/workflows/render-quiz-hack.yml"], cwd=REPO)
run(["git", "commit", "-m", f"QuizHack Ep{EP}: {F1}x{F2} (A {OA}, B {OB}) — VO heboh Leda + paket audio heboh + akhiran HEBAT/rayakan"],
    cwd=REPO, check=False)
run(["git", "push"], cwd=REPO)
run(["gh", "workflow", "run", "render-quiz-hack.yml"], cwd=REPO)
import time; time.sleep(8)
r = run(["gh", "run", "list", "--workflow=render-quiz-hack.yml", "--limit", "1",
         "--json", "databaseId,status", "-q", ".[0].databaseId"], cwd=REPO)
run_id = r.stdout.strip().splitlines()[-1].strip()
print("GHA run id:", run_id, flush=True)
run(["gh", "run", "watch", run_id, "--exit-status"], cwd=REPO)
dl = os.path.join(EDIR, "dl")
run(["gh", "run", "download", run_id, "-n", f"quiz-hack-ep{EP}-render", "-D", dl], cwd=REPO)
rendered = os.path.join(dl, f"kuis-hack-ep{EP}-hitung.mp4")
assert os.path.exists(rendered), f"artifact tidak ditemukan di {dl}: {os.listdir(dl)}"

# ---------- 6) output final + verifikasi + contact sheet ----------
os.makedirs(os.path.join(KIT, "out"), exist_ok=True)
final = os.path.join(KIT, "out", f"kuis-hack-ep{EP}-hitung.mp4")
subprocess.run(["cp", rendered, final], check=True)
r = run(["ffprobe", "-v", "error", "-show_entries", "stream=width,height,r_frame_rate,codec_type",
         "-show_entries", "format=duration,size", "-of", "json", final])
qc = os.path.join(EDIR, "qc")
os.makedirs(qc, exist_ok=True)
frames = []
for i, tsec in enumerate([1.0, 4.0, 7.5, 11.0, 14.0, 16.8, 20.5, 25.2]):
    fp = os.path.join(qc, f"s{i}-{tsec}.png")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(tsec), "-i", final,
                    "-frames:v", "1", "-vf", "scale=270:480", fp], check=True)
    frames.append(fp)
cmd = ["ffmpeg", "-y", "-v", "error"] + sum([["-i", f] for f in frames], []) + \
      ["-filter_complex", "hstack=inputs=8", os.path.join(qc, "contact-sheet.png")]
subprocess.run(cmd, check=True)
# QC audio: peak level (anti clipping)
r = subprocess.run(["ffmpeg", "-i", final, "-af", "volumedetect", "-f", "null", "-"],
                   capture_output=True, text=True)
mx = re.search(r"max_volume:\s*(-?[\d.]+) dB", r.stderr)
mn = re.search(r"mean_volume:\s*(-?[\d.]+) dB", r.stderr)
print(f"AUDIO QC: mean={mn.group(1) if mn else '?'} dB, max={mx.group(1) if mx else '?'} dB", flush=True)
print(f"SELESAI Ep{EP}: {final} run={run_id}", flush=True)
