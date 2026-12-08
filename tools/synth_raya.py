#!/usr/bin/env python3
"""Aset beat perayaan: music-raya.wav (26,6 dtk, pola sama music-heboh
diperpanjang) + sfx-raya.wav (letupan kembang api + arpeggio sorak, sintesis)."""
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
    return np.sin(ph)

def add_note(buf, freq, start, dur, vol, kind='tri', decay=6.0):
    i0 = int(start*SR); n = int(dur*SR)
    if i0 >= len(buf) or n <= 0: return
    n = min(n, len(buf)-i0)
    t = np.arange(n)/SR
    e = np.exp(-t*decay) * np.minimum(t/0.006, 1)
    buf[i0:i0+n] += vol * tone(freq, t, kind) * e

# Musik 26,6 dtk: pola identik synth2.py (140 BPM, C-G-Am-F, clap 2/4, sparkle)
DUR = 26.6
N = int(SR*DUR)
music = np.zeros(N)
BPM = 140; BEAT = 60/BPM
CHORDS = [([261.63,329.63,392.0], 130.81), ([196.0,246.94,293.66], 98.0),
          ([220.0,261.63,329.63], 110.0), ([174.61,220.0,261.63], 87.31)]
melody_motif = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 587.33]
bar_i = 0; tcur = 0.0
while tcur < DUR:
    tones_c, root = CHORDS[bar_i % 4]
    for bIdx in range(4):
        add_note(music, root, tcur + bIdx*BEAT, BEAT*0.9, 0.30, 'sin', 3.0)
        add_note(music, root*2, tcur + bIdx*BEAT, BEAT*0.5, 0.10, 'tri', 5.0)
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
            add_note(music, f, tcur + e8*BEAT/2, BEAT/2*0.9, 0.07, 'sin', 8.0)
    tcur += BEAT*4; bar_i += 1
save('music-raya.wav', music * 0.9)

# SFX rayakan 3 dtk: 3 letupan kembang api (noise burst lowpass kasar) + arpeggio naik C-E-G-C
sfx = np.zeros(int(SR*3.0))
rng = np.random.default_rng(42)
for k, st in enumerate([0.05, 0.75, 1.5]):
    n = int(0.45*SR); i0 = int(st*SR)
    noise = rng.standard_normal(n) * np.exp(-np.arange(n)/SR*9)
    # lowpass sederhana (moving average) biar bunyinya "boom" bukan "hiss"
    boom = np.convolve(noise, np.ones(24)/24, mode='same')
    sfx[i0:i0+n] += boom * 1.4
    add_note(sfx, 90 - k*10, st, 0.4, 0.5, 'sin', 7.0)
for j, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
    add_note(sfx, f, 0.25 + j*0.16, 0.5, 0.22, 'tri', 5.0)
    add_note(sfx, f*2, 1.7 + j*0.13, 0.45, 0.13, 'tri', 5.0)
save('sfx-raya.wav', sfx)
print("selesai")
