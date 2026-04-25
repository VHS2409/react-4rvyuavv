import React, { useState, useEffect, useRef, useCallback } from 'react';

// ─── CONFIG ────────────────────────────────────────────────────────────────
const SOUNDS = [
  {
    id: 'white',
    name: 'White Noise',
    emoji: '〰',
    desc: 'Even hiss',
    color: '#7dd3fc',
    pro: false,
  },
  {
    id: 'brown',
    name: 'Brown Noise',
    emoji: '🌊',
    desc: 'Deep rumble',
    color: '#fb923c',
    pro: false,
  },
  {
    id: 'pink',
    name: 'Pink Noise',
    emoji: '🌸',
    desc: 'Balanced wash',
    color: '#f9a8d4',
    pro: false,
  },
  {
    id: 'gamma',
    name: 'Gamma Focus',
    emoji: '⚡',
    desc: '40Hz binaural',
    color: '#a78bfa',
    pro: true,
  },
  {
    id: 'drone',
    name: 'Deep Drone',
    emoji: '🔔',
    desc: '60Hz resonance',
    color: '#34d399',
    pro: true,
  },
  {
    id: 'crystal',
    name: '528 Hz',
    emoji: '✨',
    desc: 'Solfeggio tone',
    color: '#fde68a',
    pro: true,
  },
  {
    id: 'thunder',
    name: 'Thunderstorm',
    emoji: '⛈',
    desc: 'Rain + rumble',
    color: '#93c5fd',
    pro: true,
  },
  {
    id: 'cafe',
    name: 'Café Hum',
    emoji: '☕',
    desc: 'Ambient chatter',
    color: '#d4a574',
    pro: true,
  },
];

const PRESETS = [
  { label: '25 / 5', w: 25, b: 5 },
  { label: '52 / 17', w: 52, b: 17 },
  { label: '90 / 20', w: 90, b: 20 },
];

// ─── NOISE GENERATORS ──────────────────────────────────────────────────────
function mkWhite(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}

function mkBrown(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = (last + 0.02 * w) / 1.02;
    last = d[i];
    d[i] *= 3.5;
  }
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}

function mkPink(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
    b6 = w * 0.115926;
  }
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}

function mkThunder(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = (last + 0.015 * w) / 1.015;
    last = d[i];
    d[i] *= 4;
  }
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}

function mkCafe(ctx) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.3;
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}

