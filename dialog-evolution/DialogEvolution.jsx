import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const bevel = "inset 2px 2px #fff, inset -2px -2px #6b6b6b";
const soft = (n) => `${n}px ${n}px ${n * 2}px #a3b1c6, -${n}px -${n}px ${n * 2}px #fff`;
// Eight skins of the same confirm dialog: box = the window, btn = both buttons, del = extra Delete styling.
export const ERAS = [
  { year: 1993, name: "Bevel", bg: "#c9c8dc", bar: "#000080", box: { background: "#c0c0c0", border: "2px solid #000", boxShadow: bevel + ", 8px 8px 0 rgba(0,0,0,.35)", fontFamily: "Arial" },
    btn: { background: "#c0c0c0", border: "2px solid #000", boxShadow: bevel }, del: { borderWidth: 3 } },
  { year: 1998, name: "Platinum", bg: "#b9c8c1", bar: "repeating-linear-gradient(#fff 0 2px,#a9a9a9 2px 4px)", box: { background: "#dcdcdc", border: "2px solid #000", boxShadow: "5px 5px 0 rgba(0,0,0,.4)" },
    btn: { border: "2px solid #000", borderRadius: 14, background: "linear-gradient(#fff,#c9c9c9)" }, del: { boxShadow: "0 0 0 3px #dcdcdc, 0 0 0 5px #000" } },
  { year: 2001, name: "Aqua", bg: "#a8c5dd", bar: "linear-gradient(#f2f2f2,#c9c9c9)", box: { background: "repeating-linear-gradient(#f6f6f6 0 2px,#ebebeb 2px 4px)", border: "1px solid #777", borderRadius: 14, overflow: "hidden", boxShadow: "0 30px 60px -8px rgba(0,0,0,.5), 0 8px 16px rgba(0,0,0,.28)" },
    btn: { border: "1px solid #888", borderRadius: 30, background: "linear-gradient(#fff,#dcdcdc 50%,#c9c9c9 51%,#ececec)" }, del: { color: "#fff", border: "1px solid #2a5db0", background: "linear-gradient(#bfe0ff,#6fb0f7 50%,#3d8eef 51%,#8cc6ff)" } },
  { year: 2007, name: "Glossy", bg: "#d8cdbd", box: { background: "linear-gradient(#6f8db8,#37578a 50%,#2a4678 51%,#34548a)", border: "2px solid rgba(255,255,255,.85)", borderRadius: 24, color: "#fff", boxShadow: "0 30px 60px rgba(0,10,40,.55)" },
    btn: { borderRadius: 14, border: "1px solid #1d3159", color: "#1a2b49", background: "linear-gradient(#e6ebf3,#a9b6cb 50%,#97a7c2 51%,#b9c6dc)" }, del: { color: "#fff", border: "1px solid #6e0d06", background: "linear-gradient(#f3a29b,#d8392d 50%,#bd2216 51%,#df5a4f)" } },
  { year: 2013, name: "Flat", bg: "#d4dce8", split: true, box: { background: "rgba(250,250,253,.94)", borderRadius: 28, overflow: "hidden", textAlign: "center", boxShadow: "0 24px 50px rgba(30,40,80,.18)" },
    btn: { color: "#007aff", fontSize: 28 }, del: { color: "#ff3b30", fontWeight: 600 } },
  { year: 2014, name: "Paper", bg: "#c9d9cf", box: { background: "#fff", borderRadius: 6, boxShadow: "0 11px 15px -7px rgba(0,0,0,.2), 0 24px 38px 3px rgba(0,0,0,.14)" },
    btn: { color: "#00897b", borderRadius: 4, textTransform: "uppercase", letterSpacing: 1.3, fontWeight: 600 }, del: {} },
  { year: 2020, name: "Soft", bg: "#e0e5ec", box: { background: "#e0e5ec", borderRadius: 38, boxShadow: soft(16), color: "#44476a" },
    btn: { borderRadius: 22, background: "#e0e5ec", boxShadow: soft(7), fontWeight: 700 }, del: { color: "#e0476a" }, press: { boxShadow: "inset 5px 5px 10px #a3b1c6, inset -5px -5px 10px #fff" } },
  { year: 2025, name: "Glass", bg: "#cdc3e3", box: { background: "linear-gradient(135deg,rgba(255,255,255,.52),rgba(255,255,255,.16))", backdropFilter: "blur(28px) saturate(1.7)", border: "1.5px solid rgba(255,255,255,.65)", borderRadius: 52, boxShadow: "inset 0 1.5px 0 rgba(255,255,255,.9), 0 40px 80px -24px rgba(60,40,120,.45)" },
    btn: { borderRadius: 32, background: "rgba(255,255,255,.38)", border: "1px solid rgba(255,255,255,.75)", fontWeight: 600 }, del: { background: "rgba(255,59,100,.6)", color: "#fff" }, press: { transform: "scale(.95)" } },
];

