#!/usr/bin/env python3
"""Konversi timing.json (di cwd episode) -> src/quizHackData.ts proyek."""
import json, os, sys

BASE = os.getcwd()
data = json.load(open(os.path.join(BASE, "timing.json")))
OUT = os.path.join(os.path.dirname(os.path.dirname(BASE)), "src", "quizHackData.ts")

def fmt(x):
    return "%g" % x

lines = []
for ln in data["lines"]:
    words = ", ".join('{t:"%s",s:%s,e:%s}' % (w["t"], fmt(w["s"]), fmt(w["e"])) for w in ln["words"])
    lines.append("  %s: { key: '%s', start: %s, end: %s, words: [%s] }," % (
        ln["key"], ln["key"], fmt(ln["start"]), fmt(ln["end"]), words))

ts = """// AUTO-GENERATED dari timing.json (assemble.py + align2.py) — jangan edit manual.
export type QWord = { t: string; s: number; e: number };
export type QLine = { key: string; start: number; end: number; words: QWord[] };
export const TOTAL_FRAMES = 798;
export const LINES: Record<string, QLine> = {
%s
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
""" % "\n".join(lines)
with open(OUT, "w") as f:
    f.write(ts)
print("quizHackData.ts ditulis:", OUT)
