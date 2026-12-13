import { useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { GlassButton } from './vendor/glass-button'
import { GlassLayer } from './vendor/glass-layer'

const preference = matchMedia('(prefers-contrast: more), (forced-colors: active), (prefers-reduced-transparency: reduce)')
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-liquid-control]'))
const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-liquid-link]'))

function NativeButtonGlass({ button }: { button: HTMLButtonElement }) {
  useLayoutEffect(() => {
    const layer = button.querySelector(':scope > canvas')
    if (layer) button.prepend(layer)
    button.dataset.glassHost = ''
    return () => { delete button.dataset.glassHost }
  }, [button])

  // These existing buttons keep their event handlers, focus, IDs and accessible names.
  return createPortal(<GlassLayer material="tinted" pull={false} swell={button.dataset.liquidSwell !== "off"} />, button)
}

function LinkGlass({ source }: { source: HTMLAnchorElement }) {
  return (
    <GlassButton asChild size="lg" pull={false} material={source.classList.contains('hero-pill-primary') ? 'tinted' : 'clear'} className="game-glass-link">
      <a className={source.className} href={source.getAttribute('href')!}>{source.textContent}</a>
    </GlassButton>
  )
}

const portalRoot = document.createElement('div')
portalRoot.hidden = true
document.body.append(portalRoot)
const root = createRoot(portalRoot)
const linkTargets = links.map(source => {
  const target = document.createElement('span')
  target.className = 'game-glass-link-mount'
  source.after(target)
  return { source, target }
})

let slowGlass = false
function render() {
  const enabled = !preference.matches && !slowGlass
  root.render(enabled ? <>
    {buttons.filter(button => !button.disabled).map(button => <NativeButtonGlass key={button.id} button={button} />)}
    {linkTargets.filter(({ source }) => source !== document.activeElement).map(({ source, target }) =>
      createPortal(<LinkGlass source={source} />, target, source.getAttribute('href')!)
    )}
  </> : null)
}
const states = new MutationObserver(render)
for (const button of buttons) states.observe(button, { attributes: true, attributeFilter: ['disabled'] })
for (const source of links) source.addEventListener('blur', render)
preference.addEventListener('change', render)
render()

// Software WebGL can stall the whole page while the chat opens. Take one short
// sample per opening and release the optional lenses after four stalls over 67 ms.
// The underlying controls, focus and CSS presentation are independent of React.
const chat = document.getElementById('toniPanel')
if (chat) {
  let frame = 0
  function measureOpening() {
    cancelAnimationFrame(frame)
    if (slowGlass || preference.matches || document.hidden || chat?.hidden) return
    let previous = performance.now()
    let count = 0
    let slow = 0
    function sample(now: number) {
      if (document.hidden || chat?.hidden || preference.matches) return
      if (now - previous > 1000 / 15) slow++
      previous = now
      if (slow >= 4 && document.querySelector('[data-glass-ready]')) {
        slowGlass = true
        document.documentElement.dataset.glassPerformance = 'fallback'
        render()
      } else if (++count < 60) {
        frame = requestAnimationFrame(sample)
      }
    }
    frame = requestAnimationFrame(sample)
  }
  new MutationObserver(measureOpening).observe(chat, { attributeFilter: ['hidden'] })
  document.addEventListener('visibilitychange', () => cancelAnimationFrame(frame))
}
