#!/usr/bin/env python3
"""Paket audio HEBOH QuizHack (sintesis sendiri, bebas hak cipta).
Musik game-show anak 140 BPM + SFX diperkaya. Output langsung ke public/quizhack/
dengan nama music-heboh.wav, sfx-*2.wav, sfx-drumroll/click/bell/sting.wav."""
import numpy as np, wave, os
SR = 44100
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'quizhack')
os.makedirs(OUT, exist_ok=True)

def save(name, y):
    y = np.clip(y, -0.98, 0.98)
    pcm = (y * 32767).astype(np.int16)
    w = wave.open(f'{OUT}/{name}', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes()); w.close()
    print(name, round(len(y)/SR, 2), 'dtk, peak', round(float(np.max(np.abs(y))), 3))

def tone(freq, t, kind='tri'):
    ph = 2*np.pi*freq*t
    if kind == 'tri':
        return 0.65*np.sin(ph) + 0.25*np.sin(3*ph) + 0.1*np.sin(5*ph)
    if kind == 'sq':
        return 0.5*np.sign(np.sin(ph)) * (0.6 + 0.4*np.sin(ph))
    return np.sin(ph)

def add_note(buf, freq, start, dur, vol, kind='tri', decay=6.0):
    i0 = int(start*SR); n = int(dur*SR)
    if i0 >= len(buf) or n <= 0: return
    n = min(n, len(buf)-i0)
    t = np.arange(n)/SR
    e = np.exp(-t*decay) * np.minimum(t/0.006, 1)
    buf[i0:i0+n] += vol * tone(freq, t, kind) * e

# ---------- MUSIC: game-show anak upbeat, C major, 140 BPM, loop 23.4 dtk ----------
DUR = 23.4
N = int(SR*DUR)
music = np.zeros(N)
BPM = 140; BEAT = 60/BPM; BAR = BEAT*4
CHORDS = [([261.63,329.63,392.0], 130.81), ([196.0,246.94,293.66], 98.0),
          ([220.0,261.63,329.63], 110.0), ([174.61,220.0,261.63], 87.31)]
melody_motif = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 587.33]
bar_i = 0; tcur = 0.0
while tcur < DUR:
    tones_c, root = CHORDS[bar_i % 4]
    for bIdx in range(4):
        add_note(music, root, tcur + bIdx*BEAT, BEAT*0.9, 0.30, 'sin', 3.0)
        add_note(music, root*2, tcur + bIdx*BEAT, BEAT*0.5, 0.10, 'tri', 5.0)
        # clap di beat 2 & 4
        if bIdx in (1, 3):
            i0 = int((tcur + bIdx*BEAT)*SR); n = min(int(0.07*SR), len(music)-i0)
            if n > 0:
                rngc = np.random.default_rng(100 + bar_i*4 + bIdx)
                tt = np.arange(n)/SR
                music[i0:i0+n] += 0.16 * rngc.standard_normal(n) * np.exp(-tt*55)
    for e8 in range(8):
        f = tones_c[e8 % 3] * (2 if e8 % 4 == 3 else 1)
        add_note(music, f, tcur + e8*BEAT/2, BEAT/2*0.95, 0.17, 'tri', 7.0)
    if bar_i % 2 == 0:
        for e8 in range(8):
            f = melody_motif[e8] * (tones_c[0]/261.63)
            add_note(music, f, tcur + e8*BEAT/2, BEAT/2, 0.11, 'sin', 5.0)
    # sparkle 16ths di separuh bar terakhir tiap 2 bar
    if bar_i % 2 == 1:
        for s16 in range(8, 16):
            f = tones_c[s16 % 3] * 4
            add_note(music, f, tcur + s16*BEAT/4, BEAT/4*0.9, 0.05, 'sin', 9.0)
    for bIdx in range(4):
        i0 = int((tcur + bIdx*BEAT)*SR); n = min(int(0.09*SR), len(music)-i0)
        if n <= 0: continue
        tt = np.arange(n)/SR
        music[i0:i0+n] += 0.38 * np.sin(2*np.pi*(130-70*tt/0.09)*tt) * np.exp(-tt*30)
    for e8 in range(8):
        if e8 % 2 == 1:
            i0 = int((tcur + e8*BEAT/2)*SR); n = min(int(0.03*SR), len(music)-i0)
            if n <= 0: continue
            music[i0:i0+n] += 0.055 * np.random.default_rng(e8+bar_i*8).standard_normal(n) * np.exp(-np.arange(n)/SR*120)
    tcur += BAR; bar_i += 1
