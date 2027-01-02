// 📹 LIVE FEED / CAMERAS — Camera Safety (owner Dec 25 19:13 EST).
// His cameras as bot eyes: car / body / room / place. Motion +
// person-present alerts; he directs his bots himself. Officer
// view and calling law enforcement are his tap.
import React, { useEffect, useRef, useState } from 'react';
import {
  cameraStatus, loadCamEvents, loadCamSettings, loadCameras, makeOfficerShare,
  officerPackage, saveCamEvents, saveCamSettings, saveCameras, streamLabel,
  SENSITIVITY_THRESHOLD,
  type CameraEvent, type CameraKind, type CameraSettings, type CameraSource,
  type OfficerShare, type OwnerCamera,
} from '../camera-safety';
import { TownCamerasPanel } from './TownCamerasPanel';
import { loadTownCamSettings, saveTownCamSettings } from '../town-cameras';
import { attachHls } from '../live-video';

const btn: React.CSSProperties = { minHeight: 56, borderRadius: 14, padding: '12px 16px', fontSize: 17, fontWeight: 700, border: '1px solid rgba(255,255,255,.25)', background: '#101820', color: '#fff', cursor: 'pointer' };
const big: React.CSSProperties = { ...btn, minHeight: 68, fontSize: 20, width: '100%' };
const input: React.CSSProperties = { width: '100%', minHeight: 56, borderRadius: 12, padding: '12px 14px', fontSize: 17, background: '#0B0F14', color: '#fff', border: '1px solid rgba(255,255,255,.3)' };
const card: React.CSSProperties = { border: '1px solid rgba(255,255,255,.16)', borderRadius: 18, padding: 16, background: '#0D1218' };

function beep() {
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = 880; g.gain.value = 0.12; o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.35);
  } catch { /* sound is best-effort */ }
}

export function CameraSettingsPanel() {
  const [s, setS] = useState<CameraSettings>(loadCamSettings);
  const [tc, setTc] = useState(loadTownCamSettings);
  const setTown = (p: Partial<typeof tc>) => { const n = { ...tc, ...p }; setTc(n); saveTownCamSettings(n); };
  const set = (p: Partial<CameraSettings>) => { const n = { ...s, ...p }; setS(n); saveCamSettings(n); };
  const row = (label: string, el: React.ReactNode) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
      <span style={{ fontSize: 17, fontWeight: 700 }}>{label}</span>{el}
    </div>);
  const seg = <T extends string>(val: T, opts: T[], fn: (v: T) => void) => (
    <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{opts.map((o) => (
      <button key={o} style={{ ...btn, background: val === o ? '#00B7FF' : '#101820', color: val === o ? '#000' : '#fff' }} onClick={() => fn(o)} aria-pressed={val === o}>{o.toUpperCase()}</button>))}</span>);
  const tog = (val: boolean, fn: (v: boolean) => void) => (
    <button style={{ ...btn, minWidth: 110, background: val ? '#1E5C3A' : '#101820' }} onClick={() => fn(!val)} aria-pressed={val}>{val ? 'ON' : 'OFF'}</button>);
  return (
    <section style={card} aria-label="Camera safety settings">
      <h2 style={{ fontSize: 24, margin: '0 0 4px' }}>⚙️ Camera Safety Settings</h2>
      <p style={{ fontSize: 16, opacity: .85 }}>Your footage is yours — local-first on this device, shared or called only when you tap.</p>
      {row('🌙 Night guard (armed where you stay)', tog(s.nightGuard, (v) => set({ nightGuard: v })))}
      {row('🔊 Alert sound', tog(s.sound, (v) => set({ sound: v })))}
      {row('🎚️ Alert sensitivity', seg(s.sensitivity, ['low', 'medium', 'high'], (v) => set({ sensitivity: v })))}
      {row('🗓️ Keep event log (days)', seg(String(s.retentionDays), ['1', '7', '30'], (v) => set({ retentionDays: Number(v) })))}
      {row('👁️ Who can view', seg(s.viewers, ['only-me', 'officer-link'], (v) => set({ viewers: v })))}
      {row('⏳ Officer share expires (hours)', seg(String(s.shareExpiryHrs), ['2', '24', '72'], (v) => set({ shareExpiryHrs: Number(v) })))}
      {row('📍 Include my location in officer summary', tog(s.shareLocationInSummary, (v) => set({ shareLocationInSummary: v })))}
      {row('📹 Roam/Drone camera pop-ups', tog(tc.proximityPopups, (v) => setTown({ proximityPopups: v })))}
      {row('📏 Camera pop-up radius', seg(String(tc.radiusKm), ['5', '25', '60'], (v) => setTown({ radiusKm: Number(v) })))}
      {row('🤖 Bots become everything in live videos', tog(tc.mimicForms, (v) => setTown({ mimicForms: v })))}
      {row('🚗 Traffic moving layer (all modes)', tog(tc.trafficLayer, (v) => setTown({ trafficLayer: v })))}
      {row('🧍 People layer (all modes)', tog(tc.peopleLayer, (v) => setTown({ peopleLayer: v })))}
      {row('🐘 Animals / wildlife layer', tog(tc.animalsLayer, (v) => setTown({ animalsLayer: v })))}
      {row('🐠 Fish / underwater layer', tog(tc.fishLayer, (v) => setTown({ fishLayer: v })))}
    </section>
  );
}

