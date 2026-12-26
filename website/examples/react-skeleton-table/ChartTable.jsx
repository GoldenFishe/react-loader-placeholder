import React, { useState } from 'react'
import Placeholder from 'react-loader-placeholder'

const tracks = [
  { title: 'Still Water', plays: 9140 },
  { title: 'Burnt Sienna', plays: 6320 },
  { title: 'After Midnight', plays: 4280 },
]

export default function ChartTable({ loading = false }) {
  const [ascending, setAscending] = useState(false)
  const rows = ascending ? [...tracks].reverse() : tracks
  return (
    <Placeholder loading={loading}>
      <table aria-busy={loading} style={{ width: '100%', tableLayout: 'fixed' }}>
        <caption style={{ textAlign: 'left', marginBottom: 16 }}>Weekly plays</caption>
        <thead>
          <tr>
            <th scope="col" style={{ width: '58%', textAlign: 'left' }}>Track</th>
            <th scope="col" aria-sort={ascending ? 'ascending' : 'descending'}>
              <button type="button" onClick={() => setAscending(!ascending)}>
                Plays {ascending ? '↑' : '↓'}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.title}>
              <td><div data-react-loader-placeholder>{row.title}</div></td>
              <td style={{ textAlign: 'right' }}>
                <div data-react-loader-placeholder>
                  {row.plays.toLocaleString('en-US')}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Placeholder>
  )
}
