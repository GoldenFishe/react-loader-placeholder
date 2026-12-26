import sdk from '@stackblitz/sdk'
import { dependencies } from './package.json'

const button = document.getElementById('stackblitz')
const file = button.dataset.file
button.hidden = false
button.onclick = () => {
  sdk.openProject({
    title: document.querySelector('h1').textContent,
    template: 'node',
    files: {
      [file]: document.getElementById('snippet').textContent,
      'package.json': JSON.stringify({
        private: true,
        scripts: { dev: 'vite' },
        dependencies: {
          react: dependencies.react,
          'react-dom': dependencies['react-dom'],
          'react-loader-placeholder': dependencies['react-loader-placeholder'],
        },
        devDependencies: { vite: '^6.4.6' },
      }, null, 2),
      'index.html': `<!doctype html>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  body { max-width: 460px; margin: 32px auto; padding: 0 16px; font: 16px/1.5 system-ui }
  label { display: block; margin-bottom: 24px; accent-color: #6842ef }
  button { cursor: pointer; font: inherit }
  th, td { padding: 8px 0; text-align: left }
</style>
<div id="root"></div>
<script type="module" src="/main.jsx"></script>`,
      'main.jsx': `import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import Example from './${file}'

function App() {
  const [loading, setLoading] = useState(true)
  return (
    <>
      <label>
        <input type="checkbox" checked={loading}
          onChange={event => setLoading(event.target.checked)} /> Loading
      </label>
      <Example loading={loading} />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
`,
    },
  }, { openFile: file, newWindow: true })
}
