import React, { useState, useEffect, useRef } from 'react'

// ── Simulation phases ────────────────────────────────────────────────────────
// idle → scanning → threat_identified → neutralizing → saved

const PredictiveThreatPanel = ({ devices, onNeutralizedChange }) => {
  const [phase, setPhase]               = useState('idle')      // simulation phase
  const [neutralized, setNeutralized]   = useState([])          // device ids isolated
  const [animStep, setAnimStep]         = useState(0)           // step inside neutralize anim
  const [savedNetwork, setSavedNetwork] = useState(false)
  const [scanPulse, setScanPulse]       = useState(false)
  const timerRef = useRef([])

  const clearTimers = () => { timerRef.current.forEach(clearTimeout); timerRef.current = [] }
  const after = (ms, fn) => { const t = setTimeout(fn, ms); timerRef.current.push(t); return t }

  // Predicted targets = healthy/drifting devices with spread_risk > 0
  // Fall back: pick devices adjacent to critical ones if spread_risk not set
  const predicted = React.useMemo(() => {
    if (!Array.isArray(devices)) return []
    const critical = devices.filter(d => d.severity === 'CRITICAL')
    const critIds  = new Set(critical.map(d => d.id))

    // Devices with spread risk from backend predictor
    let targets = devices.filter(d =>
      d.severity !== 'CRITICAL' &&
      (d.spread_risk ?? 0) > 0.05
    ).sort((a, b) => (b.spread_risk ?? 0) - (a.spread_risk ?? 0))

    // Fallback: if no spread_risk data but we have critical devices,
    // pick same-class healthy devices as simulated targets
    if (targets.length === 0 && critical.length > 0) {
      const critClasses = new Set(critical.map(d => d.device_class))
      targets = devices
        .filter(d => d.severity !== 'CRITICAL' && critClasses.has(d.device_class))
        .slice(0, 3)
        .map(d => ({ ...d, spread_risk: 0.45 + Math.random() * 0.4 }))
    }

    return targets.slice(0, 4)
  }, [devices])

  const hasCritical = devices.some(d => d.severity === 'CRITICAL')

  // Reset when devices reset (no more critical)
  useEffect(() => {
    if (!hasCritical && phase !== 'idle') {
      clearTimers()
      setPhase('idle')
      setNeutralized([])
      setAnimStep(0)
      setSavedNetwork(false)
      onNeutralizedChange?.([])
    }
  }, [hasCritical])

  useEffect(() => () => clearTimers(), [])

  // ── Start simulation ──────────────────────────────────────────────────────
  const runSimulation = () => {
    if (phase !== 'idle' || predicted.length === 0) return
    clearTimers()
    setNeutralized([])
    setAnimStep(0)
    setSavedNetwork(false)

    setPhase('scanning')
    setScanPulse(true)

    after(1800, () => {
      setScanPulse(false)
      setPhase('threat_identified')
    })

    after(3200, () => {
      setPhase('neutralizing')
      // Neutralize one by one
      predicted.forEach((d, i) => {
        after(3200 + i * 900, () => {
          setNeutralized(prev => { const next = [...prev, d.id]; onNeutralizedChange?.(next); return next })
          setAnimStep(i + 1)
        })
      })
      // All done → saved
      after(3200 + predicted.length * 900 + 600, () => {
        setPhase('saved')
        setSavedNetwork(true)
      })
    })
  }

  const reset = () => {
    clearTimers()
    setPhase('idle')
    setNeutralized([])
    setAnimStep(0)
    setSavedNetwork(false)
    onNeutralizedChange?.([])
  }

  if (!hasCritical && phase === 'idle') return null

  const riskColor = (r) => {
    if (r >= 0.7) return 'var(--critical)'
    if (r >= 0.4) return 'var(--suspicious)'
    return 'var(--drifting)'
  }

  const phaseLabel = {
    idle:             { text: 'PREDICTIVE SHIELD READY', color: '#63b3ed' },
    scanning:         { text: 'SCANNING NETWORK TOPOLOGY…', color: '#f59e0b' },
    threat_identified:{ text: 'PREDICTED TARGETS IDENTIFIED', color: 'var(--suspicious)' },
    neutralizing:     { text: 'ISOLATING PREDICTED TARGETS…', color: '#a78bfa' },
    saved:            { text: '✓ NETWORK SECURED — ATTACK CONTAINED', color: 'var(--healthy)' },
  }[phase]

  return (
    <div style={{
      marginBottom: 16,
      borderRadius: 10,
      border: `1px solid ${savedNetwork ? 'rgba(34,197,94,0.4)' : 'rgba(167,139,250,0.3)'}`,
      background: savedNetwork
        ? 'linear-gradient(135deg, #080c10, rgba(34,197,94,0.04))'
        : 'linear-gradient(135deg, #080c10, rgba(167,139,250,0.04))',
      overflow: 'hidden',
      transition: 'all 0.5s ease',
    }}>

      {/* Top accent */}
      <div style={{
        height: 2,
        background: savedNetwork
          ? 'linear-gradient(90deg, transparent, var(--healthy) 40%, var(--healthy) 60%, transparent)'
          : 'linear-gradient(90deg, transparent, #a78bfa 40%, #63b3ed 60%, transparent)',
        transition: 'background 0.8s ease',
      }} />

      <div style={{ padding: '14px 16px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* Pulsing shield icon */}
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: savedNetwork ? 'rgba(34,197,94,0.15)' : 'rgba(167,139,250,0.12)',
              border: `1px solid ${savedNetwork ? 'rgba(34,197,94,0.4)' : 'rgba(167,139,250,0.3)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, flexShrink: 0,
              animation: phase === 'scanning' ? 'blink-dot 0.6s ease-in-out infinite' : undefined,
            }}>
              {savedNetwork ? '🛡️' : phase === 'neutralizing' ? '⚡' : '🔮'}
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
                color: '#ffffff', letterSpacing: '0.5px',
              }}>
                Predictive Threat Neutralization
              </div>
              <div style={{
                fontSize: 10, fontFamily: 'var(--font-mono)',
                color: phaseLabel.color, marginTop: 2,
                display: 'flex', alignItems: 'center', gap: 5,
                transition: 'color 0.4s',
              }}>
                {(phase === 'scanning' || phase === 'neutralizing') && (
                  <span style={{
                    width: 5, height: 5, borderRadius: '50%',
                    background: phaseLabel.color, display: 'inline-block',
                    animation: 'blink-dot 0.8s ease-in-out infinite',
                  }} />
                )}
                {phaseLabel.text}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 6 }}>
            {phase === 'idle' && predicted.length > 0 && (
              <button onClick={runSimulation} style={{
                padding: '7px 14px', borderRadius: 6, cursor: 'pointer',
                border: '1px solid rgba(167,139,250,0.5)',
                background: 'rgba(167,139,250,0.12)',
                color: '#ffffff', fontSize: 11, fontWeight: 600,
                fontFamily: 'var(--font-mono)', letterSpacing: '0.5px',
              }}>
                ⚡ Run Predictive Shield
              </button>
            )}
            {(phase === 'saved' || phase === 'neutralizing') && (
              <button onClick={reset} style={{
                padding: '7px 14px', borderRadius: 6, cursor: 'pointer',
                border: '1px solid var(--border)',
                background: 'transparent',
                color: '#aaaaaa', fontSize: 11,
                fontFamily: 'var(--font-mono)',
              }}>
                ↺ Reset
              </button>
            )}
          </div>
        </div>

        {/* Scan progress bar */}
        {(phase === 'scanning' || phase === 'threat_identified' || phase === 'neutralizing') && (
          <div style={{
            height: 2, borderRadius: 1,
            background: 'var(--bg-tertiary)',
            marginBottom: 12, overflow: 'hidden',
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(90deg, #a78bfa, #63b3ed)',
              borderRadius: 1,
              width: phase === 'scanning' ? '60%'
                : phase === 'threat_identified' ? '75%'
                : `${75 + (animStep / predicted.length) * 25}%`,
              transition: 'width 0.8s ease',
            }} />
          </div>
        )}

        {/* Predicted target cards */}
        {predicted.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${Math.min(predicted.length, 4)}, 1fr)`,
            gap: 8,
          }}>
            {predicted.map((d) => {
              const isNeutralized = neutralized.includes(d.id)
              const risk = d.spread_risk ?? 0.5
              const rc = riskColor(risk)

              return (
                <div key={d.id} style={{
                  padding: '12px 12px 10px',
                  borderRadius: 8,
                  border: `1px solid ${isNeutralized
                    ? 'rgba(34,197,94,0.4)'
                    : phase === 'threat_identified' || phase === 'neutralizing'
                      ? rc + '66'
                      : 'rgba(167,139,250,0.2)'}`,
                  background: isNeutralized
                    ? 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(34,197,94,0.02))'
                    : phase === 'saved'
                      ? 'rgba(34,197,94,0.04)'
                      : 'rgba(255,255,255,0.02)',
                  transition: 'all 0.6s ease',
                  position: 'relative',
                  overflow: 'hidden',
                }}>

                  {/* Shimmer on neutralize */}
                  {isNeutralized && (
                    <div style={{
                      position: 'absolute', inset: 0, pointerEvents: 'none',
                      background: 'linear-gradient(90deg, transparent 0%, rgba(34,197,94,0.15) 50%, transparent 100%)',
                      animation: 'shimmer 1s ease forwards',
                    }} />
                  )}

                  {/* Device name + status */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13 }}>{d.emoji}</span>
                      <span style={{
                        fontFamily: 'var(--font-mono)', fontSize: 11,
                        fontWeight: 700, color: '#ffffff',
                      }}>
                        {d.name || d.id}
                      </span>
                    </div>
                    <span style={{
                      fontFamily: 'var(--font-mono)', fontSize: 9,
                      padding: '2px 7px', borderRadius: 4,
                      border: `1px solid ${isNeutralized ? 'rgba(34,197,94,0.5)' : rc + '55'}`,
                      background: isNeutralized ? 'rgba(34,197,94,0.1)' : rc + '15',
                      color: isNeutralized ? 'var(--healthy)' : rc,
                      transition: 'all 0.5s',
                    }}>
                      {isNeutralized ? 'ISOLATED' : 'AT RISK'}
                    </span>
                  </div>

                  {/* Infection probability bar */}
                  <div style={{ marginBottom: 6 }}>
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      fontSize: 9, color: '#aaaaaa',
                      fontFamily: 'var(--font-mono)', marginBottom: 3,
                    }}>
                      <span>Infection probability</span>
                      <span style={{ color: isNeutralized ? 'var(--healthy)' : rc }}>
                        {isNeutralized ? '0%' : `${Math.round(risk * 100)}%`}
                      </span>
                    </div>
                    <div style={{
                      height: 4, borderRadius: 2,
                      background: 'var(--bg-tertiary)', overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', borderRadius: 2,
                        width: isNeutralized ? '0%' : `${Math.round(risk * 100)}%`,
                        background: isNeutralized
                          ? 'var(--healthy)'
                          : `linear-gradient(90deg, ${rc}aa, ${rc})`,
                        transition: 'width 1s ease, background 0.5s ease',
                      }} />
                    </div>
                  </div>

                  {/* Trust score + class */}
                  <div style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: 9, color: isNeutralized ? '#aaaaaa' : '#888888',
                    fontFamily: 'var(--font-mono)',
                  }}>
                    <span>Trust: {(d.trust_score ?? 0).toFixed(1)}</span>
                    <span style={{
                      color: isNeutralized ? 'var(--healthy)' : '#888',
                    }}>
                      {isNeutralized ? '✓ Protected' : d.device_class}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <div style={{
            padding: '14px 0', textAlign: 'center',
            fontSize: 12, color: '#3a5a7a',
            fontFamily: 'var(--font-mono)',
          }}>
            No spread risk detected — trigger an attack to see predictions
          </div>
        )}

        {/* Saved network banner */}
        {savedNetwork && (
          <div style={{
            marginTop: 12, padding: '10px 14px',
            borderRadius: 8,
            background: 'rgba(34,197,94,0.08)',
            border: '1px solid rgba(34,197,94,0.3)',
            display: 'flex', alignItems: 'center', gap: 10,
            animation: 'slide-in 0.4s ease',
          }}>
            <span style={{ fontSize: 18 }}>🛡️</span>
            <div>
              <div style={{
                fontSize: 12, fontWeight: 700, color: 'var(--healthy)',
                fontFamily: 'var(--font-mono)',
              }}>
                Network Saved — Attack Contained
              </div>
              <div style={{ fontSize: 11, color: '#aaaaaa', marginTop: 2 }}>
                {neutralized.length} predicted target{neutralized.length > 1 ? 's' : ''} proactively
                isolated before compromise.{' '}
                Infection chain broken. All remaining devices nominal.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Shimmer keyframe via style tag */}
      <style>{`
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  )
}

export default PredictiveThreatPanel
