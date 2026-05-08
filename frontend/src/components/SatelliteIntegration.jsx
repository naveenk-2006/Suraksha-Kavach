import React, { useState } from 'react'

const SatelliteIntegration = () => {
  const [ip, setIp] = useState('')
  const [error, setError] = useState('')

  const handleNavigate = () => {
    const raw = ip.trim()
    if (!raw) { setError('Enter an IP address or URL'); return }

    // Build a valid URL — accept bare IP, IP:port, or full URL
    let url = raw
    if (!/^https?:\/\//i.test(raw)) {
      url = 'http://' + raw
    }

    try {
      new URL(url) // validate
      setError('')
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      setError('Invalid address — try 192.168.1.1:3000 or http://...')
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter') handleNavigate()
  }

  return (
    <div style={{
      margin: '20px 0 28px',
      borderRadius: 12,
      border: '1px solid #1e3a5f',
      background: 'linear-gradient(135deg, #080c10 0%, #0a1628 50%, #080c10 100%)',
      overflow: 'hidden',
      position: 'relative',
    }}>

      {/* Top accent line */}
      <div style={{
        height: 2,
        background: 'linear-gradient(90deg, transparent, #3b82f6 30%, #63b3ed 50%, #3b82f6 70%, transparent)',
      }} />

      {/* Grid background texture */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: `
          linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
          linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)
        `,
        backgroundSize: '32px 32px',
      }} />

      <div style={{ padding: '22px 24px', position: 'relative' }}>

        {/* Header row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* Satellite icon */}
            <div style={{
              width: 44, height: 44, borderRadius: 10,
              background: 'rgba(59,130,246,0.12)',
              border: '1px solid rgba(59,130,246,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22, flexShrink: 0,
            }}>
              🛰️
            </div>
            <div>
              <div style={{
                fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 700,
                color: '#ffffff', letterSpacing: '1px',
              }}>
                Satellite Anomaly Monitor
              </div>
              <div style={{ fontSize: 11, color: '#6a9fd8', marginTop: 3 }}>
                Real-world command anomaly detection · External integration
              </div>
            </div>
          </div>

          {/* Live indicator */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '5px 12px', borderRadius: 20,
            background: 'rgba(59,130,246,0.1)',
            border: '1px solid rgba(59,130,246,0.25)',
            fontSize: 10, fontFamily: 'var(--font-mono)',
            color: '#63b3ed', letterSpacing: '1px',
            flexShrink: 0,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%',
              background: '#63b3ed',
              animation: 'pulse-live 2s ease-in-out infinite',
              display: 'inline-block',
            }} />
            EXTERNAL LINK
          </div>
        </div>

        {/* Feature cards row */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10, marginBottom: 20,
        }}>
          {[
            { icon: '📡', label: 'Command Anomaly Detection', desc: 'ML-powered flagging of abnormal satellite telemetry commands' },
            { icon: '🔭', label: 'Real-Time Orbit Monitoring', desc: 'Live tracking of deviation from expected orbital parameters' },
            { icon: '⚡', label: 'Threat Classification', desc: 'Severity scoring for spoofing, jamming and injection attacks' },
          ].map((f, i) => (
            <div key={i} style={{
              padding: '12px 14px',
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(59,130,246,0.15)',
              borderRadius: 8,
            }}>
              <div style={{ fontSize: 18, marginBottom: 6 }}>{f.icon}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#ffffff', marginBottom: 4 }}>{f.label}</div>
              <div style={{ fontSize: 10, color: '#5a7fa8', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* IP input + launch */}
        <div style={{
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid rgba(59,130,246,0.2)',
          borderRadius: 10, padding: '16px 18px',
        }}>
          <div style={{
            fontSize: 10, fontFamily: 'var(--font-mono)',
            letterSpacing: '1.5px', textTransform: 'uppercase',
            color: '#4a7fa8', marginBottom: 10,
          }}>
            Connect to Satellite Monitor
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            {/* Input */}
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{
                position: 'absolute', left: 12, top: '50%',
                transform: 'translateY(-50%)',
                fontFamily: 'var(--font-mono)', fontSize: 11,
                color: '#3b82f6', pointerEvents: 'none',
              }}>
                http://
              </div>
              <input
                type="text"
                value={ip}
                onChange={e => { setIp(e.target.value); setError('') }}
                onKeyDown={handleKey}
                placeholder="192.168.1.100:3000  or  your-site.com"
                style={{
                  width: '100%',
                  padding: '11px 12px 11px 58px',
                  borderRadius: 7,
                  border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(59,130,246,0.3)'}`,
                  background: 'rgba(59,130,246,0.06)',
                  color: '#ffffff',
                  fontSize: 13,
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(99,179,237,0.6)'}
                onBlur={e => e.target.style.borderColor = error ? 'rgba(239,68,68,0.5)' : 'rgba(59,130,246,0.3)'}
              />
            </div>

            {/* Launch button */}
            <button
              onClick={handleNavigate}
              style={{
                padding: '11px 20px',
                borderRadius: 7, cursor: 'pointer',
                border: '1px solid rgba(99,179,237,0.5)',
                background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(59,130,246,0.08))',
                color: '#ffffff', fontSize: 13, fontWeight: 600,
                fontFamily: 'var(--font-mono)', letterSpacing: '0.5px',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                display: 'flex', alignItems: 'center', gap: 7,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(59,130,246,0.3)'
                e.currentTarget.style.borderColor = 'rgba(99,179,237,0.8)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(59,130,246,0.08))'
                e.currentTarget.style.borderColor = 'rgba(99,179,237,0.5)'
              }}
            >
              <span style={{ fontSize: 14 }}>🚀</span>
              Launch Monitor
            </button>
          </div>

          {/* Error */}
          {error && (
            <div style={{
              marginTop: 8, fontSize: 11,
              color: 'var(--critical)', fontFamily: 'var(--font-mono)',
            }}>
              ⚠ {error}
            </div>
          )}

          {/* Helper text */}
          <div style={{ marginTop: 8, fontSize: 10, color: '#3a5a7a' }}>
            Enter the IP:port or domain of your satellite monitoring system. Opens in a new tab.
          </div>
        </div>
      </div>
    </div>
  )
}

export default SatelliteIntegration
