import React, { useState } from 'react'
import Placeholder from 'react-loader-placeholder'

const queue = ['Still Water', 'After Midnight', 'Burnt Sienna', 'Sunrise', 'Low Tide']

export default function Queue({ loading = false }) {
  const [count, setCount] = useState(3)
  const atEnd = count === queue.length
  return (
    <section aria-busy={loading}>
      <h3>Up next</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {queue.slice(0, count).map((title, i) => (
          <li key={title} style={{ display: 'flex', gap: 16, padding: '8px 0' }}>
            <span style={{ color: '#746a8c' }}>0{i + 1}</span>
            <Placeholder loading={loading && i === count - 1}>
              <strong data-react-loader-placeholder style={{ flex: 1 }}>
                {title}
              </strong>
            </Placeholder>
          </li>
        ))}
      </ul>
      <button type="button" onClick={() => setCount(atEnd ? 3 : count + 1)}>
        {atEnd ? 'Reset queue' : '+ Add track'}
      </button>
    </section>
  )
}
