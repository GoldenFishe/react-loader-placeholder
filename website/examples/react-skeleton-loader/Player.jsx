import React, { useState } from 'react'
import Placeholder from 'react-loader-placeholder'

export default function Player({ loading = false }) {
  const [saved, setSaved] = useState(false)
  const cover = 'https://goldenfishe.github.io/react-loader-placeholder/orbit.svg'

  return (
    <section aria-busy={loading}>
      <img src={cover} alt="Purple planet and rings" width="92" height="92"
        style={{ borderRadius: 16 }} />
      <p style={{ margin: '12px 0', color: '#65559a' }}>Now playing</p>
      <Placeholder loading={loading}>
        <strong data-react-loader-placeholder
          style={{ display: 'block', fontSize: 24, maxWidth: '12em' }}>
          After Midnight
        </strong>
        <div data-react-loader-placeholder style={{ marginTop: 8, width: '8em' }}>
          June &amp; Orion
        </div>
        <button type="button" aria-pressed={saved}
          style={{ marginTop: 22 }} onClick={() => setSaved(!saved)}>
          {saved ? '♥ Saved' : '♡ Save track'}
        </button>
      </Placeholder>
    </section>
  )
}
