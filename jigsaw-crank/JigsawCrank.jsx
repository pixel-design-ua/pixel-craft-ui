import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Jigsaw crank: a pin on a gear drives a slotted yoke, so spin becomes a stroke.
// Slow-mo divisor and orbit level are controlled; onChange({ rate, orbit }) reports both.
const SPEEDS = [1, 4, 16, 64]; // 1 = real speed, 64 = 64x slower
const RPM = 15000, GEAR = 5, ACCENT = "#06b6d4";

export default function JigsawCrank({ onChange, initialDivisor = 16, initialOrbit = 0 }) {
  const [div, setDiv] = useState(initialDivisor);
  const [orbit, setOrbit] = useState(initialOrbit);
  const [angle, setAngle] = useState(0);
  const divRef = useRef(div);
  divRef.current = div;

  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      // real speed would alias on screen, so cap the drawn spin at 6 turns a second
      const dps = Math.min(2160, (RPM / GEAR) * 6 / divRef.current);
      setAngle((a) => (a + dps * dt) % 360);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const set = (d, o) => { setDiv(d); setOrbit(o); onChange?.({ rate: 1 / d, orbit: o }); };
  const th = (-angle * Math.PI) / 180;
  const yoke = 60 + 12 * Math.sin(th);
  const lean = orbit * 3.4 * -Math.cos(th);
  const onKey = (e) => {
    const i = SPEEDS.indexOf(div);
    if (e.key === "ArrowRight" && i > 0) set(SPEEDS[i - 1], orbit);
    if (e.key === "ArrowLeft" && i < SPEEDS.length - 1) set(SPEEDS[i + 1], orbit);
  };

  return (
    <div style={s.card} role="group" aria-label="Jigsaw crank" onKeyDown={onKey}>
      <svg viewBox="0 0 160 190" style={s.svg} aria-hidden="true">
        <circle cx="80" cy="60" r="20" fill="#1f2c52" stroke="#c4cbd8" strokeWidth="3" strokeDasharray="2 2" transform={`rotate(${-angle} 80 60)`} />
        <rect x="62" y={yoke - 7} width="36" height="14" rx="2" fill="none" stroke="#ef4444" strokeWidth="2" />
        <rect x="78" y={yoke + 7} width="4" height="40" fill="#8b96aa" />
        <polygon points={`78.5,${yoke + 47} 81.5,${yoke + 47} ${81.5 + lean},${yoke + 118} ${78.5 + lean},${yoke + 118}`} fill="#eef1f7" />
        <circle cx={80 + 12 * Math.cos(th)} cy={yoke} r="3.2" fill="#fbbf24" />
        <rect x="10" y="150" width="140" height="30" rx="3" fill="#b9793a" />
      </svg>
      <div style={s.row} role="radiogroup" aria-label="Slow motion">
        {SPEEDS.map((d) => (
          <motion.button key={d} role="radio" aria-checked={d === div} whileTap={{ scale: 0.94 }}
            style={{ ...s.btn, ...(d === div ? s.on : null) }} onClick={() => set(d, orbit)}>
            {d === 1 ? "REAL" : `1/${d}`}
          </motion.button>
        ))}
      </div>
      <div style={s.row} role="radiogroup" aria-label="Orbit">
        {[0, 1, 2, 3].map((o) => (
          <motion.button key={o} role="radio" aria-checked={o === orbit} whileTap={{ scale: 0.94 }}
            style={{ ...s.btn, ...(o === orbit ? s.on : null) }} onClick={() => set(div, o)}>
            ORBIT {o}
          </motion.button>
        ))}
      </div>
      <output style={s.out} aria-live="polite">{Math.round(RPM / GEAR / div)} strokes/min</output>
    </div>
  );
}

const s = {
  card: { width: 320, padding: 16, borderRadius: 20, background: "#0c1226", color: "#f3e9cf", font: "600 12px ui-monospace, Menlo, monospace", boxShadow: `0 0 0 1px #1f2c52, 0 20px 40px -12px ${ACCENT}55` },
  svg: { width: "100%", display: "block", marginBottom: 8 },
  row: { display: "flex", gap: 6, marginBottom: 8 },
  btn: { flex: 1, padding: "8px 0", borderRadius: 8, border: "1px solid #3a4150", background: "#141d3a", color: "#f3e9cf", font: "inherit", cursor: "pointer" },
  on: { background: "#f97316", color: "#070a18", border: "1px solid #f97316" },
  out: { display: "block", textAlign: "center", color: "#fbbf24", fontVariantNumeric: "tabular-nums", letterSpacing: 1 },
};
