'use client'

import { useEffect, useState } from 'react'

export default function SplashScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<'init' | 'letters' | 'merge' | 'text' | 'exit'>('init')

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('letters'), 200)
    const t2 = setTimeout(() => setPhase('merge'),   1400)
    const t3 = setTimeout(() => setPhase('text'),    2000)
    const t4 = setTimeout(() => setPhase('exit'),    3400)
    const t5 = setTimeout(() => onDone(),            4000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5) }
  }, [onDone])

  const letters = [
    { char: 'D', color: '#ffffff' },
    { char: 'A', color: '#7eb8e8' },
    { char: 'W', color: '#ffffff' },
    { char: 'R', color: '#7eb8e8' },
    { char: 'A', color: '#ffffff' },
    { char: "'", color: '#7eb8e8' },
    { char: 'Z', color: '#ffffff' },
  ]

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: 'radial-gradient(ellipse at center, #002440 0%, #001020 100%)',
        opacity: phase === 'exit' ? 0 : 1,
        transition: 'opacity 0.8s ease',
      }}
    >
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            backgroundColor: '#ffffff',
            width: Math.random() * 3 + 1 + 'px',
            height: Math.random() * 3 + 1 + 'px',
            top: Math.random() * 100 + '%',
            left: Math.random() * 100 + '%',
            opacity: phase === 'init' ? 0 : Math.random() * 0.3 + 0.05,
            transition: `opacity 1s ease ${i * 100}ms`,
          }}
        />
      ))}

      <div className="flex items-center" style={{ gap: phase === 'merge' || phase === 'text' ? '4px' : '16px', transition: 'gap 0.5s ease' }}>
        {letters.map((l, i) => (
          <span
            key={i}
            style={{
              fontSize: 'clamp(48px, 12vw, 96px)',
              fontWeight: 900,
              fontFamily: 'Georgia, serif',
              color: l.color,
              opacity: phase === 'init' ? 0 : 1,
              transform: phase === 'init'
                ? i % 2 === 0 ? 'translateY(-60px) rotateX(90deg)' : 'translateY(60px) rotateX(-90deg)'
                : 'translateY(0) rotateX(0deg)',
              transition: `all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${i * 80}ms`,
              textShadow: l.color === '#7eb8e8' ? '0 0 20px rgba(126,184,232,0.5)' : '0 0 20px rgba(255,255,255,0.2)',
              display: 'inline-block',
            }}
          >
            {l.char}
          </span>
        ))}
      </div>

      <div style={{
        height: '2px',
        background: 'linear-gradient(90deg, transparent, #ffffff, transparent)',
        marginTop: '16px',
        width: phase === 'letters' || phase === 'merge' || phase === 'text' ? '280px' : '0px',
        opacity: phase === 'init' ? 0 : 1,
        transition: 'width 0.8s ease 0.6s, opacity 0.5s ease 0.6s',
        boxShadow: '0 0 10px rgba(255,255,255,0.4)',
      }} />

      <div style={{
        marginTop: '24px',
        textAlign: 'center',
        opacity: phase === 'text' ? 1 : 0,
        transform: phase === 'text' ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
        transition: 'all 0.7s cubic-bezier(0.34, 1.2, 0.64, 1)',
      }}>
        <p style={{
          color: '#7eb8e8',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.5em',
          textTransform: 'uppercase',
          marginBottom: '6px',
        }}>
          ✦ Welcome to ✦
        </p>
        <p style={{
          color: '#ffffff',
          fontSize: 'clamp(16px, 4vw, 24px)',
          fontWeight: 700,
          letterSpacing: '0.25em',
          textTransform: 'uppercase',
        }}>
          Dawra'z Collection
        </p>
        <p style={{
          color: '#ffffff',
          fontSize: '11px',
          letterSpacing: '0.2em',
          marginTop: '6px',
          fontStyle: 'italic',
        }}>
          created by Soft-Technix
        </p>
      </div>

      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        height: '3px',
        background: 'linear-gradient(90deg, #002440, #ffffff)',
        width: phase === 'init' ? '0%'
          : phase === 'letters' ? '40%'
          : phase === 'merge' ? '70%'
          : phase === 'text' ? '90%'
          : '100%',
        transition: 'width 0.8s ease',
        boxShadow: '0 0 8px rgba(255,255,255,0.5)',
      }} />
    </div>
  )
}