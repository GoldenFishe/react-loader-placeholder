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

Children stay mounted when `loading` changes. The wrapper is always a `div`.
When idle it uses `display: contents`, so it has no layout box but still
counts as a parent for CSS selectors such as `>`. Use it where a `div` is valid.

## Props

| Prop | Type | Effect |
| --- | --- | --- |
| `loading` | `boolean` | Show overlays on marked descendants. Required. |
| `children` | `ReactNode` | Content to render. Required. |
| `color` | `string` | CSS background for the overlay. Removing it restores the default gradient unless overridden by CSS. |
| `disableAnimation` | `boolean` | Stop the background animation. |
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
  or `npx playwright test --grep @known` to reproduce the known issues.

The final **Browser checks** line separates successful checks from expected
failures. Playwright includes both in its built-in passed count.
The cases in `e2e/known.spec.mjs` document layout shifts, nested placeholders,
pointer and keyboard activation, reduced motion, duplicated CSS, positioning
and stacking. They run on every test pass. An unexpected success fails CI.
After fixing a case, remove its `test.fail` annotation and move it to the
regular suite. No automatic retries are configured.
