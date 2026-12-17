import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import graphData from './data.json'
import NodePanel from './components/NodePanel'
import SidebarMenu from './components/SidebarMenu'
import WelcomeCard from './components/WelcomeCard'

const GraphViewer = lazy(() => import('./components/GraphViewer'))
class GraphBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function App() {
  const graphRef = useRef(null)
  const menuToggle = useRef(null)
  const openingButton = useRef(null)
  const returningFocus = useRef(false)
  const closeTimer = useRef(null)
  const [showWelcome, setShowWelcome] = useState(true)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [selectedNode, setSelectedNode] = useState(null)
  const [closing, setClosing] = useState(false)
  const [panelPos, setPanelPos] = useState(null)
  const [canRenderGraph] = useState(() => {
    try {
      return Boolean(document.createElement('canvas').getContext('webgl2'))
    } catch {
      return false
    }
  })

  useEffect(() => () => clearTimeout(closeTimer.current), [])
  useLayoutEffect(() => {
    if (selectedNode || !returningFocus.current) return
    const frame = requestAnimationFrame(() => {
      returningFocus.current = false
      const target = sidebarOpen && openingButton.current ? openingButton.current : menuToggle.current
      target?.focus()
    })
    return () => cancelAnimationFrame(frame)
  }, [selectedNode, sidebarOpen])

  const dismissWelcome = useCallback(() => setShowWelcome(false), [])
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  const selectNode = (node, trigger) => {
    clearTimeout(closeTimer.current)
    setClosing(false)
    openingButton.current = trigger ?? null
    const projected = graphRef.current?.project(node)
    setPanelPos(projected && Number.isFinite(projected.x) && Number.isFinite(projected.y) ? projected : null)
    setSelectedNode(node)
    dismissWelcome()
  }

  const closePanel = () => {
    if (closing) return

    const finish = () => {
      returningFocus.current = true
      if (openingButton.current) setSidebarOpen(true)
      setSelectedNode(null)
      setClosing(false)
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
    } else {
      setClosing(true)
      closeTimer.current = setTimeout(finish, 200)
    }
  }

  return (
    <main
      data-panel-open={selectedNode ? '' : undefined}
      className="relative h-dvh w-full overflow-hidden"
      onMouseDown={(event) => {
        if (selectedNode && !event.target.closest('[data-nodepanel], [data-sidebarmenu]')) closePanel()
      }}
    >
      <div
        className="portfolio-sidebar absolute z-40 pointer-events-none flex flex-col gap-4"
      >
        {showWelcome && <WelcomeCard onDismiss={dismissWelcome} />}
        <SidebarMenu
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen(open => !open)}
          onClose={closeSidebar}
          toggleRef={menuToggle}
          nodes={graphData.nodes}
          onSelectNode={selectNode}
        />
      </div>

      {canRenderGraph && (
        <GraphBoundary>
          <Suspense fallback={null}>
            <GraphViewer ref={graphRef} selectedId={selectedNode?.id} onSelectNode={node => selectNode(node)} />
          </Suspense>
        </GraphBoundary>
      )}

      {selectedNode && (
        <NodePanel
          key={selectedNode.id}
          node={selectedNode}
          pos={panelPos}
          menuOpen={sidebarOpen}
          isClosing={closing}
          onClose={closePanel}
        />
      )}
    </main>
  )
}
