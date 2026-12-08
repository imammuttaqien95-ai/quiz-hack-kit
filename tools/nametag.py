#!/usr/bin/env python3
"""Tulis teks name tag di plat dada maskot (deterministik, pakai PIL).

Kenapa bukan generate AI? Teks hasil generate AI sering rusak ejaannya.
Cara ini menulis teks ASLI di atas plat name tag kosong yang sudah ada di
gambar pose maskot — hasilnya selalu terbaca persis.

Langkah mencari koordinat plat: buka pose di penampil gambar, perkirakan
kotak plat (x1,y1,x2,y2 dalam piksel), lalu jalankan dan periksa hasilnya;
geser kotak bila belum pas. Bila plat di suatu pose tertutup tangan/lengan,
BIARKAN pose itu tanpa teks — jangan menggambar menimpa kulit.

Contoh:
  python3 tools/nametag.py --image public/quizhack/pose-hook.png \
      --text "Den Bagus" --box 285,1015,430,1095 \
      --font public/fonts/Fredoka.ttf --out public/quizhack/pose-hook.png
Butuh font TTF untuk PIL (woff2 tidak bisa). Unduh Fredoka TTF dari
Google Fonts (github.com/google/fonts, folder ofl/fredoka) — gratis, OFL.
"""
import argparse
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("--image", required=True)
ap.add_argument("--text", required=True)
ap.add_argument("--box", required=True, help="x1,y1,x2,y2 piksel kotak plat")
ap.add_argument("--font", required=True, help="path font TTF tebal (mis. Fredoka Bold)")
ap.add_argument("--color", default="#2E1C0E")
ap.add_argument("--angle", type=float, default=0.0, help="kemiringan teks (derajat, ikuti plat)")
ap.add_argument("--out", required=True)
a = ap.parse_args()

x1, y1, x2, y2 = [int(v) for v in a.box.split(",")]
bw, bh = x2 - x1, y2 - y1
SS = 4  # supersample biar tepi huruf halus
layer = Image.new("RGBA", (bw * SS, bh * SS), (0, 0, 0, 0))
d = ImageDraw.Draw(layer)
size = bh * SS
while size > 8:
    f = ImageFont.truetype(a.font, size)
    tb = d.textbbox((0, 0), a.text, font=f)
    if (tb[2] - tb[0]) <= bw * SS * 0.92 and (tb[3] - tb[1]) <= bh * SS * 0.8:
        break
    size = int(size * 0.92)
tb = d.textbbox((0, 0), a.text, font=f)
tx = (bw * SS - (tb[2] - tb[0])) / 2 - tb[0]
ty = (bh * SS - (tb[3] - tb[1])) / 2 - tb[1]
d.text((tx, ty), a.text, font=f, fill=a.color)
layer = layer.resize((bw, bh), Image.LANCZOS)
if a.angle:
    layer = layer.rotate(a.angle, expand=True, resample=Image.BICUBIC)
img = Image.open(a.image).convert("RGBA")
img.alpha_composite(layer, (x1, y1))
img.save(a.out)
print("name tag tertulis:", a.out)
