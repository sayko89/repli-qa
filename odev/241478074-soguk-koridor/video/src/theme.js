// Arayüzle (index.html) aynı renkler: video ile uygulama tek bir görsel dilde kalsın.
export const C = {
  bg: "#050b14", panel: "#0a1524", panel2: "#0d1b2e", line: "#16283f", ink: "#e6f1ff", dim: "#7b8ba3",
  cold: "#7dd3fc", p1: "#ff4d4f", p2: "#ffb020", p3: "#38bdf8", sys: "#a78bfa", ok: "#34d399",
};
export const SEV = { P1: C.p1, P2: C.p2, P3: C.p3, "-": C.sys };
export const MONO = "'DejaVu Sans Mono', ui-monospace, monospace";
export const SANS = "'DejaVu Sans', system-ui, sans-serif";
export const CAT_TR = { guc: "GÜÇ", sogutma: "SOĞUTMA", ag: "AĞ", donanim: "DONANIM", fiziksel: "FİZİKSEL GÜVENLİK", kavram: "KAVRAM" };

export const Grid = ({ opacity = 1 }) => (
  <div style={{ position: "absolute", inset: 0, opacity,
    backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`,
    backgroundSize: "48px 48px" }} />
);