// ─── MAIN APP ──────────────────────────────────────────────────────────────
export default function App() {
  const ctxRef = useRef(null);
  const nodesRef = useRef({});
  const timerRef = useRef(null);

  const [started, setStarted] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const [showPro, setShowPro] = useState(false);
  const [active, setActive] = useState({});
  const [vols, setVols] = useState({
    white: 0.5,
    brown: 0.5,
    pink: 0.5,
    gamma: 0.4,
    drone: 0.4,
    crystal: 0.4,
    thunder: 0.5,
    cafe: 0.5,
  });
  const [mode, setMode] = useState('work');
  const [running, setRunning] = useState(false);
  const [presetIdx, setPresetIdx] = useState(0);
  const [remaining, setRemaining] = useState(25 * 60);
  const [sessions, setSessions] = useState(0);

  // Google Font injection
  useEffect(() => {
    const link = document.createElement('link');
    link.href =
      'https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=DM+Sans:wght@300;400;500;600&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    document.body.style.margin = '0';
    document.body.style.background = '#060b14';
  }, []);

  // ── Audio ────────────────────────────────────────────────────────────────
  function initAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctxRef.current = new AudioCtx();
    setStarted(true);
  }

  const startSound = useCallback((id, vol) => {
    const ctx = ctxRef.current;
    if (!ctx) return;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 0.6);
    gain.connect(ctx.destination);

    let stopFn = () => {};

    if (id === 'white') {
      const s = mkWhite(ctx);
      s.connect(gain);
      s.start();
      stopFn = () => s.stop();
    } else if (id === 'brown') {
      const s = mkBrown(ctx);
      s.connect(gain);
      s.start();
      stopFn = () => s.stop();
    } else if (id === 'pink') {
      const s = mkPink(ctx);
      s.connect(gain);
      s.start();
      stopFn = () => s.stop();
    } else if (id === 'thunder') {
      const s = mkThunder(ctx);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 600;
      s.connect(f);
      f.connect(gain);
      s.start();
      stopFn = () => s.stop();
    } else if (id === 'cafe') {
      const s = mkCafe(ctx);
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 800;
      f.Q.value = 0.5;
      s.connect(f);
      f.connect(gain);
      s.start();
      stopFn = () => s.stop();
    } else if (id === 'gamma') {
      const merger = ctx.createChannelMerger(2);
      const oL = ctx.createOscillator();
      oL.frequency.value = 200;
      oL.type = 'sine';
      const oR = ctx.createOscillator();
      oR.frequency.value = 240;
      oR.type = 'sine';
      oL.connect(merger, 0, 0);
      oR.connect(merger, 0, 1);
      merger.connect(gain);
      oL.start();
      oR.start();
      stopFn = () => {
        oL.stop();
        oR.stop();
      };
    } else if (id === 'drone') {
      const o = ctx.createOscillator();
      o.frequency.value = 60;
      o.type = 'sine';
      o.connect(gain);
      o.start();
      stopFn = () => o.stop();
    } else if (id === 'crystal') {
      const o = ctx.createOscillator();
      o.frequency.value = 528;
      o.type = 'sine';
      o.connect(gain);
      o.start();
      stopFn = () => o.stop();
    }

    nodesRef.current[id] = { gain, stop: stopFn };
  }, []);

  const stopSound = useCallback((id) => {
    const node = nodesRef.current[id];
    if (!node) return;
    node.gain.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.4);
    setTimeout(() => {
      node.stop();
      node.gain.disconnect();
      delete nodesRef.current[id];
    }, 450);
  }, []);

  const toggleSound = useCallback(
    (id) => {
      if (!started) {
        initAudio();
        return;
      }
      const sound = SOUNDS.find((s) => s.id === id);
      if (sound.pro && !isPro) {
        setShowPro(true);
        return;
      }
      if (active[id]) {
        stopSound(id);
        setActive((p) => ({ ...p, [id]: false }));
      } else {
        startSound(id, vols[id]);
        setActive((p) => ({ ...p, [id]: true }));
      }
    },
    [started, active, vols, isPro, startSound, stopSound]
  );

  const setVolume = useCallback(
    (id, v) => {
      setVols((p) => ({ ...p, [id]: v }));
      if (active[id] && nodesRef.current[id] && ctxRef.current) {
        nodesRef.current[id].gain.gain.setTargetAtTime(
          v,
          ctxRef.current.currentTime,
          0.05
        );
      }
    },
    [active]
  );

  // ── Timer ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!running) {
      clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(timerRef.current);
          if (mode === 'work') {
            setSessions((s) => s + 1);
            setMode('break');
            setRunning(false);
            return PRESETS[presetIdx].b * 60;
          } else {
            setMode('work');
            setRunning(false);
            return PRESETS[presetIdx].w * 60;
          }
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [running, mode, presetIdx]);

  function resetTimer() {
    setRunning(false);
    setMode('work');
    setRemaining(PRESETS[presetIdx].w * 60);
  }

  function switchPreset(i) {
    setPresetIdx(i);
    setRunning(false);
    setMode('work');
    setRemaining(PRESETS[i].w * 60);
  }

  // ── Helpers ──────────────────────────────────────────────────────────────
  function fmt(s) {
    return (
      String(Math.floor(s / 60)).padStart(2, '0') +
      ':' +
      String(s % 60).padStart(2, '0')
    );
  }

  const total =
    mode === 'work' ? PRESETS[presetIdx].w * 60 : PRESETS[presetIdx].b * 60;
  const pct = (total - remaining) / total;
  const R = 52;
  const C = 2 * Math.PI * R;
  const accent = mode === 'work' ? '#6ee7b7' : '#93c5fd';

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#060b14',
        fontFamily: "'DM Sans', sans-serif",
        padding: '20px 16px 60px',
        maxWidth: 480,
        margin: '0 auto',
        color: '#f0f9f6',
      }}
    >
      {/* ── PRO MODAL ── */}
      {showPro && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#000000cc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#0a111e',
              border: '1px solid #1a2e50',
              borderRadius: 20,
              padding: 28,
              maxWidth: 340,
              width: '100%',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 600,
                background: 'linear-gradient(135deg,#a78bfa,#6ee7b7)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 8,
              }}
            >
              Focus Flow Pro
            </div>
            <div
              style={{
                color: '#4a7090',
                fontSize: 13,
                marginBottom: 20,
                lineHeight: 1.6,
              }}
            >
              Unlock all 8 premium sounds — one-time, forever.
            </div>
            {[
              '⚡ Gamma 40Hz Binaural Focus',
              '🔔 60Hz Deep Drone',
              '✨ 528Hz Solfeggio',
              '⛈ Thunderstorm Rain',
              '☕ Café Ambience',
            ].map((f) => (
              <div
                key={f}
                style={{
                  fontSize: 13,
                  color: '#7dd3fc',
                  textAlign: 'left',
                  marginBottom: 8,
                  paddingLeft: 8,
                }}
              >
                ✓ {f}
              </div>
            ))}
            <button
              onClick={() => {
                setIsPro(true);
                setShowPro(false);
              }}
              style={{
                background: 'linear-gradient(135deg,#6d28d9,#2563eb)',
                border: 'none',
                color: 'white',
                borderRadius: 12,
                padding: '14px 32px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
                width: '100%',
                marginTop: 8,
              }}
            >
              Unlock Pro — $2.99
            </button>
            <div
              style={{
                color: '#1e3a5f',
                fontSize: 11,
                marginTop: 8,
                fontFamily: "'DM Mono',monospace",
              }}
            >
              one-time purchase · no subscription
            </div>
            <button
              onClick={() => setShowPro(false)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#2a4a60',
                fontSize: 13,
                cursor: 'pointer',
                marginTop: 12,
                fontFamily: "'DM Mono',monospace",
                display: 'block',
                margin: '12px auto 0',
              }}
            >
              ← back
            </button>
          </div>
        </div>
      )}

      {/* ── HEADER ── */}
      <div style={{ textAlign: 'center', marginBottom: 28, paddingTop: 8 }}>
        <div
          style={{
            fontSize: 10,
            letterSpacing: 4,
            textTransform: 'uppercase',
            color: '#1e3a5f',
            fontFamily: "'DM Mono',monospace",
            marginBottom: 4,
          }}
        >
          Focus Flow
        </div>
        <div
          style={{
            fontSize: 24,
            fontWeight: 600,
            background: 'linear-gradient(135deg,#6ee7b7,#3b82f6)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.5px',
          }}
        >
          Deep Work Studio
        </div>
        {isPro && (
          <div
            style={{
              fontSize: 11,
              color: '#a78bfa',
              marginTop: 4,
              fontFamily: "'DM Mono',monospace",
              letterSpacing: 2,
            }}
          >
            ✦ PRO
          </div>
        )}
      </div>

      {/* ── TIMER ── */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 28,
        }}
      >
        <div style={{ position: 'relative', width: 140, height: 140 }}>
          <svg width="140" height="140" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r="64"
              fill="none"
              stroke="#0a1f30"
              strokeWidth="1.5"
            />
            <circle
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke="#0d1f2d"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={accent}
              strokeWidth="10"
              strokeDasharray={C}
              strokeDashoffset={C - pct * C}
              strokeLinecap="round"
              transform="rotate(-90 70 70)"
              style={{
                transition: 'stroke-dashoffset 1s linear, stroke 0.6s ease',
                filter: `drop-shadow(0 0 6px ${accent}88)`,
              }}
            />
          </svg>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                fontFamily: "'DM Mono',monospace",
                fontSize: 30,
                fontWeight: 500,
                color: '#f0f9f6',
                letterSpacing: '-1px',
                lineHeight: 1,
              }}
            >
              {fmt(remaining)}
            </div>
            <div
              style={{
                fontSize: 10,
                letterSpacing: 3,
                textTransform: 'uppercase',
                color: '#4b7a6e',
                marginTop: 4,
                fontFamily: "'DM Mono',monospace",
              }}
            >
              {mode === 'work' ? 'focus' : 'rest'}
            </div>
          </div>
        </div>

        <div
          style={{
            fontSize: 11,
            color: '#1e3a5f',
            marginTop: 8,
            fontFamily: "'DM Mono',monospace",
            letterSpacing: 1,
            height: 16,
          }}
        >
          {sessions > 0
            ? `${sessions} session${sessions !== 1 ? 's' : ''} today`
            : ''}
        </div>

        {/* Controls */}
        <div
          style={{
            display: 'flex',
            gap: 10,
            marginTop: 14,
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => setRunning((r) => !r)}
            style={{
              background: `${accent}18`,
              border: `1px solid ${accent}55`,
              color: accent,
              borderRadius: 10,
              padding: '10px 28px',
              fontSize: 14,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'DM Sans',sans-serif",
              letterSpacing: '0.5px',
            }}
          >
            {running ? '⏸ pause' : '▶ start'}
          </button>
          <button
            onClick={resetTimer}
            style={{
              background: '#0d1825',
              border: '1px solid #1a2e40',
              color: '#3d6680',
              borderRadius: 10,
              padding: '10px 14px',
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            ↺
          </button>
        </div>

        {/* Presets */}
        <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
          {PRESETS.map((p, i) => (
            <button
              key={i}
              onClick={() => switchPreset(i)}
              style={{
                background: presetIdx === i ? '#0d3a2a44' : 'transparent',
                border: `1px solid ${presetIdx === i ? '#0d3a2a' : '#122030'}`,
                borderRadius: 8,
                padding: '5px 14px',
                fontSize: 11,
                cursor: 'pointer',
                fontFamily: "'DM Mono',monospace",
                color: presetIdx === i ? accent : '#2a4a60',
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── SOUND SECTION LABEL ── */}
      <div
        style={{
          fontSize: 10,
          letterSpacing: 3,
          textTransform: 'uppercase',
          color: '#1a3050',
          fontFamily: "'DM Mono',monospace",
          textAlign: 'center',
          marginBottom: 14,
        }}
      >
        ambient sounds
      </div>

      {/* ── ENABLE AUDIO GATE ── */}
      {!started ? (
        <div style={{ textAlign: 'center', padding: '32px 0' }}>
          <button
            onClick={initAudio}
            style={{
              background: 'linear-gradient(135deg,#065f46,#1e3a8a)',
              border: '1px solid #6ee7b755',
              color: '#6ee7b7',
              borderRadius: 14,
              padding: '16px 40px',
              fontSize: 15,
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: 1,
              fontFamily: "'DM Sans',sans-serif",
            }}
          >
            🎧 Enable Audio
          </button>
          <div
            style={{
              color: '#1a3050',
              fontSize: 11,
              marginTop: 10,
              fontFamily: "'DM Mono',monospace",
              letterSpacing: 1,
            }}
          >
            tap to unlock sounds
          </div>
        </div>
      ) : (
        <>
          {/* ── SOUND GRID ── */}
          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}
          >
            {SOUNDS.map((s) => {
              const isOn = !!active[s.id];
              const vol = vols[s.id];
              const locked = s.pro && !isPro;

              return (
                <div
                  key={s.id}
                  onClick={() => toggleSound(s.id)}
                  style={{
                    borderRadius: 16,
                    padding: 14,
                    border: `1px solid ${
                      isOn ? s.color + '55' : s.pro ? '#1a1030' : '#0f1e2d'
                    }`,
                    background: isOn ? `${s.color}0d` : '#080e18',
                    boxShadow: isOn
                      ? `inset 0 0 20px ${s.color}08, 0 0 12px ${s.color}18`
                      : 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    transition: 'all 0.3s',
                  }}
                >
                  {/* PRO badge */}
                  {s.pro && !isPro && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        fontSize: 9,
                        background: '#1a0d30',
                        color: '#a78bfa',
                        borderRadius: 6,
                        padding: '2px 6px',
                        fontFamily: "'DM Mono',monospace",
                        letterSpacing: 1,
                      }}
                    >
                      PRO
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: isOn ? 10 : 0,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 20,
                          lineHeight: 1,
                          marginBottom: 4,
                          opacity: locked ? 0.4 : 1,
                        }}
                      >
                        {s.emoji}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 500,
                          color: locked
                            ? '#1e3a5f'
                            : isOn
                            ? s.color
                            : '#4a7090',
                        }}
                      >
                        {s.name}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          color: '#1e3a5f',
                          marginTop: 2,
                          fontFamily: "'DM Mono',monospace",
                        }}
                      >
                        {s.desc}
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSound(s.id);
                      }}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        border: `1px solid ${
                          isOn ? s.color + '66' : '#122030'
                        }`,
                        background: isOn ? `${s.color}25` : '#0d1825',
                        color: isOn ? s.color : '#2a4a60',
                        boxShadow: isOn ? `0 0 8px ${s.color}44` : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'all 0.2s',
                      }}
                    >
                      {locked ? '🔒' : isOn ? '●' : '○'}
                    </button>
                  </div>

                  {/* Volume slider — only when active */}
                  {isOn && (
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={vol}
                      onChange={(e) => {
                        e.stopPropagation();
                        setVolume(s.id, parseFloat(e.target.value));
                      }}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        width: '100%',
                        height: 3,
                        cursor: 'pointer',
                        accentColor: s.color,
                        borderRadius: 2,
                        outline: 'none',
                        border: 'none',
                        background: `linear-gradient(to right, ${s.color} ${
                          vol * 100
                        }%, #0d1825 ${vol * 100}%)`,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Headphone note */}
          <div
            style={{
              textAlign: 'center',
              marginTop: 20,
              color: '#1a3050',
              fontSize: 10,
              fontFamily: "'DM Mono',monospace",
              letterSpacing: 0.5,
            }}
          >
            ⚡ gamma & 528hz: use headphones for full effect
          </div>

          {/* Pro CTA */}
          {!isPro && (
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <button
                onClick={() => setShowPro(true)}
                style={{
                  background: 'transparent',
                  border: '1px solid #1a0d30',
                  color: '#4a2080',
                  borderRadius: 10,
                  padding: '8px 20px',
                  fontSize: 12,
                  cursor: 'pointer',
                  fontFamily: "'DM Mono',monospace",
                  letterSpacing: 1,
                }}
              >
                ✦ unlock pro — $2.99
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
