import React, { useState } from 'react'
import Placeholder from 'react-loader-placeholder'

export default function AlbumCard({ loading = false }) {
  const [pending, setPending] = useState(false)
  const cover = 'https://goldenfishe.github.io/react-loader-placeholder/sunset.svg'

  return (
    <article aria-busy={loading || pending}>
      <Placeholder loading={pending} color="#e6dff9">
        <div data-react-loader-placeholder
          style={{ aspectRatio: '5 / 2', overflow: 'hidden', borderRadius: 12 }}>
          <img src={cover} alt="Sunset over red hills"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <Placeholder loading={loading}>
          <h3 data-react-loader-placeholder style={{ margin: '16px 0 8px' }}>
            Burnt Sienna
          </h3>
          <div data-react-loader-placeholder style={{ width: '75%' }}>
            Mira Vale · 12 tracks
          </div>
        </Placeholder>
      </Placeholder>
      <button type="button" aria-pressed={pending}
        style={{ marginTop: 20 }} onClick={() => setPending(!pending)}>
        {pending ? 'Show artwork' : 'Load artwork separately'}
      </button>
    </article>
  )
}
