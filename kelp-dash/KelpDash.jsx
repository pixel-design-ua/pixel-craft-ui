import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// A line is ready to cut when the tide is low enough for its rope depth (need = 0..1).
const LINES = [
  { id: "04", crop: "Sugar kelp", need: 0.95 },
  { id: "06", crop: "Dulse", need: 0.9 },
  { id: "07", crop: "Sugar kelp", need: 0.8 },
];
const lowness = (h) => (1 + Math.cos((2 * Math.PI * (h - 14.2)) / 12.4)) / 2;
const clock = (h) => `${String(Math.floor(h)).padStart(2, "0")}:${h % 1 ? "30" : "00"}`;

export default function KelpDash({ lines = LINES, startHour = 8.5, tickMs = 400, onTide, onStart }) {
  const [hour, setHour] = useState(startHour);
  const [picked, setPicked] = useState(null);
  const [run, setRun] = useState(null); // { id, p }
  const low = lowness(hour);

  const move = (h) => { const v = Math.min(18, Math.max(6, Math.round(h * 2) / 2)); setHour(v); onTide?.(v); };
  const fromPointer = (e) => { const r = e.currentTarget.getBoundingClientRect(); move(6 + ((e.clientX - r.left) / r.width) * 12); };
  const onKey = (e) => {
    const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key];
    if (d) { e.preventDefault(); move(hour + d); }
    else if (e.key === "Home") move(6);
    else if (e.key === "End") move(18);
  };
  const ready = (l) => low >= l.need;
  const line = lines.find((l) => l.id === picked);
  const canStart = line && ready(line) && !run;

  useEffect(() => {
    if (!run || run.p >= 1) return;
    const id = setTimeout(() => setRun((r) => r && { ...r, p: Math.min(1, r.p + 0.2) }), tickMs);
    return () => clearTimeout(id);
  }, [run, tickMs]);

  const start = () => { setRun({ id: line.id, p: 0 }); onStart?.(line.id); };

  return (
    <section aria-label="Kelp farm" style={s.card}>
      <div style={s.head}>
        <span style={s.cap}>TIDE</span>
        <b style={s.clock}>{clock(hour)}</b>
        <span style={{ ...s.cap, color: low > 0.85 ? "#34d399" : "#8ea3b8" }}>{low > 0.85 ? "LOW" : "HIGH"}</span>
      </div>
      <div role="slider" tabIndex={0} aria-label="Tide time" aria-valuemin={6} aria-valuemax={18} aria-valuenow={hour}
        aria-valuetext={clock(hour)} onKeyDown={onKey} onPointerDown={fromPointer} style={s.track}>
        <motion.span initial={false} animate={{ left: `${((hour - 6) / 12) * 100}%` }} transition={{ type: "spring", stiffness: 420, damping: 32 }} style={s.knob} />
      </div>
      <ul role="listbox" aria-label="Harvest lines" style={s.list}>
        {lines.map((l) => (
          <li key={l.id} role="option" aria-selected={picked === l.id} tabIndex={0} onClick={() => setPicked(l.id)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setPicked(l.id))}
            style={{ ...s.row, borderColor: picked === l.id ? "#34d399" : "rgba(255,255,255,.1)" }}>
            <i style={{ ...s.dot, background: run?.id === l.id ? "#f59e0b" : ready(l) ? "#34d399" : "#8ea3b8" }} />
            <span>Line {l.id} · {l.crop}</span>
            <em style={s.state}>{run?.id === l.id ? "Cutting" : ready(l) ? "Ready" : "Growing"}</em>
          </li>
        ))}
      </ul>
      {line && (run ? (
        <div role="status" aria-live="polite" style={s.work}>
          <motion.div initial={false} animate={{ width: `${run.p * 100}%` }} style={s.fill} />
          <span style={s.label}>{run.p >= 1 ? "Line cut ✓" : "Crew 2 · cutting now"}</span>
        </div>
      ) : (
        <button disabled={!canStart} onClick={start} style={{ ...s.btn, opacity: canStart ? 1 : 0.4 }}>
          {ready(line) ? "Start harvest" : "Wait for low tide"}
        </button>
      ))}
    </section>
  );
}

const s = {
  card: { width: 320, padding: 20, borderRadius: 28, background: "linear-gradient(160deg,#1c3550,#0d1d2f)", color: "#fff", fontFamily: "Helvetica Neue,Arial,sans-serif",
    boxShadow: "0 1px 0 rgba(255,255,255,.14) inset,0 30px 60px -20px rgba(0,10,30,.6)", display: "grid", gap: 14 },
  head: { display: "flex", alignItems: "baseline", justifyContent: "space-between" },
  cap: { fontSize: 11, letterSpacing: 2, fontWeight: 700 },
  clock: { fontSize: 26, fontVariantNumeric: "tabular-nums", fontWeight: 500 },
  track: { position: "relative", height: 28, borderRadius: 14, background: "rgba(255,255,255,.1)", cursor: "pointer", touchAction: "none", outlineOffset: 3 },
  knob: { position: "absolute", top: 4, width: 20, height: 20, marginLeft: -10, borderRadius: 10, background: "#eefbf6", boxShadow: "0 0 14px #10b981" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 8 },
  row: { display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 16, border: "1px solid", background: "rgba(255,255,255,.05)", cursor: "pointer", fontSize: 15 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  state: { marginLeft: "auto", fontStyle: "normal", fontSize: 12, color: "#9fb4c8" },
  btn: { height: 44, border: 0, borderRadius: 22, fontWeight: 700, fontSize: 15, color: "#04261a", background: "linear-gradient(90deg,#a7f3d0,#34d399)", cursor: "pointer" },
  work: { position: "relative", height: 44, borderRadius: 22, overflow: "hidden", background: "rgba(16,185,129,.18)", border: "1px solid rgba(52,211,153,.5)" },
  fill: { position: "absolute", inset: 0, right: "auto", background: "rgba(16,185,129,.45)" },
  label: { position: "relative", display: "block", lineHeight: "42px", textAlign: "center", fontSize: 15, fontWeight: 600 },
};
