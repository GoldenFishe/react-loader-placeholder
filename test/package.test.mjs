import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement as h, useState } from 'react'
import { createRoot } from 'react-dom/client'

const require = createRequire(import.meta.url)

for (const [format, load] of [
  ['ESM', () => import('react-loader-placeholder')],
  ['CommonJS', () => require('react-loader-placeholder')],
]) {
  test(format + ' preserves child state and updates the overlay', async t => {
    const dom = new JSDOM('<main></main>')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    globalThis.window = dom.window
    globalThis.document = window.document
    const host = document.querySelector('main')
    const root = createRoot(host)
    t.after(async () => {
      await act(() => root.unmount())
      delete globalThis.IS_REACT_ACT_ENVIRONMENT
      dom.window.close()
      delete globalThis.document
      delete globalThis.window
    })

    const { default: Placeholder } = await load()
    const rules = Array.from(document.styleSheets[0].cssRules)
    const layer = rules.find(rule => rule.name === 'react-loader-placeholder')
    assert.ok(layer, 'Missing placeholder cascade layer')
    const overlayRules = element => Array.from(layer.cssRules).filter(({ selectorText }) =>
      selectorText.endsWith('::after') && element.matches(selectorText.replace(/::after$/, ''))
    )
    function Counter() {
      const [count, setCount] = useState(0)
      return h('button', {
        'data-react-loader-placeholder': true,
        onClick: () => setCount(n => n + 1),
      }, count)
    }
    const child = h(Counter)
    const render = props => act(() => root.render(h(Placeholder, props, child)))
    await render({ loading: false, color: 'red' })
    const button = host.querySelector('button')
    await act(() => button.click())
    await render({ loading: true, className: 'card', color: 'red', style: { width: 80 } })
    const wrapper = host.firstElementChild
    assert.equal(wrapper.tagName, 'DIV')
    assert.ok(wrapper.classList.contains('card'))
    assert.equal(wrapper.style.width, '80px')
    assert.equal(wrapper.style.getPropertyValue('--react-loader-placeholder-background'), 'red')
    assert.equal(wrapper.firstElementChild, button)
    assert.equal(button.textContent, '1')
    const overlay = overlayRules(button).at(-1).style
    assert.equal(overlay.content, 'var(--rlp-content)')
    assert.equal(overlay.animation, 'var(--rlp-animation)')
    const animation = () => window.getComputedStyle(wrapper).getPropertyValue('--rlp-animation')
    const keyframes = rules.find(rule =>
      rule instanceof window.CSSKeyframesRule && animation().split(/\s+/).includes(rule.name)
    )
    assert.ok(keyframes?.cssRules.length, 'Missing gradient keyframes')
    assert.equal(overlay.visibility, 'visible')
    assert.equal(overlay.pointerEvents, 'none')
    assert.ok(!button.hasAttribute('inert'))
    // Synthetic events let us check delegation independently of CSS hit testing.
    for (const type of ['keydown', 'beforeinput', 'paste']) {
      const received = t.mock.fn()
      host.addEventListener(type, received, { once: true })
      const event = new window.Event(type, { bubbles: true, cancelable: true })
      assert.equal(button.dispatchEvent(event), true)
      assert.equal(received.mock.callCount(), 1)
    }
    // jsdom loses unresolved background shorthands when background-size is set.
    assert.match(document.head.querySelector('style').textContent, /var\(\s*--react-loader-placeholder-background\s*\)/)
    assert.equal(wrapper.style.getPropertyValue('--background'), '')
    await render({ loading: true, color: 'blue' })
    assert.equal(wrapper.style.getPropertyValue('--react-loader-placeholder-background'), 'blue')
    await render({ loading: true, disableAnimation: true, className: 'card wide' })
    assert.equal(wrapper.style.getPropertyValue('--react-loader-placeholder-background'), '')
    assert.ok(wrapper.matches('.card.wide'))
    assert.equal(animation(), 'none')
    await render({ loading: false, className: 'card', style: { width: 80 } })
    assert.equal(host.querySelector('button'), button)
    assert.equal(button.textContent, '1')
    assert.equal(wrapper.className, '')
    assert.equal(wrapper.style.width, '')
    assert.equal(wrapper.style.display, 'contents')
    assert.ok(!button.hasAttribute('inert'))
    assert.equal(overlayRules(button).length, 0)
    await render({ loading: true, color: 'green' })
    assert.equal(wrapper.style.display, '')
    assert.equal(wrapper.style.getPropertyValue('--react-loader-placeholder-background'), 'green')
    assert.equal(overlayRules(button).length, 1)
  })
}
