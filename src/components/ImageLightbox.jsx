import ModalOverlay from './ModalOverlay'

export default function ImageLightbox({ onClose, color = '#60a5fa', src, alt }) {
  return (
    <ModalOverlay label="Imagen ampliada" onClose={onClose}>
      <div
        className="holo-panel holo-scan relative"
        style={{
          color,
          animation: 'holo-deploy 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards, flicker 6s 0.6s infinite',
        }}
      >
        <div
          className="relative rounded-md p-px"
          style={{
            background: `linear-gradient(135deg, ${color}90, ${color}20, ${color}70)`,
            boxShadow: `0 0 18px ${color}50, 0 0 40px ${color}25, inset 0 0 12px ${color}15`,
          }}
        >
          <div className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 rounded-tl-md pointer-events-none z-20" style={{ borderColor: color }} />
          <div className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 rounded-tr-md pointer-events-none z-20" style={{ borderColor: color }} />
          <div className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 rounded-bl-md pointer-events-none z-20" style={{ borderColor: color }} />
          <div className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 rounded-br-md pointer-events-none z-20" style={{ borderColor: color }} />

          <div className="relative rounded-md overflow-hidden" style={{ background: 'rgba(5,12,31,0.9)' }}>
            <div
              className="absolute inset-0 pointer-events-none z-10 rounded-md"
              style={{ backgroundImage: `repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(255,255,255,0.018) 3px,rgba(255,255,255,0.018) 4px)` }}
            />
            <div
              className="absolute inset-x-0 h-px pointer-events-none z-10"
              style={{
                background: `linear-gradient(90deg, transparent, ${color}dd, ${color}, ${color}dd, transparent)`,
                boxShadow: `0 0 10px 3px ${color}55`,
                animation: 'holo-scanline-sweep 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              }}
            />

            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Cerrar imagen ampliada"
              className="absolute top-3 right-3 z-20 flex size-11 items-center justify-center rounded-md text-slate-400 hover:text-slate-100 transition-colors text-base"
              style={{ border: '1px solid rgba(148,163,184,0.25)', background: 'rgba(5,12,31,0.6)' }}
            >
              ✕
            </button>

            <img
              src={src}
              alt={alt}
              className="block relative z-0"
              style={{ maxWidth: '88vw', maxHeight: '86vh', objectFit: 'contain' }}
            />
          </div>
        </div>
      </div>
    </ModalOverlay>
  )
}
