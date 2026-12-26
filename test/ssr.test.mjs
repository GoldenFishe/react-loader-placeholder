import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'
import Placeholder from 'react-loader-placeholder'

const require = createRequire(import.meta.url)

test('server rendering includes the requested color without layout effects', t => {
  const errors = t.mock.method(console, 'error')
  for (const Component of [Placeholder, require('react-loader-placeholder').default]) {
    const render = loading => renderToString(h(Component, { loading, color: 'red' }, 'Text'))
    assert.match(render(true), /--react-loader-placeholder-background:red/)
    assert.doesNotMatch(render(false), /--react-loader-placeholder-background/)
  }
  assert.equal(errors.mock.callCount(), 0)
})

test('SSR preserves content and escapes text, class names and CSS values', () => {
  for (const Component of [Placeholder, require('react-loader-placeholder').default]) {
    const props = {
      loading: true,
      className: 'card" title="other',
      color: 'url("image.png")',
      style: Object.freeze({ width: 120 }),
    }
    const markup = renderToString(h(Component, props, '<b>Text</b>'))
    assert.match(markup, /&lt;b&gt;Text&lt;\/b&gt;/)
    assert.match(markup, /width:120px/)
    assert.match(markup, /url\(&quot;image.png&quot;\)/)
    assert.doesNotMatch(markup, / title="other/)
    assert.deepEqual(props.style, { width: 120 })
  }
})
