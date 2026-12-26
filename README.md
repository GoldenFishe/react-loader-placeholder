# react-loader-placeholder

Show animated placeholders over selected elements while data loads. Works with React 18 and 19.

## Install

```sh
npm install react-loader-placeholder
```

## Usage

```tsx
import Placeholder from 'react-loader-placeholder'

export function Profile({ loading, name }: { loading: boolean; name?: string }) {
  return (
    <Placeholder loading={loading}>
      <h2 data-react-loader-placeholder={true} style={{ minHeight: '1lh' }}>
        {name}
      </h2>
    </Placeholder>
  )
}
```

Styles load automatically in the browser. Mark DOM elements that support a
`::after` pseudo-element. For images, mark a wrapping element. Reserve space
for empty content with CSS.

Children stay mounted when `loading` changes. The wrapper is always a `div`
with `display: contents` by default. It preserves flex and grid layout but
still counts as a parent for CSS selectors such as `>`. Put sizing, padding
and borders on children. Use the component where a `div` is valid.

The nearest wrapper sets the loading state through inherited CSS custom
properties. An idle wrapper resets those properties, so a parent can load
without covering a nested section. New descendants pick up the state automatically.

The stylesheet uses CSS cascade layers and `revert-layer`. Browsers without
cascade layers show the original content and leave controls enabled.

While loading, CSS hides marked content with `visibility: hidden` and shows
only the `::after` overlay. The original content keeps its layout space but
is unavailable to pointer and keyboard users and hidden from assistive
technology. Existing HTML `inert` attributes stay untouched. Keep status
messages and controls that must remain usable outside the marked subtree.
For independent nested sections, mark their individual content instead of
a common ancestor.

Some older browsers retain focus on a control that becomes hidden. A
zero-duration CSS animation signals that case to React, which releases focus
and blocks input arriving before the signal. Use `disableAnimation` or the
reduced motion preference to stop the gradient. A global `animation: none
!important` on pseudo-elements can suppress the focus signal as well.

## Props

| Prop | Type | Effect |
| --- | --- | --- |
| `loading` | `boolean` | Show overlays on marked descendants. Required. |
| `children` | `ReactNode` | Content to render. Required. |
| `color` | `string` | CSS background for the overlay. Removing it restores the default gradient unless overridden by CSS. |
| `disableAnimation` | `boolean` | Stop the animation. The browser's reduced motion preference also stops it. |
| `className` | `string` | Add a class to the loading wrapper. |
| `style` | `CSSProperties` | Apply inline styles to the loading wrapper. |

## Package formats

Use the default import in ES modules or
`const { default: Placeholder } = require('react-loader-placeholder')` in CommonJS.
Both formats include TypeScript declarations. React and React DOM are peer dependencies.

## Development

Use the Node.js version in `.nvmrc` and npm 12. Keep optional dependencies enabled
for the native build tools.

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm pack --dry-run
```

`npm run build` runs Rslib to generate ESM, CommonJS and their declarations in `dist/`.
Rslib bundles CSS Modules into each entry and keeps React external.
`npm test` runs the Node, TypeScript, package and browser checks.
The prepack script rebuilds the package before packing.

### Tests

- `npm run test:unit` builds the library, tests ESM and CommonJS in jsdom and on
  the server, checks TypeScript consumers and runs publint.
- `npm run test:browser` builds the library and runs Playwright against a Vite
  consumer on Chromium, Firefox and WebKit. CI runs both suites with React 18 and 19.
- After a build, use `npx playwright test --project=firefox` to run one engine
  or `npx playwright test regressions.spec.mjs` for layout, interaction and
  stylesheet regressions. All cases run without expected failures or retries.
