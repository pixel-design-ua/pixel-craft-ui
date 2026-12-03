import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";

// A boxed-segment scorpion follows your pointer through a block of text. Words it touches fly off as chips,
// a click (or Space) makes the tail sting the nearest word, and the UV switch makes the page glow.
// onChange({ eaten, stings, uv }) reports every change; onSting(word) fires on each sting.
const DEFAULT = "Scorpions are predatory arachnids with eight legs, a pair of grasping claws and a narrow tail that curves over the back and ends in a stinger. Most hunt at night and wait at the mouth of a burrow. Under ultraviolet light the outer layer of the body glows a bright blue green, and nobody is quite sure why.";
const SEG = 8, GAP = 15, CHIP = ["#7dd3fc", "#a78bfa", "#60a5fa", "#fdba74", "#f9a8d4"];

export default function ScorpionCrawl({ text = DEFAULT, onChange, onSting }) {
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);
  const [eaten, setEaten] = useState({});      // word index -> unit vector it flies along
  const [stings, setStings] = useState([]);    // word indices, in sting order
  const [uv, setUv] = useState(false);
  const box = useRef(null), spans = useRef([]), body = useRef([]), tail = useRef(null);
  const pos = useRef([]), aim = useRef({ x: 60, y: 60 }), chain = useRef(Array.from({ length: SEG }, () => ({ x: 60, y: 60 }))), live = useRef({ eaten, stings });
  live.current = { eaten, stings };
  const ink = uv ? "#a79cff" : "#d6dae6", glow = uv ? "#5eead4" : "#fbbf24";

  const measure = useCallback(() => {
    const o = box.current.getBoundingClientRect();
    pos.current = spans.current.map((el) => { const r = el.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; });
  }, []);
  useEffect(() => { measure(); addEventListener("resize", measure); return () => removeEventListener("resize", measure); }, [measure, words]);

  useEffect(() => {
    let raf, last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const c = chain.current, head = c[0], k = 1 - Math.exp(-7 * dt);
      head.x += (aim.current.x - head.x) * k; head.y += (aim.current.y - head.y) * k;
      for (let i = 1; i < SEG; i++) { // follow-the-leader keeps every plate GAP px from the previous one
        const a = c[i - 1], b = c[i], d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
        b.x = a.x + ((b.x - a.x) / d) * GAP; b.y = a.y + ((b.y - a.y) / d) * GAP;
      }
      c.forEach((p, i) => body.current[i]?.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${(Math.atan2(c[Math.max(0, i - 1)].y - p.y, c[Math.max(0, i - 1)].x - p.x) * 180) / Math.PI})`));
      const t = c[SEG - 1], u = c[SEG - 2]; tail.current?.setAttribute("d", `M${t.x} ${t.y} q${(t.x - u.x) * 1.6 + 10} ${(t.y - u.y) * 1.6 - 22} ${(t.x - u.x) * 2.2} ${(t.y - u.y) * 2.2 - 30}`);
      const hit = {};
      pos.current.forEach((p, i) => {
        if (live.current.eaten[i] || live.current.stings.includes(i)) return;
        const near = c.slice(0, 4).find((q) => Math.hypot(p.x - q.x, p.y - q.y) < 20);
        if (near) { const d = Math.hypot(p.x - near.x, p.y - near.y) || 1; hit[i] = [(p.x - near.x) / d, (p.y - near.y) / d]; }
      });
      if (Object.keys(hit).length) setEaten((e) => ({ ...e, ...hit }));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => { onChange?.({ eaten: Object.keys(eaten).length, stings: stings.length, uv }); }, [eaten, stings, uv]); // eslint-disable-line

  const local = (e) => { const o = box.current.getBoundingClientRect(); return { x: e.clientX - o.left, y: e.clientY - o.top }; };
  const sting = (at) => { // nearest word that is still plain text; nothing within 60px means no sting
    let best = -1, bd = 60;
    pos.current.forEach((p, i) => { const d = Math.hypot(p.x - at.x, p.y - at.y); if (d < bd && !eaten[i] && !stings.includes(i)) { bd = d; best = i; } });
    if (best >= 0) { setStings((s) => [...s, best]); onSting?.(words[best]); }
  };
  const onKey = (e) => {
    const step = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[e.key];
    if (step) { e.preventDefault(); aim.current = { x: aim.current.x + step[0], y: aim.current.y + step[1] }; }
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); sting(chain.current[0]); }
    if (e.key === "u") setUv((v) => !v);
  };

  return (
    <div ref={box} tabIndex={0} role="group" aria-label="Scorpion article" onKeyDown={onKey}
      onPointerMove={(e) => (aim.current = local(e))} onClick={(e) => sting(local(e))} style={{ ...s.page, background: uv ? "#070218" : "#000", color: ink }}>
      <p style={s.p}>
        {words.map((w, i) => {
          const f = eaten[i], st = stings.includes(i), c = CHIP[i % 5];
          return (
            <motion.span key={i} ref={(el) => (spans.current[i] = el)} initial={false} style={{ ...s.w, ...(st ? s.sting : null) }}
              animate={f ? { x: f[0] * 36, y: f[1] * 36, rotate: (i % 7 - 3) * 9, opacity: [1, 1, 0.12], color: c, borderColor: c } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
              transition={{ duration: 1.8, times: f ? [0, 0.5, 1] : undefined }}>
              {w}{st && <sup style={{ color: "#f87171" }}>[sting {stings.indexOf(i) + 1}]</sup>}{" "}
            </motion.span>
          );
        })}
      </p>
      <svg style={s.svg} aria-hidden="true">
        <path ref={tail} fill="none" stroke={glow} strokeWidth="3" strokeLinecap="round" />
        {Array.from({ length: SEG }, (_, i) => (
          <g key={i} ref={(el) => (body.current[i] = el)}>
            <rect x={-8} y={-(10 - i) / 1} width="16" height={(10 - i) * 2} rx="3" fill={glow} fillOpacity=".2" stroke={glow} strokeWidth="1.6" />
            {i < 4 && <path d="M0 -9 L-6 -24 M0 9 L-6 24 M4 -9 L10 -22 M4 9 L10 22" stroke="#84cc16" strokeWidth="1.3" />}
          </g>
        ))}
      </svg>
      <div style={s.hud} aria-live="polite">Words eaten: {Object.keys(eaten).length} · Stings: {stings.length}</div>
      <button role="switch" aria-checked={uv} aria-label="UV light" onClick={(e) => { e.stopPropagation(); setUv(!uv); }} style={{ ...s.uv, borderColor: glow, color: glow }}>
        UV <motion.i animate={{ x: uv ? 16 : 0, background: uv ? "#5eead4" : "#9ca3af" }} style={s.knob} />
      </button>
    </div>
  );
}

const s = {
  page: { position: "relative", minHeight: 420, padding: "28px 28px 64px", borderRadius: 14, overflow: "hidden", font: "16px/1.6 Helvetica, Arial, sans-serif", transition: "background .6s, color .6s", outline: "none", cursor: "crosshair" },
  p: { margin: 0, position: "relative", zIndex: 1 },
  w: { display: "inline-block", whiteSpace: "pre", border: "1px solid transparent", borderRadius: 3 },
  sting: { background: "rgba(239,68,68,.26)", borderColor: "#ef4444", color: "#fecaca" },
  svg: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2 },
  hud: { position: "absolute", left: 28, bottom: 18, font: "600 11px Menlo, monospace", letterSpacing: 1, opacity: 0.8 },
  uv: { position: "absolute", right: 20, bottom: 12, display: "flex", gap: 8, alignItems: "center", padding: "5px 10px", font: "600 11px Helvetica", letterSpacing: 2, background: "transparent", border: "1px solid", borderRadius: 999, cursor: "pointer" },
  knob: { width: 12, height: 12, borderRadius: 6, display: "block" },
};
