'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

const STORAGE_PREFIX = 'scroll-pos:'
const DEBUG = true // flip to false once confirmed working; remove entirely later

function keyFor(url: string) {
  return STORAGE_PREFIX + url
}

function log(...args: any[]) {
  if (DEBUG) console.log('[ScrollRestore]', ...args)
}

// Briefly highlight the element the user came back to, so it's
// visually obvious that "yeh wahi product hai" — not just scrolled
// near it, but pointed straight at it.
function flashHighlight(linkEl: HTMLElement) {
  const target = (linkEl.closest('[data-scroll-card]') as HTMLElement) || linkEl

  const prevTransition = target.style.transition
  const prevBoxShadow = target.style.boxShadow
  const prevBorderRadius = target.style.borderRadius

  target.style.transition = 'box-shadow 0.35s ease-out'
  if (!target.style.borderRadius) target.style.borderRadius = '14px'

  const strong = '0 0 0 3px rgba(0,36,64,0.85), 0 0 24px 4px rgba(0,36,64,0.45)'
  const soft = '0 0 0 3px rgba(0,36,64,0.35), 0 0 10px 2px rgba(0,36,64,0.15)'

  let pulses = 0
  const maxPulses = 2
  const pulse = () => {
    pulses++
    target.style.boxShadow = pulses % 2 === 1 ? strong : soft
    if (pulses < maxPulses * 2) {
      setTimeout(pulse, 260)
    } else {
      setTimeout(() => {
        target.style.boxShadow = prevBoxShadow
        target.style.transition = prevTransition
        target.style.borderRadius = prevBorderRadius
      }, 260)
    }
  }
  pulse()
}

// Finds the target product/card element for a given href and lands the
// page on it (scroll + highlight). Waits for the element to actually
// exist in the DOM (via MutationObserver) since the destination page
// may still be fetching its data (e.g. a client-side category page
// hitting a slow API) — no arbitrary short timeout that gives up early.
function restoreScroll(url: string) {
  const raw = sessionStorage.getItem(keyFor(url))
  let targetY = 0
  let targetHref: string | null = null

  if (raw) {
    try {
      const parsed = JSON.parse(raw)
      targetY = typeof parsed.y === 'number' ? parsed.y : 0
      targetHref = parsed.href || null
    } catch {
      // legacy plain-number entries from before this update
      targetY = parseInt(raw, 10) || 0
    }
  }
  log('restoring', { key: keyFor(url), raw, targetY, targetHref })

  function findTarget(): HTMLElement | null {
    if (!targetHref) return null
    return document.querySelector(`a[href="${CSS.escape(targetHref)}"]`) as HTMLElement | null
  }

  function landOnElement(el: HTMLElement) {
    const rect = el.getBoundingClientRect()
    const absoluteY = rect.top + window.scrollY
    window.scrollTo(0, Math.max(absoluteY - 140, 0))
    flashHighlight(el)
  }

  // No href captured (e.g. entry came from periodic scroll-save, not a
  // click) — just settle on the plain Y position once height stabilizes.
  if (!targetHref) {
    window.scrollTo(0, targetY)
    let lastHeight = -1
    let stableCount = 0
    const poll = () => {
      window.scrollTo(0, targetY)
      const h = document.documentElement.scrollHeight
      if (h === lastHeight) stableCount++
      else { stableCount = 0; lastHeight = h }
      if (stableCount >= 4) return
      setTimeout(poll, 80)
    }
    setTimeout(poll, 80)
    return
  }

  let done = false
  let observer: MutationObserver | null = null
  let hardTimeout: ReturnType<typeof setTimeout> | null = null

  function finish() {
    if (done) return
    done = true
    if (observer) observer.disconnect()
    if (hardTimeout) clearTimeout(hardTimeout)
  }

  const immediate = findTarget()
  log('immediate lookup', { found: !!immediate })
  if (immediate) {
    landOnElement(immediate)
    // Images/content can still shift height right after landing —
    // re-land a few more times shortly after to correct for that.
    let reattempts = 0
    const reattempt = () => {
      reattempts++
      const el = findTarget()
      if (el) {
        const rect = el.getBoundingClientRect()
        const absoluteY = rect.top + window.scrollY
        window.scrollTo(0, Math.max(absoluteY - 140, 0))
      }
      if (reattempts < 6) setTimeout(reattempt, 150)
    }
    setTimeout(reattempt, 150)
    return
  }

  // Card isn't in the DOM yet — watch for it to appear, however long
  // the page's own fetch takes. Hard cap is just a safety net.
  observer = new MutationObserver(() => {
    const el = findTarget()
    if (el) {
      log('found via MutationObserver')
      landOnElement(el)
      finish()
    }
  })
  observer.observe(document.body, { childList: true, subtree: true })

  hardTimeout = setTimeout(() => {
    if (done) return
    const el = findTarget()
    log('hardTimeout hit', { foundLate: !!el })
    if (el) landOnElement(el)
    else window.scrollTo(0, targetY)
    finish()
  }, 10000)
}