// Odometer year: each digit column slides to its value.
const Year = ({ year }) => (
  <div style={s.year} aria-hidden>
    {String(year).split("").map((d, i) => (
      <div key={i} style={s.col}>
        <motion.div animate={{ y: -d * 76 }} transition={{ type: "spring", stiffness: 160, damping: 20 }}>
          {"0123456789".split("").map((n) => <div key={n} style={s.digit}>{n}</div>)}
        </motion.div>
      </div>
    ))}
  </div>
);

// One "Delete this file?" dialog through eight design eras. Arrow keys or the key button travel in time.
export default function DialogEvolution({ eras = ERAS, onEra, onDelete }) {
  const [i, setI] = useState(0);
  const [down, setDown] = useState(false);
  const era = eras[i], last = eras.length - 1;
  const go = (d) => {
    const n = Math.min(last, Math.max(0, i + d));
    if (n !== i) { setI(n); onEra?.(eras[n]); }
  };
  const onKey = (e) => { if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); };
  const btn = { ...s.btn, ...era.btn };
  return (
    <div role="group" aria-label="Dialog evolution" tabIndex={0} onKeyDown={onKey} data-year={era.year} data-era={era.name}
      style={{ ...s.stage, background: era.bg }}>
      <div style={s.head}><Year year={era.year} /><span style={s.name}>{era.name}</span></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} role="alertdialog" aria-label={`${era.name} confirm dialog`} style={{ ...s.dlg, ...era.box }}
          initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.96, transition: { duration: 0.15 } }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}>
          {era.bar && <div style={{ ...s.bar, background: era.bar }}>Confirm</div>}
          <div style={{ padding: "26px 30px 18px" }}>
            <h3 style={s.h}>Delete this file?</h3>
            <p style={s.p}>report-final-v3.pdf will be gone for good.</p>
          </div>
          <div style={{ ...s.row, ...(era.split ? { borderTop: "1px solid rgba(60,60,67,.3)", padding: 0, gap: 0 } : null) }}>
            <button type="button" style={btn} onClick={() => go(-1)}>Cancel</button>
            <motion.button type="button" style={{ ...btn, ...era.del, ...(down ? era.press : null) }} whileTap={{ scale: 0.97 }}
              onPointerDown={() => setDown(true)} onPointerUp={() => setDown(false)} onPointerLeave={() => setDown(false)}
              onClick={() => onDelete?.(era.year)}>Delete</motion.button>
          </div>
        </motion.div>
      </AnimatePresence>
      <button type="button" aria-label="Next era" disabled={i === last} onClick={() => go(1)} style={{ ...s.key, opacity: i === last ? 0.35 : 1 }}>→</button>
    </div>
  );
}

const s = {
  stage: { position: "relative", width: 360, height: 520, overflow: "hidden", borderRadius: 24, transition: "background .5s", fontFamily: "Helvetica, Arial, sans-serif", outline: "none" },
  head: { position: "absolute", left: 20, top: 14, display: "flex", alignItems: "baseline", gap: 10, color: "#111" },
  year: { display: "flex", fontSize: 64, fontWeight: 900, letterSpacing: -2, fontVariantNumeric: "tabular-nums" },
  col: { width: 40, height: 76, overflow: "hidden" },
  digit: { height: 76, lineHeight: "76px", textAlign: "center" },
  name: { fontSize: 15, fontWeight: 800, color: "#6b6f80" },
  dlg: { position: "absolute", left: 20, right: 20, top: 150, color: "#111" },
  bar: { padding: "8px 14px", fontSize: 13, fontWeight: 700, color: "#222", textAlign: "center", color: "#111" },
  h: { margin: 0, fontSize: 18 },
  p: { margin: "6px 0 0", fontSize: 13, opacity: 0.7 },
  row: { display: "flex", justifyContent: "flex-end", gap: 10, padding: "0 20px 20px" },
  btn: { flex: "0 0 auto", minWidth: 84, height: 36, padding: "0 16px", font: "inherit", fontSize: 14, color: "inherit", background: "transparent", border: 0, cursor: "pointer" },
  key: { position: "absolute", right: 20, bottom: 20, width: 52, height: 52, borderRadius: 14, border: "3px solid #111", background: "#fff", fontSize: 24, fontWeight: 800, cursor: "pointer", boxShadow: "0 4px 0 #111" },
};
