import React, { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'
import Placeholder from '../dist/index.js'

const host = document.getElementById('app')
let root

function Counter() {
  const [count, setCount] = useState(0)
  return <button data-react-loader-placeholder="true" onClick={() => setCount(n => n + 1)}>{count}</button>
}

function Example({ scenario, marked = true, inner, ...props }) {
  switch (scenario) {
    case 'ssr':
      return <Placeholder {...props}>
        <span data-react-loader-placeholder="true" ref={node => {
          if (node) host.dataset.reused = String(node === original)
        }}>SSR</span>
      </Placeholder>
    case 'empty':
      return <Placeholder {...props}>{null}</Placeholder>
    case 'state':
      return <Placeholder {...props}><Counter /><input aria-label="Draft" /></Placeholder>
    case 'siblings':
      return <>
        <Placeholder {...props}><div id="first" data-react-loader-placeholder="true">A</div></Placeholder>
        <Placeholder {...inner}><div id="second" data-react-loader-placeholder="true">B</div></Placeholder>
      </>
    case 'nested':
      return <Placeholder {...props}>
        <div id="first" data-react-loader-placeholder="true">A</div>
        <Placeholder {...inner}><div id="second" data-react-loader-placeholder="true">B</div></Placeholder>
      </Placeholder>
    case 'layout':
      return <Placeholder {...props}>
        <div className="item">A</div>
        <div className="item" id="second" data-react-loader-placeholder="true">B</div>
      </Placeholder>
    default:
      return <Placeholder {...props}>
        <section><div id="target" className="positioned" data-react-loader-placeholder={marked}>Title</div></section>
        <div id="other" data-react-loader-placeholder="true">Another</div>
        <div id="off" data-react-loader-placeholder="false">Off</div>
        <div id="plain">Plain</div>
      </Placeholder>
  }
}

window.renderExample = props => {
  root ??= createRoot(host)
  flushSync(() => root.render(<Example {...props} />))
}

let original
window.hydrateExample = (markup, props) => {
  host.innerHTML = markup
  original = host.querySelector('span')
  root = hydrateRoot(host, <Example scenario="ssr" {...props} />,
    { onRecoverableError: error => console.error(error.message) }
  )
}

window.loadCommonJS = () => import('../dist/index.cjs').then(module => typeof module.default.default)