/**
 * Drop this once in the root layout (wrapped in <Suspense>).
 * It works for EVERY page in the app — categories, products,
 * search, home, checkout, etc. No per-page code needed.
 */
export default function ScrollRestoration() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRun = useRef(true)
  const urlRef = useRef('')          // current page, kept in sync by React — used for storage keys
  const suppressPeriodicSave = useRef(false)
  const justPoppedRef = useRef(false)

  // IMPORTANT: this must NOT be updated from a React effect. Next.js's
  // own internal popstate listener (registered before our component
  // mounts) always runs first and synchronously re-renders — meaning
  // any ref updated inside a React effect is ALREADY updated to the
  // NEW route by the time our own popstate listener finally gets its
  // turn. Comparing against such a ref made every real back/forward
  // look like "nothing changed". So this ref is maintained ONLY by our
  // own code below (click handler + popstate handler), never by an
  // effect — that keeps it reliably one step behind, exactly what we
  // need to detect a genuine route change.
  const lastCommittedRouteRef = useRef('')

  useEffect(() => {
    lastCommittedRouteRef.current = window.location.pathname + window.location.search
  }, [])

  useEffect(() => {
    function onPopState() {
      const currentRoute = window.location.pathname + window.location.search
      const isRealPageChange = currentRoute !== lastCommittedRouteRef.current
      log('popstate', { currentRoute, lastCommitted: lastCommittedRouteRef.current, isRealPageChange })
      lastCommittedRouteRef.current = currentRoute
      if (isRealPageChange) {
        justPoppedRef.current = true
        restoreScroll(currentRoute)
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Turn off the browser's own native scroll restoration so it
  // doesn't fight with ours.
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  // Whenever the user clicks a link (e.g. a product card), capture that
  // exact element's position BEFORE navigating away.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as HTMLElement)?.closest('a')
      if (!link) return
      const href = link.getAttribute('href')
      if (!href || !href.startsWith('/')) return

      const rect = link.getBoundingClientRect()
      const absoluteY = rect.top + window.scrollY
      const targetY = Math.max(absoluteY - 140, 0)

      try {
        sessionStorage.setItem(
          keyFor(urlRef.current),
          JSON.stringify({ y: targetY, href })
        )
      } catch {}
      suppressPeriodicSave.current = true
      // Anticipate the destination so lastCommittedRouteRef stays
      // accurate the instant navigation completes — we can't wait for
      // React's effects to tell us (see the comment above them).
      lastCommittedRouteRef.current = href
      log('click captured', { page: urlRef.current, href, targetY })
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  // Continuously persist scroll position for the CURRENT url, and keep
  // urlRef pointing at whichever route we're actually on.
  useEffect(() => {
    const url = pathname + (searchParams?.toString() ? `?${searchParams.toString()}` : '')
    urlRef.current = url
    suppressPeriodicSave.current = false

    let ticking = false
    function saveScroll() {
      if (ticking || suppressPeriodicSave.current) return
      ticking = true
      requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(
            keyFor(urlRef.current),
            JSON.stringify({ y: window.scrollY, href: null })
          )
        } catch {}
        ticking = false
      })
    }

    window.addEventListener('scroll', saveScroll, { passive: true })
    return () => window.removeEventListener('scroll', saveScroll)
  }, [pathname, searchParams])

  // Handles genuine FORWARD navigation (scroll to top). Back/forward via
  // popstate is already fully handled above, directly in the listener —
  // this effect just needs to stay out of its way when that happened.
  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false
      return
    }

    if (justPoppedRef.current) {
      justPoppedRef.current = false
      log('route effect: skipping, already handled by popstate')
      return
    }

    log('route effect: forward nav, scrolling to top')
    window.scrollTo(0, 0)
  }, [pathname, searchParams])

  return null
}