# samakan ujung-awal loop: crossfade 0.25 dtk terakhir ke awal (musik periodik per 4 bar ≈ 6.857 dtk; 23.4 bukan kelipatan pas,
# jadi lunakkan ujung dengan fade-out sangat pendek agar tidak klik)
fade = int(0.05*SR)
music[-fade:] *= np.linspace(1, 0, fade)
music *= 0.55
save('music-heboh.wav', music)

# ---------- SFX ----------
# pop lebih cerah & punchy
t = np.arange(int(0.14*SR))/SR
pop = np.sin(2*np.pi*(500 - 2900*t)*t) * np.exp(-t*34)
pop += 0.35*np.sin(2*np.pi*1560*t) * np.exp(-t*60)
save('sfx-pop2.wav', pop*0.85)
# whoosh lebih hidup (band sweep naik)
t = np.arange(int(0.30*SR))/SR
rng = np.random.default_rng(7)
noise = rng.standard_normal(len(t))
lp = np.cumsum(noise)/22; lp = lp - np.mean(lp)
whoosh = lp * np.sin(np.pi*t/t[-1])**2 * (0.7 + 0.6*t/t[-1])
save('sfx-whoosh2.wav', whoosh*1.5)
# tick lebih tegas
t = np.arange(int(0.06*SR))/SR
tick = (np.sin(2*np.pi*1350*t) + 0.4*np.sin(2*np.pi*2100*t)) * np.exp(-t*65)
save('sfx-tick2.wav', tick*0.75)
# ding dua nada lebih tegas (di angka "1")
t = np.arange(int(0.65*SR))/SR
ding = (np.sin(2*np.pi*1046*t) + 0.6*np.sin(2*np.pi*1568*t) + 0.3*np.sin(2*np.pi*2093*t)) * np.exp(-t*6)
save('sfx-ding2.wav', ding*0.55)
# drumroll singkat crescendo (naik tensi sebelum angka terakhir)
D = 0.95
t = np.arange(int(D*SR))/SR
rng2 = np.random.default_rng(21)
roll_noise = rng2.standard_normal(len(t))
roll_lp = np.cumsum(roll_noise)/14; roll_lp -= np.mean(roll_lp)
hits = (0.5 + 0.5*np.sin(2*np.pi*26*t)**2)  # pukulan snare ±26 Hz
roll = roll_lp * hits * (t/D)**1.6 * 2.4
roll *= np.minimum(t/0.03, 1)
save('sfx-drumroll.wav', roll)
# klik vote A (klik + bunyi jempol naik)
t = np.arange(int(0.22*SR))/SR
click = np.sin(2*np.pi*1800*t) * np.exp(-t*90)
up = np.sin(2*np.pi*(700 + 1600*t)*t) * np.exp(-t*14) * (t > 0.03)
save('sfx-click.wav', (click*0.7 + up*0.45))
# lonceng vote B (bell shake 3x)
t = np.arange(int(0.55*SR))/SR
bell = np.zeros(len(t))
for k, st in enumerate([0.0, 0.14, 0.28]):
    m = t >= st
    bell[m] += (np.sin(2*np.pi*1567*t[m]) + 0.55*np.sin(2*np.pi*2093*t[m]) + 0.3*np.sin(2*np.pi*2637*t[m])) * np.exp(-(t[m]-st)*16) * (0.9 - 0.18*k)
save('sfx-bell.wav', bell*0.5)
# sting tanda tanya penutup (naik, menggantung di nada tak selesai)
sting = np.zeros(int(1.15*SR))
for f, st, du in [(523.25, 0.0, 0.16), (659.25, 0.13, 0.16), (783.99, 0.26, 0.20), (1046.5, 0.42, 0.55)]:
    add_note(sting, f, st, du, 0.34, 'tri', 4.5)
    add_note(sting, f*1.5, st, du*0.7, 0.10, 'sin', 6.0)
save('sfx-sting.wav', sting)
print('PAKET AUDIO HEBOH SELESAI')
