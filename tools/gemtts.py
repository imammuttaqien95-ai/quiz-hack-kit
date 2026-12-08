#!/usr/bin/env python3
"""Gemini API Text-to-Speech helper (mandiri, tanpa konektor apa pun).

Kunci API dibaca dari environment variable MILIKMU SENDIRI:
  GEMINI_API_KEYS="kunci1,kunci2,kunci3"   (banyak kunci, dipisah koma, untuk rotasi)
  GEMINI_API_KEY="kunci1"                  (satu kunci juga bisa)
Dapatkan kunci gratis di https://aistudio.google.com (Get API Key).
JANGAN pernah membagikan kuncimu atau men-commit-nya ke Git.

Bila env kosong, kunci diambil dari Secure Vault lewat konektor
custom.gemini-tts-1/2/3/4 (surrogate; kunci asli tidak pernah tertulis di
file/env/log). Rotasi + cooldown tetap sama.

Pakai:
  python3 gemtts.py --voice Leda --text "Halo!" --out halo.wav
  python3 gemtts.py --voice Leda --style "Sangat semangat dan heboh" --text "..." --out vo.wav

Perilaku: kunci dicoba berurutan; yang gagal (429/5xx/timeout) masuk cooldown
600 detik (dicatat di gemtts-cooldown.json di folder ini) dan dilewati pada
panggilan berikutnya. Output WAV 24kHz 16-bit mono.
Suara perempuan ceria yang cocok untuk format ini: Leda. Suara lain misalnya
Puck, Charon, Fenrir (laki-laki) — lihat dokumentasi Gemini TTS.
"""
import argparse, base64, json, os, sys, time, urllib.request, wave

try:
    sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
    from dynamic_credentials import add_surrogate_to_request
except Exception:
    add_surrogate_to_request = None

# Konektor Secure Vault (dipakai hanya bila env GEMINI_API_KEYS kosong).
CONNECTOR_KEYS = ["custom.gemini-tts-1", "custom.gemini-tts-2", "custom.gemini-tts-3", "custom.gemini-tts-4"]

HOST = "generativelanguage.googleapis.com"
STATE_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "gemtts-cooldown.json")
COOLDOWN_SECS = 600

def load_keys():
    """Kembalikan daftar entri ("env", kunci) atau ("conn", nama-konektor).

    Env didahulukan (perilaku asli panduan). Bila env kosong, pakai konektor
    Secure Vault — kunci asli tidak pernah dibaca atau ditulis ke mana pun.
    """
    raw = os.environ.get("GEMINI_API_KEYS") or os.environ.get("GEMINI_API_KEY") or ""
    keys = [("env", k.strip()) for k in raw.split(",") if k.strip()]
    if keys:
        return keys
    if add_surrogate_to_request is not None:
        return [("conn", name) for name in CONNECTOR_KEYS]
    raise SystemExit("ERROR: env GEMINI_API_KEYS / GEMINI_API_KEY belum diisi. "
                     "Buat kunci gratis di https://aistudio.google.com lalu export dulu.")

def load_cooldowns():
    try:
        return {k: float(v) for k, v in json.load(open(STATE_FILE)).items()}
    except Exception:
        return {}

def save_cooldowns(state):
    try:
        json.dump(state, open(STATE_FILE, "w"))
    except Exception:
        pass

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused, verify the endpoint")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--text", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--style", default="")
    ap.add_argument("--model", default="gemini-2.5-flash-preview-tts")
    args = ap.parse_args()

    keys = load_keys()
    text = f"{args.style}: {args.text}" if args.style else args.text
    payload = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": args.voice}}},
        },
    }
    url = f"https://{HOST}/v1beta/models/{args.model}:generateContent"
    cooldowns = load_cooldowns()
    now = time.time()
    order = [i for i in range(len(keys)) if cooldowns.get(str(i), 0) <= now] or list(range(len(keys)))
    res, used, last_err = None, None, None
    for i in order:
        try:
            req = urllib.request.Request(url, data=json.dumps(payload).encode(), method="POST")
            req.add_header("Content-Type", "application/json")
            kind, val = keys[i]
            if kind == "env":
                req.add_header("x-goog-api-key", val)
            else:
                add_surrogate_to_request(req, val, allowed_hosts=[HOST])
            with urllib.request.build_opener(NoRedirect()).open(req, timeout=120) as resp:
                res = json.loads(resp.read().decode())
            used = i
            break
        except Exception as e:
            last_err = e
            print(f"kunci #{i+1} gagal ({type(e).__name__}: {str(e)[:120]}), rotasi...", file=sys.stderr)
            cooldowns[str(i)] = time.time() + COOLDOWN_SECS
            save_cooldowns(cooldowns)
    if res is None:
        raise RuntimeError(f"semua kunci gagal; error terakhir: {last_err}")
    if str(used) in cooldowns:
        del cooldowns[str(used)]
        save_cooldowns(cooldowns)
    pcm = None
    for p in res["candidates"][0]["content"]["parts"]:
        if "inlineData" in p:
            pcm = base64.b64decode(p["inlineData"]["data"])
            break
    if pcm is None:
        raise RuntimeError(f"tidak ada audio di respons: {json.dumps(res)[:300]}")
    with wave.open(args.out, "wb") as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(24000)
        wv.writeframes(pcm)
    print(json.dumps({"out": args.out, "pcm_bytes": len(pcm),
                      "seconds": round(len(pcm) / 2 / 24000, 2), "voice": args.voice,
                      "key_index": used + 1}))

if __name__ == "__main__":
    main()
