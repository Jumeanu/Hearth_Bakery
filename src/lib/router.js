import { useEffect, useState } from 'react'

// Tiny hash router — keeps the SPA deployable as static files anywhere.
export function parse(hash = window.location.hash) {
  const path = hash.replace(/^#/, '') || '/'
  const [, a = '', b = ''] = path.split('/')
  if (a === 'create' && b) return { view: 'create', type: b }
  if (a === 'checkout') return { view: 'checkout' }
  if (a === 'lab') return { view: 'lab' }
  if (a === 'orders') return { view: 'orders', id: b || null }
  if (a === 'admin') return { view: 'admin', tab: b || 'orders' }
  return { view: 'home', section: a || null }
}

export function useRoute() {
  const [route, setRoute] = useState(() => parse())
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function go(path) {
  const target = '#' + path
  if (window.location.hash === target) return
  window.location.hash = path
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
