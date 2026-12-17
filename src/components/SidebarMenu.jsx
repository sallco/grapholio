import { useEffect, useRef } from 'react'
import graphData from '../data.json'

const SECTIONS = [
  { id: 'branch_projects', label: 'Proyectos', color: '#f472b6' },
  { id: 'branch_profile', label: 'Perfil', color: '#34d399' },
  { id: 'branch_tech', label: 'Tecnologías', color: '#fb923c' },
]

const nodesById = new Map(graphData.nodes.map(node => [node.id, node]))
const childrenById = new Map()
for (const { source, target } of graphData.links) {
  const children = childrenById.get(source) ?? []
  children.push(nodesById.get(target))
  childrenById.set(source, children)
}

function NodeButton({ node, label = node.name, onSelect, selectedId }) {
  return (
    <button
      id={`menu-${node.id}`}
      type="button"
      aria-current={node.id === selectedId ? 'true' : undefined}
      className="menu-node-button"
      onClick={event => onSelect(node, event.currentTarget)}
    >
      {label}
    </button>
  )
}

function NodeList({ nodes, ...buttonProps }) {
  return (
    <ul className="menu-node-list">
      {nodes.map(node => (
        <li key={node.id}><NodeButton node={node} {...buttonProps} /></li>
      ))}
    </ul>
  )
}

function MenuSection({ section, ...buttonProps }) {
  const { id, label, color } = section
  const node = nodesById.get(id)
  const children = childrenById.get(id) ?? []

  // Use the same relationships as the graph so category and branch cards are reachable here.
  const groups = id === 'branch_projects'
    ? [
        { label: 'Destacados', nodes: children.filter(project => project.featured) },
        { label: 'Complementarios', nodes: children.filter(project => !project.featured) },
      ]
    : id === 'branch_tech'
      ? children.map(category => ({
          label: category.name,
          node: category,
          nodes: childrenById.get(category.id) ?? [],
        }))
      : [{ nodes: [nodesById.get('root'), ...children] }]

  return (
    <section className="menu-section" aria-labelledby={`menu-${id}`} style={{ '--menu-accent': color }}>
      <h2 className="menu-section-title">
        <NodeButton node={node} label={label} {...buttonProps} />
      </h2>
      {groups.map(group => (
        <div key={group.label ?? id} className="menu-subsection">
          {group.node ? (
            <h3 className="menu-category">
              <NodeButton node={group.node} {...buttonProps} />
            </h3>
          ) : group.label && <h3 className="menu-group-label">{group.label}</h3>}
          <NodeList nodes={group.nodes} {...buttonProps} />
        </div>
      ))}
    </section>
  )
}

export default function SidebarMenu({ isOpen, onToggle, onClose, toggleRef, selectedId, onSelectNode }) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (!isOpen || selectedId) return
    const onKey = event => {
      if (event.key === 'Escape') {
        onClose()
        toggleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose, selectedId, toggleRef])

  const jumpToSection = id => {
    const heading = document.getElementById(`menu-${id}`)
    const scroller = scrollRef.current
    if (!heading || !scroller) return
    heading.focus({ preventScroll: true })
    scroller.scrollTo({
      top: scroller.scrollTop + heading.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 10,
      behavior: 'instant',
    })
  }

  const scrollListWithKeyboard = event => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return

    const scroller = event.currentTarget
    const distance = {
      ArrowDown: 44,
      ArrowUp: -44,
      PageDown: scroller.clientHeight - 24,
      PageUp: 24 - scroller.clientHeight,
      Home: -scroller.scrollTop,
      End: scroller.scrollHeight - scroller.scrollTop,
    }[event.key]
    if (typeof distance !== 'number') return

    event.preventDefault()
    scroller.scrollBy({ top: distance, behavior: 'instant' })
  }

  return (
    <div data-sidebarmenu className="portfolio-navigation">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="portfolio-menu"
        onClick={onToggle}
        className="portfolio-menu-toggle"
      >
        <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Explorar portafolio
      </button>

      <nav id="portfolio-menu" aria-label="Menú del portafolio" hidden={!isOpen} className="portfolio-menu">
        <div className="menu-shortcuts">
          {SECTIONS.map(section => (
            <button
              key={section.id}
              type="button"
              aria-label={`Ir a ${section.label.toLowerCase()}`}
              style={{ '--menu-accent': section.color }}
              onClick={() => jumpToSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </div>
        <div
          ref={scrollRef}
          tabIndex={0}
          role="region"
          aria-label="Fichas del portafolio"
          className="menu-scroll"
          onKeyDown={scrollListWithKeyboard}
        >
          {SECTIONS.map(section => (
            <MenuSection key={section.id} section={section} onSelect={onSelectNode} selectedId={selectedId} />
          ))}
        </div>
      </nav>
    </div>
  )
}
