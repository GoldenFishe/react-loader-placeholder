import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './copy.js'
import './stackblitz.js'

function Preview({ Example }) {
  const [loading, setLoading] = useState(true)
  return (
    <div className="stage">
      <div className="player">
        <div className="player-header">
          <div className="equalizer" aria-hidden="true"><i/><i/><i/><i/><i/></div>
          Live preview
          <button className="switch" role="switch" aria-checked={loading}
            onClick={() => setLoading(!loading)}>
            Loading<span aria-hidden="true" />
          </button>
        </div>
        <Example loading={loading} />
      </div>
    </div>
  )
}

export function mount(Example) {
  createRoot(document.getElementById('demo')).render(<Preview Example={Example} />)
}
