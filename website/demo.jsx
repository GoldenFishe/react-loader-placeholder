import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import Placeholder from 'react-loader-placeholder'

const tracks = [
  ['Burnt Sienna', 'Mira Vale', '3:42', 'sunset', 'Golden sun setting over red and purple hills'],
  ['Still Water', 'Northline', '4:18', 'lake', 'Turquoise mountain lake framed by pine trees'],
  ['After Midnight', 'June & Orion', '2:56', 'orbit', 'Ringed purple planet in a starry sky'],
]

const backgrounds = {
  Default: undefined,
  Violet: 'linear-gradient(105deg, #8055ef, #d9c7ff, #7146de)',
  Sunset: 'linear-gradient(115deg, #ed467c, #ffc174, #ef5a86)',
  Ocean: 'linear-gradient(110deg, #007dad, #54dbc9, #077cb7)',
  Solid: '#c6cbda',
}

function Switch({ label, checked, onChange, disabled = false }) {
  return (
    <button
      className="switch"
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      disabled={disabled}
    >
      {label}
      <span aria-hidden="true" />
    </button>
  )
}

function Track({ track, index }) {
  const [title, artist, time, cover, alt] = track
  const [liked, setLiked] = useState(index === 0)
  return (
    <div className="track">
      <img src={`./${cover}.svg`} width="60" height="60" alt={alt} />
      <div className="track-info">
        <strong data-react-loader-placeholder>{title}</strong>
        <span data-react-loader-placeholder>{artist}</span>
      </div>
      <div className="audio" aria-hidden="true">
        {Array.from({ length: 29 }, (_, i) => (
          <i
            key={i}
            style={{ height: 5 + 26 * Math.abs(Math.sin(i * 0.31 + index) * Math.cos(i * 2.7 + index)) }}
          />
        ))}
      </div>
      <span className="duration" data-react-loader-placeholder>
        {time}
      </span>
      <button
        className="heart"
        aria-label={`Favorite track ${index + 1}`}
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
      >
        <svg viewBox="0 0 24 24">
          <path d="M12 21 3.7 13C-3.4 5.7 6.8-1 12 6.2 17.2-1 27.4 5.7 20.3 13Z" />
        </svg>
      </button>
    </div>
  )
}

function Playground() {
  const [loading, setLoading] = useState(true)
  const [theme, setTheme] = useState('Default')
  const [custom, setCustom] = useState('#ec4981')
  const [motion, setMotion] = useState(true)
  const solid = theme === 'Solid' || theme === 'Custom'
  const color = theme === 'Custom' ? custom : backgrounds[theme]
  const animate = motion && !solid
  const options = [color && `color="${color}"`, !animate && 'disableAnimation'].filter(Boolean)

  return (
    <div className="stage">
      {createPortal(
        options.map((option) => '\n      ' + option).join(''),
        document.getElementById('options'),
      )}
      <div className="player">
        <div className="player-header">
          <div className="equalizer" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          On repeat
          <Switch label="Loading" checked={loading} onChange={setLoading} />
        </div>
        <div aria-busy={loading}>
          <Placeholder loading={loading} color={color} disableAnimation={!animate}>
            {tracks.map((track, i) => (
              <Track key={track[3]} track={track} index={i} />
            ))}
          </Placeholder>
        </div>
      </div>
      <div className="controls">
        <div className="palette" role="group" aria-label="Placeholder background">
          {Object.entries(backgrounds).map(([name, value]) => (
            <button
              title={name}
              key={name}
              aria-label={name}
              aria-pressed={theme === name}
              onClick={() => {
                setTheme(name)
                setLoading(true)
              }}
            >
              <span style={{ background: value }} />
            </button>
          ))}
          <label
            className="picker"
            title="Custom color"
            style={{ backgroundColor: theme === 'Custom' ? custom : undefined }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 7l7 7m-5-5 6-6a2.15 2.15 0 0 1 3 3l-6 6m-4-4-8 8-1 6 6-1 8-8" />
            </svg>
            <input
              aria-label="Custom color"
              type="color"
              value={custom}
              onChange={(event) => {
                setCustom(event.target.value)
                setTheme('Custom')
                setLoading(true)
              }}
            />
          </label>
        </div>
        <Switch
          label="Motion"
          checked={animate}
          disabled={solid}
          onChange={(next) => {
            setMotion(next)
            setLoading(true)
          }}
        />
        <small>Reduced motion</small>
      </div>
      <span className="sr-only" role="status">
        {loading ? theme + ' placeholder' : 'Tracks loaded'}
      </span>
    </div>
  )
}

createRoot(document.getElementById('demo')).render(<Playground />)

const notice = document.getElementById('notice')
let timer
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy)
    try {
      await navigator.clipboard.writeText(source.textContent)
      notice.textContent = button.dataset.copy === 'install' ? 'Install command copied' : 'JSX copied'
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(source)
      notice.textContent = 'Text selected. Use your copy shortcut.'
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      notice.textContent = ''
    }, 2400)
  })
}