function FeedCard({ cam, settings, onEvent, onRemove, onToggleArm }: {
  cam: OwnerCamera; settings: CameraSettings;
  onEvent: (e: CameraEvent) => void; onRemove: () => void; onToggleArm: () => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [stamp, setStamp] = useState(Date.now());
  const [detect, setDetect] = useState('detection idle');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevRef = useRef<Uint8ClampedArray | null>(null);
  const lastAlert = useRef(0);
  const armed = cam.armed || settings.nightGuard;

  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => {
    if (cam.source !== 'jpeg' || !playing) return;
    const t = setInterval(() => setStamp(Date.now()), 5000);
    return () => clearInterval(t);
  }, [cam.source, playing]);

  // Generic frame-difference motion check on HIS feed only.
  useEffect(() => {
    if (!playing || !armed) { setDetect(armed ? 'detection idle — feed not playing' : 'not armed'); return; }
    const tick = () => {
      const src = cam.source === 'jpeg' ? imgRef.current : videoRef.current;
      if (!src) return;
      try {
        const cv = document.createElement('canvas'); cv.width = 48; cv.height = 36;
        const cx = cv.getContext('2d'); if (!cx) return;
        cx.drawImage(src as CanvasImageSource, 0, 0, 48, 36);
        const data = cx.getImageData(0, 0, 48, 36).data;
        const prev = prevRef.current; prevRef.current = new Uint8ClampedArray(data);
        if (!prev) { setDetect('watching — generic motion only'); return; }
        let changed = 0;
        for (let i = 0; i < data.length; i += 16) if (Math.abs(data[i] - prev[i]) > 28) changed++;
        const pct = Math.round((changed / (data.length / 16)) * 100);
        setDetect(`watching · frame change ${pct}%`);
        if (pct >= SENSITIVITY_THRESHOLD[settings.sensitivity] && Date.now() - lastAlert.current > 30000) {
          lastAlert.current = Date.now();
          onEvent({
            id: `ev-${Date.now()}`, cameraId: cam.id, cameraName: cam.name, ts: Date.now(),
            kind: settings.nightGuard ? 'night-guard' : pct >= 25 ? 'person-present' : 'motion',
            note: `${pct >= 25 ? 'Person present / large motion' : 'Motion'} on your ${cam.kind} camera.`,
            motionPct: pct,
          });
        }
      } catch { setDetect('detection UNAVAILABLE on this feed (browser blocked frame read)'); }
    };
    const t = setInterval(tick, 2000); tick();
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, armed, settings.sensitivity, settings.nightGuard]);

  const startDevice = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setPlaying(true);
    } catch { setDetect('device camera NOT_CONNECTED — permission denied or no camera'); }
  };
  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null;
    videoRef.current?.pause(); setPlaying(false);
  };
  return (
    <article style={card} aria-label={`Camera ${cam.name}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 20 }}>{cam.kind === 'car' ? '🚗' : cam.kind === 'body' ? '🎥' : cam.kind === 'room' ? '🛏️' : '📍'} {cam.name}</strong>
        <span style={{ fontWeight: 800, color: playing ? '#5ED6C5' : '#FFC46B' }}>{cameraStatus(cam, playing)}</span>
      </div>
      <p style={{ margin: '4px 0', opacity: .85 }}>{cam.kind}{cam.place ? ` · ${cam.place}` : ''} · {streamLabel(cam, playing, stamp)} · {armed ? '🛡️ ARMED' : 'disarmed'}</p>
      <div style={{ background: '#000', borderRadius: 14, minHeight: 180, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
        {cam.source === 'jpeg' && playing
          ? <img decoding="async" ref={imgRef} src={`${cam.url}${cam.url.includes('?') ? '&' : '?'}t=${stamp}`} alt={`${cam.name} still`} style={{ width: '100%' }} onError={() => setPlaying(false)} />
          : cam.source !== 'none' && (cam.url || cam.source === 'device')
            ? <video ref={videoRef} playsInline muted controls={cam.source === 'hls'} style={{ width: '100%', maxHeight: 320 }} onPlaying={() => setPlaying(true)} onPause={() => cam.source === 'hls' && setPlaying(false)} />
            : <p style={{ padding: 20, fontSize: 17 }}>NOT_CONNECTED — add a stream address or use this device camera.</p>}
      </div>
      <p style={{ opacity: .8, fontSize: 15 }}>🤖 Bot eyes: {detect}. In Free Roam a bot mimics their general appearance, slightly not them — there for your safety.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {!playing && cam.source === 'device' && <button style={btn} onClick={startDevice}>▶ START THIS DEVICE CAMERA</button>}
        {!playing && cam.source === 'jpeg' && cam.url && <button style={btn} onClick={() => { setPlaying(true); setStamp(Date.now()); }}>▶ TEST STILL</button>}
        {!playing && cam.source === 'hls' && cam.url && <button style={btn} onClick={() => { if (videoRef.current) void attachHls(videoRef.current, cam.url, (s) => { setPlaying(s === 'playing'); if (s === 'error') setDetect('stream NOT_CONNECTED — could not play'); }); }}>▶ TEST STREAM</button>}
        {playing && <button style={btn} onClick={stop}>⏹ STOP</button>}
        <button style={btn} onClick={onToggleArm} aria-pressed={cam.armed}>{cam.armed ? '🛡️ ARMED' : 'ARM'}</button>
        <button style={btn} onClick={() => onEvent({ id: `ev-${Date.now()}`, cameraId: cam.id, cameraName: cam.name, ts: Date.now(), kind: 'manual', note: 'You marked this moment.', motionPct: null })}>📌 MARK MOMENT</button>
        <button style={{ ...btn, color: '#FF9A9A' }} onClick={onRemove}>REMOVE</button>
      </div>
    </article>
  );
}

export function CameraSafetyWorld() {
  const [cams, setCams] = useState<OwnerCamera[]>(loadCameras);
  const [settings] = useState<CameraSettings>(loadCamSettings);
  const [events, setEvents] = useState<CameraEvent[]>(() => loadCamEvents(loadCamSettings().retentionDays));
  const [alert, setAlert] = useState<CameraEvent | null>(null);
  const [playback, setPlayback] = useState<CameraEvent | null>(null);
  const [share, setShare] = useState<{ s: OfficerShare; text: string } | null>(null);
  const [form, setForm] = useState({ name: '', kind: 'room' as CameraKind, place: '', source: 'device' as CameraSource, url: '' });

  const persistCams = (c: OwnerCamera[]) => { setCams(c); saveCameras(c); };
  const addEvent = (e: CameraEvent) => {
    setEvents((prev) => { const n = [e, ...prev].slice(0, 300); saveCamEvents(n); return n; });
    if (e.kind !== 'manual') { setAlert(e); if (settings.sound) beep(); try { navigator.vibrate?.(300); } catch { /* optional */ } }
  };
  const [formWarn, setFormWarn] = useState('');
  const addCam = () => {
    if (!form.name.trim()) return;
    // Secret wall: never store a camera address carrying a password
    // (localStorage rides the workspace backup export).
    try {
      const u = new URL(form.url.trim());
      if (u.username || u.password) { setFormWarn('That address carries a password — not saved. Use an address without login details, or this device camera.'); return; }
    } catch { if (form.url.trim()) { setFormWarn('That stream address does not look valid — check it and try again.'); return; } }
    setFormWarn('');
    persistCams([...cams, { id: `cam-${Date.now()}`, name: form.name.trim(), kind: form.kind, place: form.place.trim(), source: form.source, url: form.url.trim(), armed: true, createdAt: Date.now() }]);
    setForm({ name: '', kind: 'room', place: '', source: 'device', url: '' });
  };
  const officer = async (ev: CameraEvent) => {
    let loc = '';
    if (settings.shareLocationInSummary) {
      loc = await new Promise<string>((res) => {
        if (!navigator.geolocation) return res('unavailable');
        navigator.geolocation.getCurrentPosition(
          (p) => res(`${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}`),
          () => res('unavailable'), { timeout: 6000 });
      });
    }
    const s = makeOfficerShare(ev.id, settings.shareExpiryHrs);
    setShare({ s, text: officerPackage(ev, cams.find((c) => c.id === ev.cameraId), s, loc) });
  };
  return (
    <main style={{ color: '#fff', padding: 16, display: 'grid', gap: 16, maxWidth: 1100, margin: '0 auto' }}>
      <header>
        <h1 style={{ fontSize: 32, margin: 0 }}>📹 Live Feed / Cameras — Safety</h1>
        <p style={{ fontSize: 18, opacity: .9 }}>Your cameras are the bots' eyes — car, on you, or set up where you're staying. They alert <b>you</b>. Nothing is shared and nobody is called unless you tap it.</p>
      </header>
      <TownCamerasPanel />
      <a href="tel:911" style={{ ...big, display: 'grid', placeItems: 'center', background: '#7A1020', textDecoration: 'none', boxSizing: 'border-box' }}>🚨 CALL LAW ENFORCEMENT — 911</a>
      {alert && (
        <section role="alert" style={{ ...card, border: '3px solid #FFC46B', background: '#241A08' }}>
          <h2 style={{ fontSize: 26, margin: '0 0 6px' }}>⚠️ {alert.kind === 'person-present' ? 'Person present' : 'Motion'} — {alert.cameraName}</h2>
          <p style={{ fontSize: 18 }}>{new Date(alert.ts).toLocaleString()} · {alert.note}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button style={btn} onClick={() => setPlayback(alert)}>▶ PLAYBACK</button>
            <button style={btn} onClick={() => officer(alert)}>👮 OFFICER VIEW</button>
            <button style={btn} onClick={() => setAlert(null)}>I'M OK — DISMISS</button>
          </div>
        </section>
      )}
      <section style={card} aria-label="Add a camera">
        <h2 style={{ fontSize: 24, marginTop: 0 }}>➕ Add your camera</h2>
        <div style={{ display: 'grid', gap: 10 }}>
          <input style={input} placeholder="Camera name — e.g. Car front, Room door" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-label="Camera name" />
          <input style={input} placeholder="Place — e.g. where I'm staying tonight" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} aria-label="Place" />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Camera type">
            {(['car', 'body', 'room', 'place'] as CameraKind[]).map((k) => (
              <button key={k} style={{ ...btn, background: form.kind === k ? '#00B7FF' : '#101820', color: form.kind === k ? '#000' : '#fff' }} onClick={() => setForm({ ...form, kind: k })} aria-pressed={form.kind === k}>{k === 'car' ? '🚗 CAR' : k === 'body' ? '🎥 ON ME' : k === 'room' ? '🛏️ ROOM' : '📍 PLACE'}</button>))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Camera source">
            {([['device', '📱 THIS DEVICE'], ['hls', '📡 STREAM (HLS)'], ['jpeg', '🖼️ STILL (JPEG)'], ['none', 'LATER']] as [CameraSource, string][]).map(([v, label]) => (
              <button key={v} style={{ ...btn, background: form.source === v ? '#8B5CFF' : '#101820' }} onClick={() => setForm({ ...form, source: v })} aria-pressed={form.source === v}>{label}</button>))}
          </div>
          {(form.source === 'hls' || form.source === 'jpeg') && (
            <input style={input} placeholder="Your camera stream address (https://…)" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} aria-label="Stream address" inputMode="url" />)}
          {formWarn && <p role="alert" style={{ fontSize: 17, color: '#FFC46B' }}>{formWarn}</p>}
          <p style={{ opacity: .8, fontSize: 15 }}>Stream note: HLS plays where the browser supports it natively; plain-http home cameras may be blocked by the browser — then the camera honestly shows NOT_CONNECTED. Never paste a camera password here.</p>
          <button style={{ ...big, background: '#00B7FF', color: '#000' }} onClick={addCam}>ADD CAMERA</button>
        </div>
      </section>
      <section aria-label="Your cameras" style={{ display: 'grid', gap: 14, gridTemplateColumns: 'repeat(auto-fit,minmax(290px,1fr))' }}>
        {cams.length === 0 && <p style={{ ...card, fontSize: 18 }}>No cameras yet — NOT_CONNECTED. Add your car, body, or room camera above and arm it before you travel or sleep.</p>}
        {cams.map((c) => (
          <FeedCard key={c.id} cam={c} settings={settings} onEvent={addEvent}
            onRemove={() => persistCams(cams.filter((x) => x.id !== c.id))}
            onToggleArm={() => persistCams(cams.map((x) => x.id === c.id ? { ...x, armed: !x.armed } : x))} />
        ))}
      </section>
      <section style={card} aria-label="Event log and playback">
        <h2 style={{ fontSize: 24, marginTop: 0 }}>▶ Playback — event timeline</h2>
        {events.length === 0 && <p style={{ fontSize: 17, opacity: .85 }}>No events recorded yet. Armed cameras log motion / person-present here with timestamps.</p>}
        <div style={{ display: 'grid', gap: 8 }}>
          {events.map((e) => (
            <div key={e.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,.08)', paddingBottom: 8 }}>
              <span style={{ flex: '1 1 220px', fontSize: 16 }}><b>{e.cameraName}</b> · {e.kind} · {new Date(e.ts).toLocaleString()}</span>
              <button style={btn} onClick={() => setPlayback(e)}>▶ PLAYBACK</button>
              <button style={btn} onClick={() => officer(e)}>👮 OFFICER VIEW</button>
            </div>
          ))}
        </div>
        {playback && (
          <div style={{ marginTop: 14, background: '#000', borderRadius: 14, padding: 16 }} role="region" aria-label="Playback">
            <h3 style={{ fontSize: 22, marginTop: 0 }}>▶ {playback.cameraName} — {new Date(playback.ts).toLocaleString()}</h3>
            <p style={{ fontSize: 17 }}>{playback.note}</p>
            <p style={{ opacity: .85 }}>Recording stays with your camera/device — open that camera above at this event time to show the footage. MTI6 keeps the timestamped event log, never a copy of your footage, until you choose a recording home.</p>
            <button style={btn} onClick={() => setPlayback(null)}>CLOSE PLAYBACK</button>
          </div>
        )}
        {share && (
          <div style={{ marginTop: 14, background: '#0B1420', borderRadius: 14, padding: 16 }} role="region" aria-label="Officer view package">
            <h3 style={{ fontSize: 22, marginTop: 0 }}>👮 Officer view — expires {new Date(share.s.expiresAt).toLocaleString()}</h3>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: 16 }}>{share.text}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button style={btn} onClick={() => navigator.clipboard?.writeText(share.text)}>📋 COPY FOR OFFICER</button>
              {'share' in navigator && <button style={btn} onClick={() => navigator.share({ title: 'MTI6 Officer View', text: share.text }).catch(() => {})}>📤 SHARE…</button>}
              <button style={btn} onClick={() => setShare(null)}>CLOSE</button>
            </div>
            <p style={{ opacity: .85 }}>You chose to create this. Nothing was sent automatically.</p>
          </div>
        )}
      </section>
      <CameraSettingsPanel />
    </main>
  );
}
export default CameraSafetyWorld;
