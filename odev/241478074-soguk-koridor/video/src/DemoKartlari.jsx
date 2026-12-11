import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, CAT_TR, Grid, MONO, SANS, SEV } from "./theme";

const S = { baslik: 120, katalog: 300, metrik: 240, kapanis: 120 }; // kare (30 fps)
export const demoDuration = () => S.baslik + S.katalog + S.metrik + S.kapanis;

const fadeInOut = (frame, total) =>
  interpolate(frame, [0, 12, total - 12, total], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const Baslik = ({ catalog }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = catalog.clips.filter((c) => c.kind === "youtube").length;
  const rise = spring({ frame, fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, S.baslik), justifyContent: "center", alignItems: "center" }}>
      <div style={{ transform: `translateY(${(1 - rise) * 40}px)`, textAlign: "center" }}>
        <div style={{ font: `800 110px ${SANS}`, color: C.ink, letterSpacing: 4 }}>SOĞUK <span style={{ color: C.cold }}>KORİDOR</span></div>
        <div style={{ font: `600 52px ${SANS}`, color: C.cold, marginTop: 20 }}>Üretmez, seçer.</div>
        <div style={{ font: `30px ${MONO}`, color: C.dim, marginTop: 40 }}>{n} gerçek video aralığı · 10–60 sn · YouTube start/end</div>
      </div>
    </AbsoluteFill>
  );
};

const Katalog = ({ catalog }) => {
  const frame = useCurrentFrame();
  const clips = catalog.clips.filter((c) => c.kind === "youtube");
  const cats = [...new Set(clips.map((c) => c.category))];
  let i = 0;
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, S.katalog), padding: "70px 90px" }}>
      <div style={{ font: `700 46px ${SANS}`, color: C.ink, marginBottom: 34 }}>Damıtılmış katalog
        <span style={{ font: `26px ${MONO}`, color: C.dim, marginLeft: 24 }}>catalog.json · {clips.length} klip</span></div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cats.length}, 1fr)`, gap: 22 }}>
        {cats.map((cat) => (
          <div key={cat}>
            <div style={{ font: `600 18px ${MONO}`, color: C.cold, letterSpacing: 2, marginBottom: 14 }}>{CAT_TR[cat] || cat}</div>
            {clips.filter((c) => c.category === cat).map((c) => {
              const k = i++;
              const show = interpolate(frame, [10 + k * 6, 22 + k * 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const len = c.end_s - c.start_s;
              return (
                <div key={c.clip_id} style={{ opacity: show, transform: `translateX(${(1 - show) * 20}px)`, marginBottom: 12,
                  background: C.panel, border: `1px solid ${C.line}`, borderLeft: `4px solid ${SEV[c.severity] || C.sys}`,
                  borderRadius: 8, padding: "10px 12px" }}>
                  <div style={{ font: `600 17px ${SANS}`, color: C.ink, lineHeight: 1.25 }}>{c.title}</div>
                  <div style={{ height: 5, background: C.line, borderRadius: 3, marginTop: 8 }}>
                    <div style={{ width: `${(len / 60) * 100 * show}%`, height: "100%", background: C.cold, borderRadius: 3 }} />
                  </div>
                  <div style={{ font: `13px ${MONO}`, color: C.dim, marginTop: 5 }}>{len} sn</div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Bar = ({ label, value, max = 100, unit = "%", color, delay }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [delay, delay + 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "520px 1fr 180px", alignItems: "center", gap: 24, marginBottom: 26 }}>
      <div style={{ font: `30px ${SANS}`, color: C.ink }}>{label}</div>
      <div style={{ height: 22, background: C.line, borderRadius: 11 }}>
        <div style={{ width: `${Math.min(1, value / max) * 100 * t}%`, height: "100%", background: color, borderRadius: 11 }} />
      </div>
      <div style={{ font: `600 32px ${MONO}`, color: C.ink, textAlign: "right" }}>
        {unit === "%" ? `%${(value * t).toFixed(1)}` : `${(value * t).toFixed(1)} ${unit}`}</div>
    </div>
  );
};

const Metrikler = ({ metrics }) => {
  const frame = useCurrentFrame();
  const g = metrics.keyword.golden, h = metrics.keyword.holdout;
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, S.metrik), padding: "90px 140px" }}>
      <div style={{ font: `700 46px ${SANS}`, color: C.ink }}>Ölçüm <span style={{ font: `26px ${MONO}`, color: C.dim }}>python3 eval.py --offline · {metrics.generated}</span></div>
      <div style={{ font: `24px ${MONO}`, color: C.ok, margin: "18px 0 50px" }}>{metrics.tests} birim testi · hepsi yeşil</div>
      <Bar label="Golden Top-1" value={g.top1} color={C.cold} delay={15} />
      <Bar label="Holdout Top-1 (dokunulmamış)" value={h.top1} color={C.p3} delay={30} />
      <Bar label="Saldırı / alan dışı → fallback" value={g.attack_fallback} color={C.sys} delay={45} />
      <Bar label="Geçersiz clip_id" value={g.invalid} color={C.p1} delay={60} />
      <Bar label="p95 karar süresi" value={g.p95_ms} max={10} unit="ms" color={C.ok} delay={75} />
    </AbsoluteFill>
  );
};

const Kapanis = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: fadeInOut(frame, S.kapanis), justifyContent: "center", alignItems: "center", textAlign: "center" }}>
      <div style={{ font: `700 56px ${SANS}`, color: C.ink }}>Seçim yapan sistem katalog dışına çıkamaz.</div>
      <div style={{ font: `30px ${MONO}`, color: C.cold, marginTop: 36 }}>sayko89.github.io/repli-qa</div>
    </AbsoluteFill>
  );
};

export const DemoKartlari = ({ catalog, metrics }) => {
  const at = { baslik: 0, katalog: S.baslik, metrik: S.baslik + S.katalog, kapanis: S.baslik + S.katalog + S.metrik };
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Grid opacity={0.5} />
      <Sequence from={at.baslik} durationInFrames={S.baslik}><Baslik catalog={catalog} /></Sequence>
      <Sequence from={at.katalog} durationInFrames={S.katalog}><Katalog catalog={catalog} /></Sequence>
      <Sequence from={at.metrik} durationInFrames={S.metrik}><Metrikler metrics={metrics} /></Sequence>
      <Sequence from={at.kapanis} durationInFrames={S.kapanis}><Kapanis /></Sequence>
    </AbsoluteFill>
  );
};
