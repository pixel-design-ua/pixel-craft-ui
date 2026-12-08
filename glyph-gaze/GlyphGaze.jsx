import { useEffect, useRef, useState } from "react";

const RAMP = " .`:,;-+=*xo#%&@";
const COLS = 64, ROWS = 32, STEP = 0.25, HOLD_MS = 900;

// A goat eye in ASCII glyphs: follows the pointer, click = blink, hold = it swallows the pointer.
export default function GlyphEye({ onBlink, onSwallow, holdMs = HOLD_MS, width = 480 }) {
  const cv = useRef(null), box = useRef(null);
  const live = useRef({ gx: 0, gy: 0, open: 1, dil: 1, blinks: 0 });
  const timer = useRef(0);
  const [status, setStatus] = useState("WATCHING");
  const [blinks, setBlinks] = useState(0);

  const look = (x, y) => { live.current.gx = Math.max(-1, Math.min(1, x)); live.current.gy = Math.max(-1, Math.min(1, y)); };
  const blink = () => {
    const n = ++live.current.blinks; live.current.open = -0.15;    // lids snap shut, the loop reopens them
    setBlinks(n); setStatus("BLINK " + n); onBlink?.(n);
  };
  const aim = (e) => {
    const r = box.current.getBoundingClientRect();
    look(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2);
  };
  const down = (e) => {
    aim(e); blink();
    timer.current = setTimeout(() => { live.current.dil = 4; setStatus("SWALLOWED"); onSwallow?.(); }, holdMs);
  };
  const up = () => { clearTimeout(timer.current); live.current.dil = 1; };
  const key = (e) => {
    const d = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
    if (d) { e.preventDefault(); const l = live.current; look(l.gx + d[0], l.gy + d[1]); }
    else if (e.key === " " || e.key === "Enter") { e.preventDefault(); blink(); }
  };

  useEffect(() => {
    const g = cv.current.getContext("2d"), L = live.current;
    const cw = cv.current.width / COLS, ch = cv.current.height / ROWS;
    g.font = `bold ${ch * 1.15}px Menlo, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
    let raf, ix = 0, iy = 0, dil = 1;
    const tick = () => {
      L.open = Math.min(1, L.open + 0.09);                      // spring back after a blink
      ix += (L.gx - ix) * 0.14; iy += (L.gy - iy) * 0.14; dil += (L.dil - dil) * 0.12;
      const o = Math.abs(L.open) * 0.98, close = Math.hypot(L.gx - ix, L.gy - iy);
      g.fillStyle = "#040203"; g.fillRect(0, 0, cv.current.width, cv.current.height);
      for (let cy = 0; cy < ROWS; cy++) for (let cx = 0; cx < COLS; cx++) {
        const u = (cx + 0.5) / COLS * 2 - 1, v = (cy + 0.5) / ROWS * 2 - 1;
        const sh = Math.pow(Math.max(0, 1 - u * u), 0.85), up = -0.85 * o * sh, lo = 0.55 * o * sh;
        if (v < up || v > lo) continue;
        const dx = (u - ix * 0.42) * 2, dy = v - iy * 0.25, r = Math.hypot(dx, dy * 1.6);
        const edge = Math.min(v - up, lo - v), pupil = (dx / 0.5) ** 4 + (dy / (0.1 * dil * (0.5 + close))) ** 2;
        let l, red = 0;
        if (edge < 0.04) l = 1;
        else if (r < 0.6) { red = 1; l = pupil < 1 ? 0 : 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(Math.atan2(dy, dx) * 14)); }
        else l = Math.min(1, 0.3 + edge * 3) * (1 - u * u * 0.5);
        const k = Math.floor(l * (RAMP.length - 1)); if (!k) continue;
        const b = 0.4 + 0.6 * l;
        g.fillStyle = `rgb(${(red ? 236 : 238) * b | 0},${(red ? 30 : 228) * b | 0},${(red ? 52 : 204) * b | 0})`;
        g.fillText(RAMP[k], (cx + 0.5) * cw, (cy + 0.5) * ch);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer.current); };
  }, []);

  return (
    <div ref={box} role="group" aria-label="Glyph eye" tabIndex={0} data-blinks={blinks}
      onPointerMove={aim} onPointerLeave={() => look(0, 0)} onPointerDown={down} onPointerUp={up} onPointerCancel={up}
      onKeyDown={key} style={{ ...s.box, width, height: width / 2 }}>
      <canvas ref={cv} width={COLS * 8} height={ROWS * 12} style={s.cv} />
      <span role="status" style={s.status}>{status}</span>
    </div>
  );
}

const s = {
  box: { position: "relative", background: "#040203", borderRadius: 12, outline: "none", touchAction: "none", cursor: "none", overflow: "hidden" },
  cv: { width: "100%", height: "100%", display: "block" },
  status: { position: "absolute", left: 12, bottom: 8, font: "700 11px Menlo, monospace", letterSpacing: 2, color: "#ee1c34" },
};
