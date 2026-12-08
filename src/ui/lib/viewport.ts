/**
 * Mobile browsers put the on-screen keyboard over the page without changing
 * `window.innerHeight` (iOS) or with a delayed layout resize (Android), which
 * leaves bottom-anchored UI hidden behind it. The visual viewport reports the
 * real usable area, so publish the gap as a CSS variable the chat UI can use.
 *
 * The visual viewport also shrinks by the height of the browser's own address
 * bar, which is not a keyboard and must not push the chat bar around, so the
 * inset is measured against the largest height seen since the last rotation.
 */
const INSET_VAR = '--oh-keyboard-inset'

let installed = false
let tallest = 0

function apply() {
  const viewport = window.visualViewport

  if (!viewport) {
    document.documentElement.style.setProperty(INSET_VAR, '0px')
    return
  }

  if (viewport.height > tallest) tallest = viewport.height

  const inset = Math.max(0, tallest - viewport.height - viewport.offsetTop)
  document.documentElement.style.setProperty(INSET_VAR, `${Math.round(inset)}px`)
}

function resetBaseline() {
  tallest = window.visualViewport ? window.visualViewport.height : 0
  apply()
}

export function installViewportTracking() {
  if (installed) return
  installed = true

  resetBaseline()

  window.addEventListener('resize', apply, { passive: true })
  window.addEventListener('orientationchange', () => setTimeout(resetBaseline, 150))

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', apply, { passive: true })
    window.visualViewport.addEventListener('scroll', apply, { passive: true })
  }
}
