import { useEffect, useRef, useState } from 'react'
import EmailComposeCard from './EmailComposeCard'
import LinkPreviewCard from './LinkPreviewCard'
import RandomAlbumCard from './RandomAlbumCard'
import ImageLightbox from './ImageLightbox'

const GROUP_COLORS = {
  1: '#60a5fa',
  2: '#818cf8',
  3: '#34d399',
  4: '#fb923c',
  5: '#f472b6',
  7: '#22d3ee',
}

const LINK_PATHS = {
  email: 'M3 7l9 6 9-6M5 5h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z',
  repository: 'm8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16',
  video: 'M8 5v14l12-7z',
  website: 'M14 4h6v6m0-6-9 9m8-1v7H5V5h7',
}

const hasEmailForm = Boolean(
  import.meta.env.VITE_EMAILJS_SERVICE_ID &&
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID &&
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
)

function assetUrl(path) {
  if (!path || /^(https?:|data:)/.test(path)) return path
  return import.meta.env.BASE_URL + path
}

function LinkButton({ href, onClick, label, type, primary = false }) {
  const Tag = onClick ? 'button' : 'a'
  const props = onClick ? { type: 'button', onClick } : { href }
  if (href?.startsWith('https://')) {
    props.target = '_blank'
    props.rel = 'noopener noreferrer'
  }

  return (
    <Tag
      {...props}
      className="panel-action"
      data-primary={primary || undefined}
    >
      <span className="panel-action-icon" aria-hidden="true">
        <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
          <path d={LINK_PATHS[type] ?? LINK_PATHS.website} />
        </svg>
      </span>
      {label}
    </Tag>
  )
}

export default function NodePanel({ node, pos, menuOpen, onClose, isClosing }) {
  const panelRef = useRef(null)
  const closeRef = useRef(null)
  const drag = useRef(null)
  const [position, setPosition] = useState(null)
  const [activeModal, setActiveModal] = useState(null)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && !activeModal) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeModal, onClose])

  const onPointerDown = event => {
    if (event.button !== 0 || event.target.closest('button') || window.matchMedia('(max-width: 899px)').matches) return

    const rect = panelRef.current.getBoundingClientRect()
    drag.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = event => {
    if (!drag.current) return
    setPosition({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y })
  }

  const color = GROUP_COLORS[node.group] ?? '#60a5fa'
  const image = assetUrl(node.image)
  const isProject = node.group === 5
  const isRoot = node.id === 'root'
  const imageAlt = isRoot ? `Foto de ${node.name}` : node.imageAlt ?? node.name
  const point = position ?? pos
  const links = node.links ?? []
  const showEmailForm = node.id === 'info_contact' && hasEmailForm
  const hideModal = () => setActiveModal(null)

  const renderLink = ({ label, url, type }, index) => {
    const primary = index === 0 && !showEmailForm
    if (!url.startsWith('https://open.spotify.com/')) {
      return <LinkButton key={url} href={url} label={label} type={type} primary={primary} />
    }

    const spotify = new URL(url)
    if (!spotify.pathname.startsWith('/embed/')) spotify.pathname = '/embed' + spotify.pathname
    return (
      <LinkButton
        key={url}
        label={label}
        type={type}
        primary={primary}
        onClick={() => setActiveModal({ title: label, embedUrl: spotify.href, originalUrl: url })}
      />
    )
  }

  return (
    <section
      ref={panelRef}
      data-nodepanel
      data-closing={isClosing || undefined}
      role="dialog"
      aria-labelledby="node-title"
      className="portfolio-panel absolute z-50 flex flex-col overflow-hidden rounded-md border"
      style={{
        '--panel-left': menuOpen && !position ? '400px' : '24px',
        '--panel-x': `${point?.x ?? (menuOpen ? 400 : 24)}px`,
        '--panel-y': `${point?.y ?? 24}px`,
        '--panel-accent': color,
        background: 'rgba(5,12,31,0.87)',
        backdropFilter: 'blur(16px)',
        borderColor: `${color}70`,
        boxShadow: `0 0 24px ${color}35, inset 0 0 12px ${color}15`,
      }}
    >
      <header
        className="flex shrink-0 select-none items-start gap-3 border-b border-slate-400/20 px-5 py-4 min-[900px]:cursor-grab sm:px-7"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onLostPointerCapture={() => { drag.current = null }}
      >
        {isRoot && image && (
          <button
            type="button"
            onClick={() => setActiveModal('image')}
            aria-label={`Ampliar foto de ${node.name}`}
            className="size-14 shrink-0 cursor-zoom-in overflow-hidden rounded-full border border-sky-400/40 hover:border-sky-300"
          >
            <img src={image} alt="" className="size-full object-cover object-top" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h2 id="node-title" className="text-xl font-semibold leading-tight text-slate-100 sm:text-2xl">
            {node.name}
          </h2>
          {(node.status || isRoot) && (
            <p className="mt-1 text-sm" style={{ color: node.status === 'En producción' ? '#6ee7b7' : color }}>
              {node.status ?? 'Desarrollo full stack e IA aplicada'}
            </p>
          )}
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className="flex size-11 shrink-0 items-center justify-center rounded-md border border-slate-400/25 text-slate-300 hover:text-white"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <div className="min-h-0 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7" style={{ scrollbarColor: `${color}60 transparent` }}>
        {node.icon && (
          <img src={assetUrl(node.icon)} alt="" className="float-right ml-4 size-10 object-contain" />
        )}

        <p className="text-base leading-relaxed text-slate-300">{node.desc}</p>
        {node.contribution && (
          <p className="text-sm leading-relaxed text-slate-300">
            <strong className="mr-2 text-slate-100">Aporte</strong>{node.contribution}
          </p>
        )}

        {(links.length > 0 || showEmailForm) && (
          <div className="flex flex-wrap gap-2.5">
            {showEmailForm && (
              <LinkButton label="Formulario de contacto" type="email" primary onClick={() => setActiveModal('email')} />
            )}
            {links.map(renderLink)}
          </div>
        )}

        {node.tech?.length > 0 && (
          <ul aria-label="Tecnologías del proyecto" className="flex flex-wrap gap-2">
            {node.tech.map(technology => (
              <li key={technology} className="rounded px-2.5 py-1 text-sm" style={{ color, background: `${color}18` }}>
                {technology}
              </li>
            ))}
          </ul>
        )}

        {isProject && image && (
          <button
            type="button"
            onClick={() => setActiveModal('image')}
            aria-label={`Ampliar captura de ${node.name}`}
            className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-slate-400/25 bg-black/30 hover:opacity-90"
          >
            <img src={image} alt={imageAlt} loading="lazy" className="max-h-[280px] w-full object-contain" />
          </button>
        )}

        {node.highlights?.length > 0 && (
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-300">
            {node.highlights.map(item => <li key={item}>{item}</li>)}
          </ul>
        )}

        {node.id === 'info_spotify' && <RandomAlbumCard color={color} profileUrl={node.profile} />}
      </div>

      {activeModal === 'image' && <ImageLightbox onClose={hideModal} color={color} src={image} alt={imageAlt} />}
      {activeModal === 'email' && <EmailComposeCard onClose={hideModal} color={color} />}
      {activeModal?.embedUrl && <LinkPreviewCard onClose={hideModal} color={color} {...activeModal} />}
    </section>
  )
}
