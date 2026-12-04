import { useEffect } from 'react'

let locks = 0
let restorePage: (() => void) | null = null

function lockPageScroll() {
  if (locks++ === 0) {
    const page = document.documentElement
    const body = document.body
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    const previous = {
      pageOverflow: page.style.overflow,
      bodyOverflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
    }

    page.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = `-${scrollX}px`
    body.style.width = '100%'

    restorePage = () => {
      page.style.overflow = previous.pageOverflow
      body.style.overflow = previous.bodyOverflow
      body.style.position = previous.position
      body.style.top = previous.top
      body.style.left = previous.left
      body.style.width = previous.width
      if (window.scrollX !== scrollX || window.scrollY !== scrollY) window.scrollTo(scrollX, scrollY)
    }
  }

  return () => {
    locks--
    if (locks === 0) {
      restorePage?.()
      restorePage = null
    }
  }
}

/** Keep the page still while a dialog is mounted; stacked dialogs share one lock. */
export function usePageScrollLock(active: boolean) {
  useEffect(() => active ? lockPageScroll() : undefined, [active])
}
