import React, { useState } from 'react'
import Placeholder from 'react-loader-placeholder'

function Artwork({ src, alt, loading }) {
  const [status, setStatus] = useState('pending')
  const busy = loading || status === 'pending'

  return (
    <Placeholder loading={busy}>
      <div data-react-loader-placeholder aria-busy={busy}
        style={{ aspectRatio: '2 / 1', overflow: 'hidden', borderRadius: 12 }}>
        {status === 'error' ? (
          <p role="alert">Artwork unavailable</p>
        ) : (
          <img src={src} alt={alt}
            onLoad={() => setStatus('ready')}
            onError={() => setStatus('error')}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        )}
      </div>
    </Placeholder>
  )
}

export default function Cover({ loading = false }) {
  const [missing, setMissing] = useState(false)
  const src = missing ? 'data:image/png;base64,AA=='
    : 'https://goldenfishe.github.io/react-loader-placeholder/lake.svg'

  return (
    <section>
      <Artwork key={src} src={src} alt="Pines around a mountain lake"
        loading={loading && !missing} />
      <button type="button" style={{ marginTop: 18 }}
        onClick={() => setMissing(!missing)}>
        {missing ? 'Retry image' : 'Simulate image error'}
      </button>
    </section>
  )
}
