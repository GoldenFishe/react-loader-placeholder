import React, { useState } from 'react'
import Placeholder, { type ReactLoaderPlaceholderProps } from 'react-loader-placeholder'

type Stats = { plays: number; saves: number }
type PreviewProps = { loading?: boolean }
type StyleProps = Pick<ReactLoaderPlaceholderProps, 'color' | 'disableAnimation'>

function Metrics({ data, ...style }: StyleProps & { data: Stats | null }) {
  const pending = data === null
  return (
    <Placeholder loading={pending} {...style}>
      <dl aria-busy={pending} style={{ display: 'flex', gap: 24 }}>
        {(['plays', 'saves'] as const).map(key => (
          <div key={key} style={{ flex: 1 }}>
            <dt style={{ textTransform: 'capitalize' }}>{key}</dt>
            <dd data-react-loader-placeholder
              style={{ margin: '8px 0', minHeight: '1.5em', fontSize: 24 }}>
              {data?.[key].toLocaleString('en-US')}
            </dd>
          </div>
        ))}
      </dl>
    </Placeholder>
  )
}

export default function StatsPanel({ loading = false }: PreviewProps) {
  const [empty, setEmpty] = useState(false)
  const stats: Stats = empty ? { plays: 0, saves: 0 } : { plays: 9140, saves: 328 }
  return (
    <section>
      <h3>Track insights</h3>
      <Metrics data={loading ? null : stats} color="#d9caff" disableAnimation />
      <button type="button" onClick={() => setEmpty(!empty)}>
        {empty ? 'Use sample data' : 'Use zero values'}
      </button>
    </section>
  )
}
