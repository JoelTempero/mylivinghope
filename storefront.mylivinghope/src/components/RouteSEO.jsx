import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Router-level SEO: the canonical URL and the robots tag for the current route.
// Titles and descriptions stay with the pages (usePageMeta in lib/seo.js), so
// each thing has one owner.
const BASE_URL = 'https://mylivinghope.org.nz'

// Personal, transient pages: real URLs, but never worth indexing.
const NOINDEX = ['/cart', '/checkout/success', '/checkout/cancel']

// Everything a visitor can legitimately land on. Anything else is a stray URL:
// this SPA answers every path with the same shell, so without a robots tag a
// typo'd URL would look like another copy of the homepage.
const INDEXABLE = ['/', '/shop', '/about', '/privacy', '/terms']
const PRODUCT_PATH = /^\/shop\/[^/]+$/

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setRobots(content) {
  let el = document.head.querySelector('meta[name="robots"]')
  if (!content) {
    if (el) el.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute('name', 'robots')
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function removeCanonical() {
  const el = document.head.querySelector('link[rel="canonical"]')
  if (el) el.remove()
}

export default function RouteSEO() {
  const { pathname } = useLocation()

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/'

    if (NOINDEX.includes(path)) {
      setRobots('noindex, follow')
      removeCanonical()
      return
    }

    if (INDEXABLE.includes(path) || PRODUCT_PATH.test(path)) {
      setRobots(null)
      const canonical = BASE_URL + (path === '/' ? '/' : path)
      setCanonical(canonical)
      let og = document.head.querySelector('meta[property="og:url"]')
      if (!og) {
        og = document.createElement('meta')
        og.setAttribute('property', 'og:url')
        document.head.appendChild(og)
      }
      og.setAttribute('content', canonical)
      return
    }

    setRobots('noindex')
    removeCanonical()
  }, [pathname])

  return null
}
