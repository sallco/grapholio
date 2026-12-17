import { useEffect, useRef, useState } from 'react'

export default function WelcomeCard({ onDismiss }) {
  const [phase, setPhase] = useState('hidden') // hidden → visible → fading
  const cardRef = useRef()

  useEffect(() => {
    const t = setTimeout(() => setPhase('visible'), 200)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (phase !== 'visible') return
      if (cardRef.current?.contains(e.target)) return
      if (e.target.closest('[data-sidebarmenu]')) return
      setPhase('fading')
      setTimeout(onDismiss, 600)
    }
    window.addEventListener('mousedown', handler)
    return () => window.removeEventListener('mousedown', handler)
  }, [phase, onDismiss])

  const opacity = phase === 'visible' ? 1 : 0
  const translateY = phase === 'fading' ? -12 : 0

  return (
    <div
      ref={cardRef}
      className="relative z-40 pointer-events-auto w-full shrink-0"
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      {/* Gradient border + glow */}
      <div
        className="relative rounded-md p-px"
        style={{
          background: 'linear-gradient(135deg, #60a5fa90, #60a5fa20, #60a5fa70)',
          boxShadow: '0 0 18px #60a5fa40, 0 0 40px #60a5fa18',
        }}
      >
        {/* Corner brackets */}
        {['-top-px -left-px rounded-tl-md border-t-2 border-l-2',
          '-top-px -right-px rounded-tr-md border-t-2 border-r-2',
          '-bottom-px -left-px rounded-bl-md border-b-2 border-l-2',
          '-bottom-px -right-px rounded-br-md border-b-2 border-r-2',
        ].map((cls, i) => (
          <div key={i} className={`absolute w-4 h-4 pointer-events-none ${cls}`} style={{ borderColor: '#60a5fa' }} />
        ))}

        {/* Inner panel */}
        <div
          className="rounded-md px-5 py-5 sm:px-7 sm:py-7"
          style={{
            background: 'rgba(5,12,31,0.82)',
            backdropFilter: 'blur(16px)',
            backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(255,255,255,0.015) 3px,rgba(255,255,255,0.015) 4px)',
          }}
        >
          <h1 className="text-2xl font-semibold text-slate-100 leading-tight mb-2">
            Diego Calderón
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Desarrollo full stack, IA aplicada y automatización
          </p>
        </div>
      </div>
    </div>
  )
}
