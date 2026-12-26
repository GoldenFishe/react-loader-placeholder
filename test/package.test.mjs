import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { act, createElement as h } from 'react'
import { createRoot } from 'react-dom/client'

const require = createRequire(import.meta.url)

for (const [format, load] of [
  ['ESM', () => import('react-loader-placeholder')],
  ['CommonJS', () => require('react-loader-placeholder')],
]) {
  test(format + ' preserves the 1.x wrapper contract and updates colors', async t => {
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
    const child = h('button', { 'data-react-loader-placeholder': true }, 'Title')
    const render = props => act(() => root.render(h(Placeholder, props, child)))
    await render({ loading: false, color: 'red', className: 'card' })
    assert.equal(host.firstElementChild.tagName, 'BUTTON')
    assert.equal(host.firstElementChild.className, '')

    await render({ loading: true, className: 'card', color: 'red', style: { width: 80 } })
    const wrapper = host.firstElementChild
    const button = wrapper.firstElementChild
    assert.equal(wrapper.tagName, 'DIV')
    assert.ok(wrapper.classList.contains('card'))
    assert.equal(wrapper.style.width, '80px')
    assert.equal(wrapper.style.getPropertyValue('--background'), 'red')
    assert.equal(button.textContent, 'Title')
    assert.ok(!button.hasAttribute('inert'))
    assert.equal(document.querySelectorAll('style').length, 1)

    for (const type of ['keydown', 'beforeinput', 'paste']) {
      const received = t.mock.fn()
      host.addEventListener(type, received, { once: true })
      assert.equal(button.dispatchEvent(new window.Event(type, { bubbles: true, cancelable: true })), true)
      assert.equal(received.mock.callCount(), 1)
    }

    await render({ loading: true, color: 'blue' })
    assert.equal(wrapper.style.getPropertyValue('--background'), 'blue')
    await render({ loading: true, disableAnimation: true, className: 'card wide' })
    assert.equal(wrapper.style.getPropertyValue('--background'), '')
    assert.ok(wrapper.matches('.card.wide'))
    assert.equal(wrapper.firstElementChild, button)
    await render({ loading: false, className: 'card', style: { width: 80 } })
    assert.equal(host.querySelector('.card'), null)
    assert.equal(host.firstElementChild.tagName, 'BUTTON')
    assert.equal(host.firstElementChild.style.width, '')
  })
}
