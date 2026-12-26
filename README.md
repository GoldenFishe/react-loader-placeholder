# react-loader-placeholder

Show animated placeholders over selected elements while data loads. Works with React 18 and 19.

## Install

```sh
npm install react-loader-placeholder
```

## Migrating from 1.x to 2.0

The default import, props and `data-react-loader-placeholder` marker stay the
same. React 18 and 19 are supported. Install matching versions of React and
React DOM.

- **Layout.** In 1.x the wrapper disappeared after loading. In 2.0 a `div`
  stays mounted to preserve child state. Check direct-child selectors such as
  `.list > .item` and use the component only where a `div` is valid. Move
  dimensions, padding and flex sizing from the wrapper to a child element.
- **Styling.** Replace overrides of the old `--background` variable with the
  `color` prop. The overlay uses `::after`, so mark a wrapper if the element
  already uses that pseudo-element.
- **Interaction.** Marked content is now hidden with CSS while loading.
  Use `disabled={loading}` on controls that must stop accepting input.
  See [Focus and forms](#focus-and-forms).
- **Imports.** Import from `react-loader-placeholder` directly. The files in
  `dist/` have changed. CommonJS consumers can use
  `const { default: Placeholder } = require('react-loader-placeholder')`.
- **Browser support.** Check support for CSS cascade layers and `revert-layer`.
  Browsers without cascade layers display the original content during loading.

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

Styles load automatically in the browser. Reserve space for empty content with CSS.

**Keep `::after` free on marked elements.** The overlay uses that pseudo-element.
If your CSS already uses it for an icon, label or decoration, the styles can
conflict. This can happen even when a nested placeholder has `loading={false}`
if an outer placeholder is loading.

For elements that already use `::after` or cannot render it (such as `img`),
put the marker on a wrapper with an unused `::after`.

```tsx
<div data-react-loader-placeholder={true}>
  <span className="price">{amount}</span>
</div>
```

Children stay mounted when `loading` changes. The wrapper is always a `div`
with `display: contents` by default. It preserves flex and grid layout but
still counts as a parent for CSS selectors such as `>`. Put sizing, padding
and borders on children. Use the component where a `div` is valid.

The nearest wrapper sets the loading state through inherited CSS custom
properties. An idle wrapper resets those properties, so a parent can load
without covering a nested section. New descendants pick up the state automatically.

The stylesheet uses CSS cascade layers and `revert-layer`. Browsers without
cascade layers show the original content and leave controls enabled.

## Focus and forms

The placeholder is visual. CSS hides marked content with `visibility: hidden`
and paints the `::after` overlay in its place. The component never moves focus,
cancels input events or changes `disabled` or `inert` attributes.

Some browsers can keep a previously focused control active or deliver input
to a hidden field. If editing or submission must stop, disable the controls
in your application. Mark a wrapper around an input so the overlay can render.

```tsx
<Placeholder loading={loading}>
  <div data-react-loader-placeholder="true">
    <input aria-label="Name" disabled={loading} />
  </div>
</Placeholder>
```

Keep status messages and controls that must remain usable outside the marked
subtree. For independent nested sections, mark their individual content.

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
- After a build, `npm run test:types:min` checks both module formats against
  `@types/react@18.0.0`. The regular type tests include this check.
- `npm run test:browser` builds the library and runs Playwright against a Vite
  consumer on Chromium, Firefox and WebKit. CI runs both suites with React 18 and 19.
- After a build, use `npx playwright test --project=firefox` to run one engine
  or `npx playwright test regressions.spec.mjs` for layout, interaction and
  stylesheet regressions. All cases run without expected failures or retries.
