import { AbsoluteFill, Audio, Loop, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, Grid, MONO, SANS, SEV } from "./theme";

// Kesintisiz döngü: her animasyonun periyodu LOOP_FRAMES'i tam böler, son kare ilk kareye bağlanır.
export const LOOP_FRAMES = 180; // 6 sn @ 30 fps

const Rack = ({ x, clips, offset, rows }) => {
  const rowH = Math.floor(400 / rows) - 7;
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", left: x, top: 150, width: 300, height: 450, background: C.panel,
      border: `2px solid ${C.line}`, borderRadius: 14, padding: 14 }}>
      {Array.from({ length: rows }, (_, i) => {
        const clip = clips[i];
        // Tarama ışığı rafın yukarısından aşağısına iner: 2 sn'de bir tur (60 kare).
        const scan = ((frame + offset * 20) % 60) / 60 * rows;
        const lit = Math.abs(scan - i) < 0.8;
        const color = clip ? SEV[clip.severity] || C.sys : C.line;
        return (
          <div key={i} style={{ height: rowH, marginBottom: 7, background: C.panel2, borderRadius: 6,
            border: `1px solid ${lit ? color : C.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 12px",
            boxShadow: lit ? `0 0 18px -4px ${color}` : "none" }}>
            <div style={{ width: 9, height: 9, borderRadius: 9, background: lit ? color : "#1e293b" }} />
            <div style={{ font: `12px ${MONO}`, color: lit ? C.ink : C.dim, whiteSpace: "nowrap", overflow: "hidden" }}>
              {clip ? clip.clip_id : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const BeklemeDongusu = ({ catalog }) => {
  const frame = useCurrentFrame();
  // Rafta katalogdaki her kayıt bir ünite: önce video klipleri, sonra fallback kartları.
  const units = catalog.clips.filter((c) => c.kind !== "loop");
  const clips = units.filter((c) => c.kind === "youtube");
  const cards = units.length - clips.length;
  const rows = Math.ceil(units.length / 3);
  const dots = ".".repeat(1 + Math.floor((frame % 45) / 15)); // 1,5 sn'de bir tur
  const scanY = interpolate(frame % 90, [0, 90], [0, 720]); // 3 sn'de bir tur
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Grid opacity={0.6} />
      {[0, 1, 2].map((k) => <Rack key={k} x={130 + k * 360} offset={k} rows={rows} clips={units.slice(k * rows, k * rows + rows)} />)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 54, textAlign: "center", font: `700 40px ${SANS}`,
        color: C.ink, letterSpacing: 6 }}>RAFLAR TARANIYOR<span style={{ color: C.cold }}>{dots.padEnd(3, " ")}</span></div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 52, textAlign: "center", font: `20px ${MONO}`, color: C.dim }}>
        {clips.length} klip · {cards} fallback kartı · hiçbir içerik üretilmez, biri seçilir
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: scanY, height: 3, background: C.cold, opacity: 0.25 }} />
      <Loop durationInFrames={45}><Audio src={staticFile("bip.wav")} volume={0.35} /></Loop>
    </AbsoluteFill>
  );
};
