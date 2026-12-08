/**
 * QuizHack — format "Auto Subscribe Hack": kuis vertikal vote pakai tombol.
 * Ep02: hitungan 7 x 6 (A. 42 benar, B. 48 jebakan) — jawaban TIDAK diungkap.
 * Struktur 8 beat mengikuti SKILL auto-subscribe-hack (peta waktu referensi).
 * Ganti soal episode berikutnya: ubah CONFIG + file VO/timing (quizHackData.ts).
 *
 * TIPOGRAFI — STANDAR RISET ANAK (2026-12-07 sore, menggantikan bubble per huruf):
 * berdasarkan riset gaya tulisan anak YouTube (Frontiers in Psychology 2023:
 * huruf rounded dibaca lebih cepat & terasa lebih menyenangkan; pola
 * Cocomelon/Pinkfong/Blippi: rounded tebal + outline stiker + warna terkunci).
 * - Font: Fredoka Bold (utama: judul/soal/opsi), Luckiest Guy (HANYA hook
 *   pendek & angka countdown), Nunito ExtraBold (caption). Semua OFL/Apache.
 * - Soal Title Case (ALL CAPS hanya hook pendek), maks ±30 karakter/baris.
 * - Warna DIKUNCI: soal putih di pil biru #2D9CDB; opsi A biru #2196F3;
 *   opsi B oranye #FF8A00; countdown kuning #FFD93D -> merah #FF5252 di "1";
 *   CTA Like putih di pil pink #FF5A76; Subscribe merah brand #FF0033.
 * - Outline "STIKER HALUS": SVG <text> paintOrder=stroke (stroke 6-8%
 *   tinggi huruf digambar DI BELAKANG fill, linejoin round) + SATU drop
 *   shadow halus. WebkitTextStroke DILARANG untuk teks display (outline
 *   putus-putus/belang di huruf rapat — standar final).
 *   Glossy hanya di kata hook. Animasi pop overshoot 250-350ms lalu DIAM.
 * - Safe zone Shorts: teks utama di x 60-888, y 300-1240 (kontainer teks
 *   digeser kiri: right offset 192px). Maskot tetap di bawah (di luar zona
 *   aman konservatif — deviasi tercatat di SKILL.md).
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  interpolateColors,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BEATS, LINES, TOTAL_FRAMES } from "./quizHackData";

const FPS = 30;
const FONT_MAIN = "'Fredoka',sans-serif";
const FONT_HOOK = "'Luckiest Guy',sans-serif";
const FONT_CAP = "'Nunito',sans-serif";
const INK = "#111111"; // outline stiker
const NAVY = "#1D1440";
const YELLOW = "#FFD93D";
const BLUE_Q = "#2D9CDB"; // pil soal
const BLUE_A = "#2196F3"; // opsi A (terkunci)
const ORANGE_B = "#FF8A00"; // opsi B (terkunci)
const PINK_CTA = "#FF5A76"; // CTA Like
const RED_BRAND = "#FF0033"; // CTA Subscribe
const RED_COUNT = "#FF5252"; // countdown "1"

const FONT_CSS = `
@font-face { font-family: 'Fredoka'; src: url('${staticFile("fonts/Fredoka.woff2")}') format('woff2'); font-weight: 300 700; }
@font-face { font-family: 'Luckiest Guy'; src: url('${staticFile("fonts/LuckiestGuy.woff2")}') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Nunito'; src: url('${staticFile("fonts/Nunito-800.woff2")}') format('woff2'); font-weight: 800; }
@font-face { font-family: 'Baloo 2'; src: url('${staticFile("fonts/Baloo2.woff2")}') format('woff2'); font-weight: 400 800; }
`;

export const CONFIG = {
  theme: "hitung",
  hookTop: "Seberapa",
  hookMid: "Jago Kamu",
  hookKeyword: "BERHITUNG?",
  questionLine1: "Hasil dari",
  questionText: "25 × 4 = ?",
  qWord1: 1,
  qWord2: 3,
  optionA: "96",
  optionB: "100",
};

// ---------- util ----------
// Pop overshoot 250-350ms (spring underdamped), lalu teks DIAM total.
const sec = (s: number) => Math.round(s * FPS);
const pop = (frame: number, at: number, cfg = {}) =>
  spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 210, mass: 0.8, ...cfg } });
const popStyle = (s: number): React.CSSProperties => ({
  transform: `scale(${Math.max(0, s)})`,
  opacity: s <= 0 ? 0 : Math.min(1, s * 1.6),
});
const rise = (frame: number, at: number, cfg = {}) =>
  spring({ frame: frame - at, fps: FPS, config: { damping: 16, stiffness: 160, mass: 0.85, ...cfg } });
const riseStyle = (s: number, dist = 26): React.CSSProperties => ({
  transform: `translateY(${(1 - s) * dist}px) scale(${0.97 + s * 0.03})`,
  opacity: s <= 0 ? 0 : Math.min(1, s * 1.4),
});

// ---------- teks stiker "STIKER HALUS" (outline vektor SVG, standar final) ----------
// Teknik LAMA (WebkitTextStroke + text-shadow bertumpuk) DIBUANG: stroke-nya
// digambar MENIMPA fill sehingga outline putus-putus/belang dan garis hitam
// nyelip di tengah huruf rapat (b, p) pada Fredoka gemuk.
// Teknik BARU: SVG <text> dengan paintOrder="stroke" + strokeLinejoin/
// Linecap="round" — stroke digambar DI BELAKANG fill, menyatu mulus seperti
// stiker vektor; fill bersih di atasnya; plus SATU drop-shadow halus di
// bawah (CSS filter pada <svg>, bukan text-shadow bertumpuk).
// Lebar teks diestimasi per karakter (faktor em per font) + padding >=
// stroke agar tidak terpotong; <svg overflow="visible"> sebagai pengaman.
// Glossy (gradasi terang di separuh atas huruf) HANYA untuk kata hook.
const CHAR_W_MAIN: Record<string, number> = {
  " ": 0.3, "?": 0.52, "!": 0.32, ".": 0.3, ",": 0.3, "'": 0.24, "×": 0.58, "=": 0.64, "-": 0.38, ":": 0.3,
  i: 0.28, j: 0.3, l: 0.28, r: 0.4, t: 0.38, f: 0.36, m: 0.92, w: 0.86,
  A: 0.72, B: 0.68, S: 0.66, M: 0.88, W: 0.94,
};
const CHAR_W_HOOK: Record<string, number> = {
  " ": 0.3, "?": 0.56, "!": 0.36, ".": 0.3, ",": 0.3, "×": 0.6, "=": 0.66,
  I: 0.34, J: 0.52, M: 0.86, W: 0.92,
};
const measureText = (text: string, size: number, font: "main" | "hook") => {
  const table = font === "hook" ? CHAR_W_HOOK : CHAR_W_MAIN;
  let em = 0;
  for (const ch of text) {
    const w = table[ch];
    if (w !== undefined) em += w;
    else if (ch >= "0" && ch <= "9") em += font === "hook" ? 0.62 : 0.6;
    else if (ch >= "A" && ch <= "Z") em += font === "hook" ? 0.68 : 0.7;
    else em += 0.585;
  }
  return em * size * 1.05 + text.length * 0.5; // faktor aman + letterSpacing 0.5px lama
};

// Kecilkan ukuran font sampai lebar teks (termasuk padding stroke SVG) muat
// di maxInner — mencegah pil soal melebar melewati layar (catatan produksi
// 2026-12-08: bubble detik 3-5 kepotong di tepi kiri).
const fitSize = (text: string, base: number, maxInner: number) => {
  let size = base;
  while (size > 40 && measureText(text, size, "main") + size * 0.24 > maxInner) size -= 2;
  return size;
};

// Primitif teks SVG bersih (tanpa animasi) — dipakai StickerText, countdown,
// MiniChip, dan CtaPill agar SEMUA teks display memakai teknik yang sama.
const SvgText: React.FC<{
  text: string;
  size: number;
  font?: "main" | "hook";
  color?: string;
  stroke?: string;
  strokeRatio?: number; // 0 = tanpa outline (mode clean, hanya shadow halus)
  gloss?: boolean;
  weight?: number;
}> = ({ text, size, font = "main", color = "#FFFFFF", stroke = INK, strokeRatio = 0.07, gloss, weight = 700 }) => {
  const rawId = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const gid = `gloss-${rawId}`;
  const strokeW = strokeRatio > 0 ? Math.max(5, Math.round(size * strokeRatio)) : 0;
  const padX = strokeW + size * 0.06;
  const w = Math.ceil(measureText(text, size, font) + padX * 2);
  const h = Math.ceil(size * 1.26 + strokeW);
  const baseline = size * 0.92 + strokeW / 2;
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      style={{ display: "block", overflow: "visible", filter: `drop-shadow(0 ${Math.max(2, Math.round(size * 0.055))}px 0 rgba(0,0,0,0.45))` }}
    >
      {gloss && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="52%" stopColor="#FFE873" />
            <stop offset="100%" stopColor="#FFD93D" />
          </linearGradient>
        </defs>
      )}
      <text
        x={w / 2}
        y={baseline}
        textAnchor="middle"
        fontFamily={font === "hook" ? FONT_HOOK : FONT_MAIN}
        fontWeight={font === "hook" ? 400 : weight}
        fontSize={size}
        letterSpacing={0.5}
        fill={gloss ? `url(#${gid})` : color}
        stroke={strokeW > 0 ? stroke : "none"}
        strokeWidth={strokeW}
        paintOrder="stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {text}
      </text>
    </svg>
  );
};

const StickerText: React.FC<{
  text: string;
  size: number;
  at: number;
  font?: "main" | "hook";
  color?: string;
  stroke?: string;
  strokeRatio?: number;
  gloss?: boolean;
  weight?: number;
  align?: "left" | "center";
}> = ({ text, size, at, font = "main", color = "#FFFFFF", stroke = INK, strokeRatio = 0.07, gloss, weight = 700 }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at);
  return (
    <div style={{ ...popStyle(s), display: "flex", justifyContent: "center" }}>
      <SvgText text={text} size={size} font={font} color={color} stroke={stroke} strokeRatio={strokeRatio} gloss={gloss} weight={weight} />
    </div>
  );
};

// ---------- latar: blok warna hidup + pola halus + sparkle ----------
const Sparkles: React.FC<{ seed: number; n?: number }> = ({ seed, n = 13 }) => {
  const frame = useCurrentFrame();
  const stars = Array.from({ length: n }, (_, i) => {
    const r = (k: number) => {
      const x = Math.sin(seed * 999 + i * 131 + k * 57) * 10000;
      return x - Math.floor(x);
    };
    return {
      x: 40 + r(1) * 1000,
      y: 60 + r(2) * 1150,
      s: 12 + r(3) * 22,
      ph: r(4) * Math.PI * 2,
      sp: 0.06 + r(5) * 0.1,
      c: ["#FFFFFF", "#FFD93D", "#FFE9A8"][i % 3],
    };
  });
  return (
    <>
      {stars.map((st, i) => {
        const tw = 0.3 + 0.55 * Math.abs(Math.sin(frame * st.sp + st.ph));
        return (
          <svg
            key={i}
            width={st.s * 2}
            height={st.s * 2}
            viewBox="0 0 40 40"
            style={{ position: "absolute", left: st.x, top: st.y, opacity: tw }}
          >
            <path d="M20 0 L24.5 15.5 L40 20 L24.5 24.5 L20 40 L15.5 24.5 L0 20 L15.5 15.5 Z" fill={st.c} />
          </svg>
        );
      })}
    </>
  );
};

const Confetti: React.FC<{ seed: number }> = ({ seed }) => {
  const frame = useCurrentFrame();
  const pcs = Array.from({ length: 20 }, (_, i) => {
    const r = (k: number) => {
      const x = Math.sin(seed * 777 + i * 97 + k * 41) * 10000;
      return x - Math.floor(x);
    };
    return {
      x: r(1) * 1080,
      y0: -120 + r(2) * 500,
      fall: 1.1 + r(3) * 1.6,
      w: 14 + r(4) * 16,
      h: 8 + r(5) * 10,
      rot: r(6) * 360,
      rsp: (r(7) - 0.5) * 5,
      c: ["#FFD93D", "#FF5C9E", "#38BDF8", "#2EE6A8", "#FFFFFF"][i % 5],
    };
  });
  return (
    <>
      {pcs.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y0 + frame * p.fall,
            width: p.w,
            height: p.h,
            background: p.c,
            borderRadius: 3,
            transform: `rotate(${p.rot + frame * p.rsp}deg)`,
            opacity: 0.85,
          }}
        />
      ))}
    </>
  );
};

const Bg: React.FC<{ kind: "stripes" | "dots"; color: string; accent: string; seed: number; confetti?: boolean }> = ({
  kind,
  color,
  accent,
  seed,
  confetti,
}) => (
  <AbsoluteFill style={{ background: color, overflow: "hidden" }}>
    {kind === "stripes" ? (
      <AbsoluteFill
        style={{
          backgroundImage: `repeating-linear-gradient(45deg, ${accent} 0px, ${accent} 46px, transparent 46px, transparent 92px)`,
          opacity: 0.38,
        }}
      />
    ) : (
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.11) 7px, transparent 8px)`,
          backgroundSize: "72px 72px",
        }}
      />
    )}
    <Sparkles seed={seed} />
    {confetti && <Confetti seed={seed} />}
  </AbsoluteFill>
);

// ---------- chip ikon ----------
const Chip: React.FC<{
  bg: string;
  at: number;
  children: React.ReactNode;
  size?: number;
  ring?: string;
  border?: string;
}> = ({ bg, at, children, size = 190, ring = "rgba(255,255,255,0.8)", border }) => {
  const frame = useCurrentFrame();
  const s = rise(frame, at);
  return (
    <div style={{ position: "relative", width: size + 60, height: size + 60, ...riseStyle(s, 18) }}>
      <svg width={size + 60} height={size + 60} style={{ position: "absolute" }}>
        <circle cx={(size + 60) / 2} cy={(size + 60) / 2} r={(size + 48) / 2} fill="none" stroke={ring} strokeWidth="3" strokeDasharray="10 14" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 30,
          top: 30,
          width: size,
          height: size,
          background: bg,
          border: border ?? "6px solid #FFFFFF",
          borderRadius: size * 0.26,
          boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
};

const CrescentIcon: React.FC = () => (
  <svg width="112" height="112" viewBox="0 0 100 100">
    <path d="M62 8 A38 38 0 1 0 92 58 A30 30 0 1 1 62 8 Z" fill="#0E9F6E" />
    <path d="M70 18 L73.5 27.5 L83.5 28 L75.5 34 L78 44 L70 38 L62 44 L64.5 34 L56.5 28 L66.5 27.5 Z" fill="#FFD93D" />
  </svg>
);

const CalculatorIcon: React.FC = () => (
  <svg width="112" height="112" viewBox="0 0 100 100">
    <rect x="24" y="8" width="52" height="84" rx="10" fill={NAVY} />
    <rect x="33" y="18" width="34" height="17" rx="3" fill="#A7F3D0" />
    {[46, 60, 74].map((y) =>
      [38, 50, 62].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="4.4" fill="#fff" />)
    )}
  </svg>
);

// ---------- countdown: angka Luckiest Guy di wajah stopwatch + timer bar ----------
const CountdownNumber: React.FC<{ label: string; at: number }> = ({ label, at }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at, { damping: 11, stiffness: 240 });
  const color = label === "1" ? RED_COUNT : YELLOW;
  return (
    <div
      style={{
        transform: `scale(${Math.max(0, s)})`,
        opacity: s <= 0 ? 0 : Math.min(1, s * 2),
        display: "flex",
        justifyContent: "center",
      }}
    >
      <SvgText text={label} size={190} font="hook" color={color} stroke={INK} strokeRatio={13 / 190} />
    </div>
  );
};

const StopwatchChip: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const w = LINES.l4b.words;
  let label: string | null = null;
  if (now >= w[2].s) label = "1";
  else if (now >= w[1].s) label = "2";
  else if (now >= w[0].s) label = "3";
  const numAt = label === "3" ? sec(w[0].s) : label === "2" ? sec(w[1].s) : label === "1" ? sec(w[2].s) : at;
  const s = label ? 1 : rise(frame, at);
  return (
    <div style={label ? undefined : riseStyle(s, 18)}>
      <div
        style={{
          width: 320,
          height: 320,
          background: "#F04452",
          border: "7px solid #FFFFFF",
          borderRadius: 72,
          boxShadow: "0 22px 48px rgba(0,0,0,0.40)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <div style={{ position: "absolute", top: -34, left: "50%", marginLeft: -28, width: 56, height: 34, background: "#B8C2CC", borderRadius: 10, boxShadow: "0 6px 14px rgba(0,0,0,0.25)" }} />
        <div
          style={{
            width: 238,
            height: 238,
            background: "#fff",
            borderRadius: "50%",
            boxShadow: "inset 0 4px 14px rgba(0,0,0,0.14)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {label ? (
            <CountdownNumber label={label} at={numAt} />
          ) : (
            <svg width="120" height="120" viewBox="0 0 100 100">
              <circle cx="50" cy="54" r="34" fill="none" stroke={NAVY} strokeWidth="7" />
              <line x1="50" y1="54" x2="50" y2="32" stroke={NAVY} strokeWidth="7" strokeLinecap="round" />
              <line x1="50" y1="54" x2="66" y2="62" stroke={NAVY} strokeWidth="7" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
};

// Timer bar countdown: menyusut kuning -> oranye -> merah (pola riset).
const TimerBar: React.FC = () => {
  const frame = useCurrentFrame();
  const w = LINES.l4b.words;
  const p = interpolate(frame, [sec(w[0].s), sec(w[2].e)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const color = interpolateColors(p, [0, 0.6, 1], [YELLOW, ORANGE_B, RED_COUNT]);
  return (
    <div style={{ width: 620, height: 28, borderRadius: 14, background: "rgba(255,255,255,0.30)", border: "4px solid rgba(255,255,255,0.85)", overflow: "hidden" }}>
      <div style={{ width: `${Math.max(0, (1 - p) * 100)}%`, height: "100%", background: color, borderRadius: 10 }} />
    </div>
  );
};

// ---------- pil soal (terkunci: putih di biru #2D9CDB) ----------
const QuestionPill: React.FC<{ line1At: number; line2At: number; small?: boolean }> = ({ line1At, line2At, small }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, line1At - 4);
  // Lebar pil DIBATASI 800px (kontainer teks 888px) — teks menyusut otomatis
  // bila terlalu panjang, jadi pil selalu punya margin dari tepi layar.
  const maxInner = small ? 800 - 80 - 14 : 800 - 96 - 14;
  const size1 = fitSize(CONFIG.questionLine1, 92, maxInner);
  const size2 = fitSize(CONFIG.questionText, small ? 84 : 104, maxInner);
  return (
    <div
      style={{
        background: BLUE_Q,
        border: "7px solid #FFFFFF",
        borderRadius: 44,
        boxShadow: "0 22px 48px rgba(0,0,0,0.40)",
        padding: small ? "22px 40px 26px" : "34px 48px 40px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: small ? 2 : 8,
        maxWidth: 800,
        boxSizing: "border-box",
        ...popStyle(s),
      }}
    >
      {!small && <StickerText text={CONFIG.questionLine1} size={size1} at={line1At} color="#FFFFFF" stroke={NAVY} strokeRatio={0.055} />}
      <StickerText text={CONFIG.questionText} size={size2} at={line2At} color="#FFFFFF" stroke={NAVY} strokeRatio={0.055} />
    </div>
  );
};

// ---------- kartu opsi (terkunci: A biru #2196F3, B oranye #FF8A00) ----------
const OptionCard: React.FC<{
  letter: "A" | "B";
  value: string;
  at: number;
  small?: boolean;
}> = ({ letter, value, at, small }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at);
  const bg = letter === "A" ? BLUE_A : ORANGE_B;
  const w = small ? 336 : 372;
  const h = small ? 216 : 262;
  return (
    <div
      style={{
        width: w,
        height: h,
        background: bg,
        border: "7px solid #FFFFFF",
        borderRadius: 44,
        boxShadow: "0 22px 48px rgba(0,0,0,0.38)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: small ? 12 : 16,
        ...popStyle(s),
      }}
    >
      <div
        style={{
          width: small ? 74 : 88,
          height: small ? 74 : 88,
          background: YELLOW,
          borderRadius: "50%",
          border: "5px solid #FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: INK,
          fontFamily: FONT_MAIN,
          fontWeight: 700,
          fontSize: small ? 46 : 56,
          lineHeight: 1,
          boxShadow: "0 6px 0 rgba(0,0,0,0.30)",
        }}
      >
        {letter}
      </div>
      <StickerText text={value} size={small ? 84 : 92} at={at + 2} color="#FFFFFF" stroke={NAVY} strokeRatio={0.06} />
    </div>
  );
};

// Chip kecil penanda opsi di beat vote — warna mengikuti kunci opsi.
const MiniChip: React.FC<{ letter: "A" | "B"; value: string; at: number }> = ({ letter, value, at }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at);
  return (
    <div
      style={{
        position: "absolute",
        right: 212,
        top: 316,
        background: letter === "A" ? BLUE_A : ORANGE_B,
        border: "6px solid #FFFFFF",
        borderRadius: 26,
        boxShadow: "0 16px 36px rgba(0,0,0,0.35)",
        padding: "12px 28px 14px",
        display: "flex",
        alignItems: "baseline",
        gap: 12,
        ...popStyle(s),
      }}
    >
      <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <SvgText text={`${letter}.`} size={54} color={YELLOW} strokeRatio={0} />
        <SvgText text={value} size={54} color="#FFFFFF" strokeRatio={0} />
      </span>
    </div>
  );
};

// Pil CTA vote: Like = pink #FF5A76, Subscribe = merah brand.
const CtaPill: React.FC<{ text: string; bg: string; at: number; size?: number }> = ({ text, bg, at, size = 88 }) => {
  const frame = useCurrentFrame();
  const s = pop(frame, at);
  return (
    <div
      style={{
        background: bg,
        border: "7px solid #FFFFFF",
        borderRadius: 999,
        boxShadow: "0 20px 44px rgba(0,0,0,0.40)",
        padding: "20px 52px 24px",
        ...popStyle(s),
      }}
    >
      <SvgText text={text} size={size} color="#FFFFFF" strokeRatio={0} />
    </div>
  );
};

// ---------- maskot ----------
const Mascot: React.FC<{ pose: string; beatStart: number }> = ({ pose, beatStart }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - beatStart, fps: FPS, config: { damping: 14, stiffness: 110, mass: 0.9 } });
  const bob = Math.sin((frame - beatStart) / 9.5) * 5;
  return (
    <div
      style={{
        position: "absolute",
        left: -6,
        bottom: -8,
        height: 700,
        transform: `translateY(${(1 - s) * 70 + bob}px) scale(${0.9 + s * 0.1})`,
        transformOrigin: "bottom left",
        opacity: s <= 0 ? 0 : 1,
        filter: "drop-shadow(0 10px 14px rgba(10,4,40,0.35))",
      }}
    >
      <Img src={staticFile(`quizhack/${CONFIG.theme === "islami" ? "posei" : "pose"}-${pose}.png`)} style={{ height: "100%" }} />
    </div>
  );
};

// ---------- caption kata-per-kata (Nunito ExtraBold; TIMING tidak berubah) ----------
// Kanan mentok x=888 (hindari rail Shorts). Vertikal tetap di bawah blok teks
// utama (bottom:430) — menaruh caption di y<=1240 terbukti menabrak pil CTA
// & kartu opsi tutup (QC still 2026-12-07), jadi caption = deviasi safe-zone
// yang disengaja; teks utama/soal/opsi/CTA tetap di zona aman.
const ACTIVE_LINES: Record<string, string[]> = {
  hook: ["l1"],
  soal: ["l2"],
  pilihan: ["l3"],
  countdown: ["l4a", "l4b"],
  votea: ["l5"],
  voteb: ["l6"],
  tutup: ["l7"],
  rayakan: ["l8"],
};

const Captions: React.FC<{ beat: string }> = ({ beat }) => {
  const frame = useCurrentFrame();
  const now = frame / FPS;
  const keys = ACTIVE_LINES[beat] || [];
  const line = keys.map((k) => LINES[k]).find((l) => now >= l.start - 0.05 && now <= l.end + 0.55);
  if (!line) return null;
  return (
    <div style={{ position: "absolute", right: 192, bottom: 430, width: 430, display: "flex", justifyContent: "flex-end" }}>
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          columnGap: 11,
          rowGap: 6,
          alignItems: "center",
          background: "rgba(12,8,36,0.55)",
          border: "1px solid rgba(255,255,255,0.16)",
          borderRadius: 18,
          padding: "14px 20px 16px",
        }}
      >
        {line.words.map((w, i) => {
          if (now < w.s) return null;
          const active = now >= w.s && now < w.e;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT_CAP,
                fontWeight: 800,
                fontSize: 42,
                lineHeight: 1.16,
                color: active ? YELLOW : "#FFFFFF",
                textShadow: "0 2px 8px rgba(0,0,0,0.8)",
                transform: `scale(${active ? 1.05 : 1})`,
                display: "inline-block",
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- adegan per beat ----------
// Kontainer teks digeser kiri (right:192) agar teks utama berada di dalam
// safe zone Shorts x 60-888; y teks utama dijaga 300-1240.
const Center: React.FC<{ top: number; children: React.ReactNode; gap?: number }> = ({ top, children, gap = 26 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: 0,
      right: 192,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap,
    }}
  >
    {children}
  </div>
);

const BeatHook: React.FC = () => {
  const w = LINES.l1.words;
  return (
    <>
      <Bg kind="stripes" color="#6C3CE9" accent="#7D55F0" seed={1} confetti />
      <Center top={316}>
        <Chip bg="#FFFFFF" at={2} ring="rgba(255,255,255,0.85)" border="6px solid #FFFFFF">
          {CONFIG.theme === "islami" ? <CrescentIcon /> : <CalculatorIcon />}
        </Chip>
      </Center>
      <Center top={620} gap={16}>
        <StickerText text={CONFIG.hookTop} size={132} at={sec(w[0].s)} color="#FFFFFF" />
        <StickerText text={CONFIG.hookMid} size={120} at={sec(w[1].s)} color={YELLOW} />
        <StickerText text={CONFIG.hookKeyword} size={104} at={sec(w[3].s)} font="hook" gloss stroke={INK} />
      </Center>
      <Mascot pose="hook" beatStart={BEATS.hook[0]} />
      <Captions beat="hook" />
    </>
  );
};

const BeatSoal: React.FC = () => {
  const w = LINES.l2.words;
  return (
    <>
      <Bg kind="dots" color="#2D1B69" accent="" seed={2} />
      <Center top={316}>
        <Chip bg="rgba(255,255,255,0.16)" at={BEATS.soal[0] + 2} size={150}>
          {CONFIG.theme === "islami" ? (
            <CrescentIcon />
          ) : (
            <span style={{ fontFamily: FONT_MAIN, fontWeight: 700, fontSize: 110, color: "#fff", lineHeight: 1 }}>×</span>
          )}
        </Chip>
      </Center>
      <Center top={600}>
        <QuestionPill line1At={sec(w[CONFIG.qWord1].s)} line2At={sec(w[CONFIG.qWord2].s)} />
      </Center>
      <Mascot pose="soal" beatStart={BEATS.soal[0]} />
      <Captions beat="soal" />
    </>
  );
};

const BeatPilihan: React.FC = () => {
  const w = LINES.l3.words;
  return (
    <>
      <Bg kind="dots" color="#E91E63" accent="" seed={3} />
      <Center top={330} gap={54}>
        <StickerText text="Pilih Satu!" size={100} at={BEATS.pilihan[0] + 2} color="#FFFFFF" />
        <div style={{ display: "flex", gap: 40 }}>
          <OptionCard letter="A" value={CONFIG.optionA} at={sec(w[1].s)} />
          <OptionCard letter="B" value={CONFIG.optionB} at={sec(w[Math.max(2, w.findIndex((x) => x.t.toLowerCase().startsWith("atau")) + 1)].s)} />
        </div>
      </Center>
      <Mascot pose="mikir" beatStart={BEATS.pilihan[0]} />
      <Captions beat="pilihan" />
    </>
  );
};

const BeatCountdown: React.FC = () => {
  const w = LINES.l4a.words;
  return (
    <>
      <Bg kind="dots" color="#2D1B69" accent="" seed={4} />
      <Center top={330}>
        <StopwatchChip at={BEATS.countdown[0] + 2} />
      </Center>
      <Center top={712} gap={20}>
        <StickerText text="Jangan" size={118} at={sec(w[0].s)} color="#FFFFFF" />
        <StickerText text="Buru-buru!" size={108} at={sec(w[1].s)} color={YELLOW} />
        <div style={{ marginTop: 10 }}>
          <TimerBar />
        </div>
      </Center>
      <Mascot pose="kaget" beatStart={BEATS.countdown[0]} />
      <Captions beat="countdown" />
    </>
  );
};

const BeatVoteA: React.FC = () => {
  const frame = useCurrentFrame();
  const w = LINES.l5.words;
  const s = pop(frame, BEATS.votea[0] + 2);
  return (
    <>
      <Bg kind="stripes" color="#FFC531" accent="#FFD34D" seed={5} />
      <MiniChip letter="A" value={CONFIG.optionA} at={BEATS.votea[0] + 4} />
      <div
        style={{
          position: "absolute",
          top: 400,
          left: 0,
          right: 192,
          display: "flex",
          justifyContent: "center",
          ...popStyle(s),
        }}
      >
        <Img src={staticFile("quizhack/ikon-jempol.png")} style={{ width: 430, filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.35))" }} />
      </div>
      <Center top={880} gap={24}>
        <StickerText text="Pilih A?" size={112} at={sec(w[2].s)} color="#FFFFFF" />
        <CtaPill text="Tekan Like!" bg={PINK_CTA} at={sec(w[3].s)} />
      </Center>
      <Mascot pose="votea" beatStart={BEATS.votea[0]} />
      <Captions beat="votea" />
    </>
  );
};

const BeatVoteB: React.FC = () => {
  const frame = useCurrentFrame();
  const w = LINES.l6.words;
  const s = pop(frame, BEATS.voteb[0] + 2);
  const cursorS = rise(frame, sec(w[4].s) + 8, { damping: 15, stiffness: 180 });
  return (
    <>
      <Bg kind="dots" color="#2D1B69" accent="" seed={6} />
      <MiniChip letter="B" value={CONFIG.optionB} at={BEATS.voteb[0] + 4} />
      <div
        style={{
          position: "absolute",
          top: 396,
          left: 0,
          right: 192,
          display: "flex",
          justifyContent: "center",
          ...popStyle(s),
        }}
      >
        <Img src={staticFile("quizhack/ikon-lonceng.png")} style={{ width: 450, filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.40))" }} />
      </div>
      <Center top={884} gap={26}>
        <StickerText text="Pilih B?" size={112} at={sec(w[2].s)} color="#FFFFFF" />
        <div style={{ position: "relative" }}>
          <CtaPill text="Subscribe!" bg={RED_BRAND} at={sec(w[4].s)} />
          <svg width="72" height="72" viewBox="0 0 100 100" style={{ position: "absolute", right: -30, bottom: -34, transform: `scale(${cursorS})`, opacity: cursorS <= 0 ? 0 : 1 }}>
            <path d="M22 8 L82 52 L54 58 L66 88 L52 94 L40 64 L22 82 Z" fill="#fff" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          </svg>
        </div>
      </Center>
      <Mascot pose="voteb" beatStart={BEATS.voteb[0]} />
      <Captions beat="voteb" />
    </>
  );
};

const BeatTutup: React.FC = () => {
  const w = LINES.l7.words;
  return (
    <>
      <Bg kind="dots" color="#E91E63" accent="" seed={7} confetti />
      <Center top={316}>
        <Chip bg="#FFFFFF" at={BEATS.tutup[0] + 2} size={140} ring="rgba(255,255,255,0.85)">
          <span style={{ fontFamily: FONT_MAIN, fontWeight: 700, fontSize: 104, color: "#E91E63", lineHeight: 1 }}>?</span>
        </Chip>
      </Center>
      <Center top={540} gap={6}>
        <StickerText text="Mana" size={128} at={sec(w[0].s)} color="#FFFFFF" />
        <StickerText text="Pilihanmu?" size={102} at={sec(w[1].s)} color={YELLOW} />
      </Center>
      <Center top={838}>
        <QuestionPill small line1At={sec(w[2].s)} line2At={sec(w[2].s)} />
      </Center>
      <div style={{ position: "absolute", top: 1010, left: 0, right: 192, display: "flex", justifyContent: "center", gap: 40 }}>
        <OptionCard letter="A" value={CONFIG.optionA} at={sec(w[3].s)} small />
        <OptionCard letter="B" value={CONFIG.optionB} at={sec(w[Math.max(4, w.findIndex((x) => x.t.toLowerCase().startsWith("atau")) + 1)].s)} small />
      </div>
      <Mascot pose="tutup" beatStart={BEATS.tutup[0]} />
      <Captions beat="tutup" />
    </>
  );
};


// ---------- perayaan: kembang api + confetti (beat rayakan, khusus islami) ----------
const FireworkBurst: React.FC<{ x: number; y: number; delay: number; color: string; maxR?: number }> = ({ x, y, delay, color, maxR = 150 }) => {
  const frame = useCurrentFrame();
  const t = (frame - delay) / 30;
  if (t < 0 || t > 1.15) return null;
  const r = interpolate(t, [0, 0.55], [8, maxR], { extrapolateRight: "clamp" });
  const op = interpolate(t, [0.55, 1.15], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rays = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
  return (
    <svg width={maxR * 2 + 40} height={maxR * 2 + 40} style={{ position: "absolute", left: x - maxR - 20, top: y - maxR - 20, opacity: op }}>
      {rays.map((a, i) => (
        <line key={i} x1={maxR + 20} y1={maxR + 20} x2={maxR + 20 + Math.cos(a) * r} y2={maxR + 20 + Math.sin(a) * r} stroke={color} strokeWidth={7} strokeLinecap="round" />
      ))}
      {rays.map((a, i) => (
        <circle key={`c${i}`} cx={maxR + 20 + Math.cos(a + 0.26) * r * 0.72} cy={maxR + 20 + Math.sin(a + 0.26) * r * 0.72} r={7} fill="#FFFFFF" />
      ))}
      <circle cx={maxR + 20} cy={maxR + 20} r={10} fill={color} />
    </svg>
  );
};

const BeatRayakan: React.FC = () => {
  const start = BEATS.rayakan ? BEATS.rayakan[0] : 702;
  const w = LINES.l8 ? LINES.l8.words : [];
  const at = (i: number) => sec(w[i] ? w[i].s : 23.55 + i * 0.4);
  return (
    <>
      <Bg kind="dots" color="#0B7A55" accent="" seed={9} confetti />
      <FireworkBurst x={210} y={430} delay={start + 2} color="#FFD93D" />
      <FireworkBurst x={660} y={330} delay={start + 16} color="#FF5C9E" maxR={180} />
      <FireworkBurst x={430} y={560} delay={start + 34} color="#38BDF8" maxR={130} />
      <FireworkBurst x={180} y={760} delay={start + 52} color="#FF8A00" maxR={120} />
      <FireworkBurst x={690} y={700} delay={start + 64} color="#FFD93D" maxR={140} />
      <Center top={330} gap={18}>
        <StickerText text="HEBAT!" size={150} at={at(1)} font="hook" gloss stroke={INK} />
        <StickerText text="Tulis Jawabanmu" size={96} at={at(2)} color="#FFFFFF" />
        <StickerText text="Di Komentar!" size={92} at={at(5)} color={YELLOW} />
      </Center>
      <Mascot pose="tutup" beatStart={start} />
      <Captions beat="rayakan" />
    </>
  );
};

// ---------- audio ----------
const AudioTrack: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const tickFrames = LINES.l4b.words.map((w) => sec(w.s));
  const l3w = LINES.l3.words;
  const l3B = Math.min(l3w.length - 1, Math.max(2, l3w.findIndex((x) => x.t.toLowerCase().startsWith("atau")) + 1));
  const l7w = LINES.l7.words;
  const l7B = Math.min(l7w.length - 1, Math.max(4, l7w.findIndex((x) => x.t.toLowerCase().startsWith("atau")) + 1));
  const popFrames = [
    BEATS.soal[0], BEATS.pilihan[0], BEATS.countdown[0], BEATS.votea[0], BEATS.voteb[0], BEATS.tutup[0],
    sec(l3w[1].s), sec(l3w[l3B].s), sec(l7w[3].s), sec(l7w[l7B].s),
  ];
  return (
    <>
      <Audio
        src={staticFile(BEATS.rayakan ? "quizhack/music-raya.wav" : "quizhack/music-heboh.wav")}
        volume={(f) =>
          interpolate(f, [0, 12, durationInFrames - 36, durationInFrames - 4], [0, 0.30, 0.30, 0.10], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      {Object.values(LINES).map((l) => (
        <Sequence key={l.key} from={sec(l.start)} durationInFrames={sec(l.end - l.start) + 12}>
          <Audio src={staticFile(`quizhack/vo-${l.key}.wav`)} volume={1} />
        </Sequence>
      ))}
      {popFrames.map((f, i) => (
        <Sequence key={`p${i}`} from={f} durationInFrames={10}>
          <Audio src={staticFile("quizhack/sfx-pop2.wav")} volume={0.5} />
        </Sequence>
      ))}
      {[BEATS.pilihan[0], BEATS.votea[0], BEATS.voteb[0]].map((f, i) => (
        <Sequence key={`w${i}`} from={f} durationInFrames={12}>
          <Audio src={staticFile("quizhack/sfx-whoosh2.wav")} volume={0.4} />
        </Sequence>
      ))}
      {tickFrames.map((f, i) => (
        <Sequence key={`t${i}`} from={f} durationInFrames={8}>
          <Audio src={staticFile("quizhack/sfx-tick2.wav")} volume={0.85} />
        </Sequence>
      ))}
      {/* drumroll naik tensi: mulai di angka "2", berhenti tepat di angka "1" */}
      <Sequence from={tickFrames[1]} durationInFrames={Math.max(6, tickFrames[2] - tickFrames[1])}>
        <Audio src={staticFile("quizhack/sfx-drumroll.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={tickFrames[2]} durationInFrames={22}>
        <Audio src={staticFile("quizhack/sfx-ding2.wav")} volume={0.6} />
      </Sequence>
      {/* SFX vote: klik jempol (A) & lonceng hidup (B) */}
      <Sequence from={BEATS.votea[0] + 6} durationInFrames={10}>
        <Audio src={staticFile("quizhack/sfx-click.wav")} volume={0.6} />
      </Sequence>
      <Sequence from={BEATS.voteb[0] + 6} durationInFrames={18}>
        <Audio src={staticFile("quizhack/sfx-bell.wav")} volume={0.55} />
      </Sequence>
      {/* sting tanda tanya: penutup menggantung */}
      <Sequence from={BEATS.tutup[0] + 4} durationInFrames={36}>
        <Audio src={staticFile("quizhack/sfx-sting.wav")} volume={0.5} />
      </Sequence>
      {/* perayaan: kembang api + sorak (hanya episode dengan beat rayakan) */}
      {BEATS.rayakan && (
        <Sequence from={BEATS.rayakan[0]} durationInFrames={90}>
          <Audio src={staticFile("quizhack/sfx-raya.wav")} volume={0.65} />
        </Sequence>
      )}
    </>
  );
};

