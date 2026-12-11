import { useEffect, useRef, useState } from "react";

const RAMP = " .:;|!lI/+x#%&@";
const COLS = 54, ROWS = 84, FLIES = 46;

// A night bus on a winding ASCII forest road. Hold = high beams (fireflies scatter), click = honk.
export default function NightDrive({ onBeam, onHonk, width = 360 }) {
  const cv = useRef(null);
  const live = useRef({ beam: 0, honk: -9, n: 0, at: 0 });
  const [high, setHigh] = useState(false);
  const [honks, setHonks] = useState(0);

  const setBeam = (on) => { live.current.beam = on ? 1 : 0; setHigh(on); onBeam?.(on); };
  const honk = () => { const n = ++live.current.n; live.current.honk = performance.now() / 1000; setHonks(n); onHonk?.(n); };
  const down = () => { live.current.at = performance.now(); setBeam(true); };
  const up = () => live.current.beam && setBeam(false);
  const click = () => performance.now() - live.current.at < 300 && honk();   // a long press is the beam, not a honk
  const key = (e) => {
    if (e.key === " " && !e.repeat) { e.preventDefault(); setBeam(true); }
    else if (e.key === "Enter") { e.preventDefault(); honk(); }
  };
  const keyUp = (e) => { if (e.key === " ") setBeam(false); };

  useEffect(() => {
    const g = cv.current.getContext("2d"), L = live.current, cw = cv.current.width / COLS, ch = cv.current.height / ROWS;
    const flies = Array.from({ length: FLIES }, (_, i) => ({ x: Math.random() * COLS, y: Math.random() * ROWS, ph: i }));
    g.font = `bold ${ch * 1.15}px Menlo, monospace`; g.textAlign = "center"; g.textBaseline = "middle";
    let raf, beam = 0, scroll = 0;
    const road = (y) => COLS / 2 + 9 * Math.sin((y + scroll) * 0.07) + 4 * Math.sin((y + scroll) * 0.17 + 1);
    const tick = (ms) => {
      const t = ms / 1000, since = t - L.honk;
      beam += (L.beam - beam) * 0.12; scroll -= 0.35;
      g.fillStyle = "#020504"; g.fillRect(0, 0, cv.current.width, cv.current.height);
      const len = 20 + 22 * beam, busY = ROWS - 14;
      for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
        const dr = Math.abs(x - road(y)), f = busY - y, l = x - road(busY);
        const lit = f > 2 && f < len ? (1 - f / len) * Math.max(0, 1 - Math.abs(l) / (2 + f * (0.4 + 0.1 * beam))) : 0;
        let v = dr < 4 ? 0.12 + 0.8 * lit : 0.1 + 0.4 * lit * Math.max(0, 1 - dr / 14) + 0.06 * Math.sin(x * 12.9 + y * 78.2 + 3);
        let c = dr < 4 ? [226, 184, 112] : [52, 132, 86];
        if (Math.abs(f) < 3 && Math.abs(x - road(busY)) < 1.6) { v = 0.95; c = [196, 214, 236]; }
        const k = Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * (RAMP.length - 1))));
        if (!k) continue;
        g.fillStyle = `rgb(${c[0] * (0.4 + v) | 0},${c[1] * (0.4 + v) | 0},${c[2] * (0.4 + v) | 0})`;
        g.fillText(RAMP[k], (x + 0.5) * cw, (y + 0.5) * ch);
      }
      for (const f of flies) {                                   // fireflies drift, flee the beam and the horn
        const dx = f.x - road(busY), dy = f.y - (busY - len / 2), d = Math.hypot(dx, dy) || 1;
        const push = (beam * 16 + (since < 0.8 ? 10 * (1 - since / 0.8) : 0)) * Math.exp(-((d / 22) ** 2));
        const x = f.x + 1.5 * Math.sin(t + f.ph) + (dx / d) * push, y = (f.y + 0.9 * Math.cos(t * 0.8 + f.ph) + (dy / d) * push + ROWS) % ROWS;
        g.fillStyle = `rgba(196,236,72,${0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2 + f.ph * 3), 2)})`;
        g.fillText("@", x * cw, y * ch);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div role="group" aria-label="Night drive" tabIndex={0} data-beam={high ? "high" : "low"} data-honks={honks}
      onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onClick={click}
      onKeyDown={key} onKeyUp={keyUp} style={{ ...s.box, width, height: width * 1.55 }}>
      <canvas ref={cv} width={COLS * 8} height={ROWS * 12} style={s.cv} />
      <span role="status" style={s.status}>BEAM {high ? "HIGH" : "LOW"} · HONK {honks}</span>
    </div>
  );
}

const s = {
  box: { position: "relative", background: "#020504", borderRadius: 12, outline: "none", touchAction: "none", overflow: "hidden", cursor: "pointer" },
  cv: { width: "100%", height: "100%", display: "block" },
  status: { position: "absolute", left: 12, bottom: 8, font: "700 11px Menlo, monospace", letterSpacing: 2, color: "#c4ec48" },
};
