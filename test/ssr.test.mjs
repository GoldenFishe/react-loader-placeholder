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