// ---------- komposisi ----------
// Render beat TANPA Sequence agar useCurrentFrame() tetap ABSOLUT di semua komponen anak.
const Beat: React.FC<{ range: [number, number]; children: React.ReactNode }> = ({ range, children }) => {
  const frame = useCurrentFrame();
  if (frame < range[0] || frame >= range[1]) return null;
  return <AbsoluteFill>{children}</AbsoluteFill>;
};

export const QuizHackVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <style>{FONT_CSS}</style>
      <Beat range={BEATS.hook}><BeatHook /></Beat>
      <Beat range={BEATS.soal}><BeatSoal /></Beat>
      <Beat range={BEATS.pilihan}><BeatPilihan /></Beat>
      <Beat range={BEATS.countdown}><BeatCountdown /></Beat>
      <Beat range={BEATS.votea}><BeatVoteA /></Beat>
      <Beat range={BEATS.voteb}><BeatVoteB /></Beat>
      <Beat range={BEATS.tutup}><BeatTutup /></Beat>
      {BEATS.rayakan && <Beat range={BEATS.rayakan}><BeatRayakan /></Beat>}
      <AudioTrack />
    </AbsoluteFill>
  );
};

export const QuizHackComposition: React.FC = () => (
  <Composition
    id="QuizHack"
    component={QuizHackVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
