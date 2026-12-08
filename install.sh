#!/usr/bin/env bash
# Instalasi quiz-hack-kit: dependensi Node + venv Python untuk alignment whisper.
set -e
cd "$(dirname "$0")"
echo "== npm install =="
npm install
echo "== Python venv (.venv) + faster-whisper =="
python3 -m venv .venv
./.venv/bin/pip install --upgrade pip
./.venv/bin/pip install faster-whisper numpy pillow
echo ""
echo "SELESAI. Langkah berikutnya:"
echo "1) Buat kunci API Gemini GRATIS di https://aistudio.google.com (Get API Key)"
echo "2) export GEMINI_API_KEYS=\"kunci1,kunci2\"   (boleh banyak kunci, dipisah koma)"
echo "3) Tes kunci: python3 tools/gemtts.py --voice Leda --text \"Tes suara\" --out /tmp/tes.wav"
echo "4) Unduh model whisper sekali: HF_HUB_OFFLINE=0 ./.venv/bin/python -c \"from faster_whisper import WhisperModel; WhisperModel('small', device='cpu', compute_type='int8')\""
echo "5) Render contoh Ep01: npx remotion render QuizHack out/contoh-ep01.mp4"
