# react-loader-placeholder · 1.x

[![Version 1.2.0](https://img.shields.io/badge/1.x-v1.2.0-cb3837?style=flat-square)](https://github.com/GoldenFishe/react-loader-placeholder/tree/1.x)
[![Monthly downloads](https://img.shields.io/npm/dm/react-loader-placeholder?style=flat-square&label=downloads&color=1678c2)](https://npm-stat.com/charts.html?package=react-loader-placeholder)
[![React 18 and 19](https://img.shields.io/badge/React-18_%7C_19-7952c7?style=flat-square)](#compatibility)
[![CI status](https://img.shields.io/github/actions/workflow/status/GoldenFishe/react-loader-placeholder/test.yml?style=flat-square&branch=1.x&label=CI&logo=githubactions&logoColor=white)](https://github.com/GoldenFishe/react-loader-placeholder/actions/workflows/test.yml?query=branch%3A1.x)
[![MIT license](https://img.shields.io/npm/l/react-loader-placeholder?style=flat-square&label=license&color=087f75)](https://github.com/GoldenFishe/react-loader-placeholder/blob/master/LICENSE.md)

Build **React skeleton screens** with the same JSX you use for loaded content. Mark the elements that need a loading placeholder and keep the rest of the UI visible.

![An animated playlist. Album covers, track names and durations load in place while the waveforms and favorite buttons stay visible.](https://raw.githubusercontent.com/GoldenFishe/react-loader-placeholder/master/docs/images/playlist.gif)

**React 18 & 19** · **TypeScript** · **ESM & CommonJS** · **Zero runtime dependencies**

[Quick start](#quick-start) · [Styling](#styling) · [Props](#props) · [1.x vs 2.x](#choosing-a-version) · [GitHub](https://github.com/GoldenFishe/react-loader-placeholder)

**Maintaining a 1.x app?** This branch keeps the original loading wrapper and CSS behavior. For new projects see [2.x](https://github.com/GoldenFishe/react-loader-placeholder#readme).

## Quick start

Install the package in a project that already uses React and React DOM.

```sh
npm install react-loader-placeholder@1
```

Wrap your UI in `<Placeholder>` and set `data-react-loader-placeholder` on each DOM element you want to cover. The package loads its CSS automatically in the browser.

```tsx
import Placeholder from 'react-loader-placeholder'

type Track = { title: string; artist: string }

export function TrackRow({ track }: { track: Track | null }) {
  const loading = track === null

  return (
    <Placeholder loading={loading}>
      <article aria-busy={loading}>
        <strong>Now playing</strong>
        <div data-react-loader-placeholder style={{ minHeight: '1.5em' }}>
          {track?.title}
        </div>
        <div data-react-loader-placeholder style={{ minHeight: '1.5em' }}>
          {track?.artist}
        </div>
      </article>
    </Placeholder>
  )
}
```

Pass `null` to show two animated bars. Pass a track to reveal its title and artist. The **Now playing** label stays visible in both states.

**Reserve space for missing data.** The overlay follows the size of its element. Use `min-height` for empty text and a width plus `aspect-ratio` for artwork. The loader cannot infer the length of text that has not arrived yet.

## Styling

![Three skeleton styles on the same card layout. The default multicolor gradient, a solid blue-gray fill and a purple gradient.](https://raw.githubusercontent.com/GoldenFishe/react-loader-placeholder/master/docs/images/backgrounds.png)

The `color` prop accepts a CSS background. Omit it for the default animated gradient. For a solid fill, turn off the animation.

```tsx
<Placeholder loading={loading} color="#a8bad2" disableAnimation>
  <div data-react-loader-placeholder style={{ minHeight: 24 }}>
    {title}
  </div>
</Placeholder>
```

For a custom gradient, use `color="linear-gradient(105deg, #6337ce, #c6b6ff, #6337ce)"`. The animation stops automatically when the user prefers reduced motion.

### Images and custom pseudo-elements

**Keep `::after` free on marked elements.** The skeleton uses that pseudo-element. If your CSS uses it for a badge or icon, the two styles can conflict, including when a parent is loading and its nested placeholder is idle.

For images and elements that already use `::after`, mark a wrapper instead.

```tsx
<div data-react-loader-placeholder style={{ width: 80, aspectRatio: '1' }}>
  {coverUrl && <img src={coverUrl} alt="Album cover" width={80} height={80} />}
</div>
```

## Props

| Prop | Type and behavior |
| --- | --- |
| `loading` | `boolean` · **Required.** Shows overlays on marked elements when true. |
| `children` | `ReactNode` · **Required.** Renders in both states. Changing loading can remount children. |
| `color` | `string` · Sets the background. Defaults to a multicolor gradient. |
| `disableAnimation` | `boolean` · Stops motion without hiding the overlay. Defaults to `false`. |
| `className` | `string` · Adds classes to the wrapper while loading. |
| `style` | `CSSProperties` · Sets inline styles on the wrapper while loading. |

TypeScript consumers can import `ReactLoaderPlaceholderProps` from the package root.

### Selective and nested loading

- Set `data-react-loader-placeholder={false}` or omit the attribute to leave an element uncovered. A marked ancestor still covers its subtree.
- Use sibling wrappers for independent sections. While loading, a parent covers all marked descendants, including those of an idle nested instance.
- Mark the individual fields of each section. Marking the entire card covers everything inside it.

### Focus and forms

Version 1 draws a visual overlay. Covered controls remain interactive and their content may still be exposed to assistive technology. The component does not intercept events or set `disabled` or `inert`.

**Disable controls in your application when editing or submission must stop.** Keep status messages and controls that must remain usable outside the marked subtree.

```tsx
<Placeholder loading={loading}>
  <div data-react-loader-placeholder>
    <input aria-label="Name" disabled={loading} />
  </div>
</Placeholder>
```

## Compatibility

- **React** — use matching versions of React and React DOM, either 18 or 19. Both are peer dependencies.
- **Browsers** — the overlay uses CSS custom properties and `::after`. It does not require CSS cascade layers. Browsers without `:where()` use the original relative positioning rule.
- **Server rendering** — children render on the server. The browser injects the styles when it loads the JavaScript bundle.
- **CommonJS** — use `const { default: Placeholder } = require('react-loader-placeholder')`. Both module formats include TypeScript declarations.

## Choosing a version

| Behavior | 1.x | 2.x |
| --- | --- | --- |
| Install | `npm install react-loader-placeholder@1` | `npm install react-loader-placeholder` |
| Idle DOM | Children only | Persistent wrapper |
| Loading layout | Full-size flex item | `display: contents` by default |
| State when toggling | Can reset | Preserved |
| Background override | `color` or `--background` | `color` |
| Nested placeholders | Outer loading and disabled animation apply to descendants | Independent wrappers |

### Upgrading from 1.1.11

Keep your existing default import, props and markers. Version 1.2 adds React 19
support, CommonJS exports, TypeScript declarations for both formats and reduced
motion support. Import from the package root. The generated filenames have changed.

The loading wrapper still uses `width: 100%`, `height: 100%` and `flex: 1 0 auto`.
The idle state still returns children directly. Keep state that must survive
loading above the placeholder, or [migrate to 2.x](https://github.com/GoldenFishe/react-loader-placeholder#migration-from-1x).

The `color` prop now applies during server rendering and resets when removed.
The overlay respects application positioning in browsers with `:where()` and
uses a local stacking context so it stays below application dialogs.

## Development

**Maintainers:** keep `latest` on 2.x. For a 1.x release, use
`npm publish --dry-run --tag legacy` to verify the tag first and pass
`--tag legacy` explicitly when publishing. Do not run a bare `npm publish`
from this branch.

Use the Node.js version in `.nvmrc` and npm 12. Keep optional dependencies enabled for the native build tools.

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm pack --dry-run
```

- `npm run build` produces ESM, CommonJS and their declarations in `dist/` using Rslib. The prepack script rebuilds the package.
- `npm run test:unit` builds the library, tests both entry points in jsdom and on the server, checks TypeScript consumers and runs publint.
- `npm run test:types:min` checks the built declarations against `@types/react@18.0.0`. The regular type tests include this check.
- `npm run test:browser` runs the Vite example in Chromium, Firefox and WebKit. CI runs the suites with React 18 and 19.
- After building, run `npx playwright test --project=firefox` for one engine or `npx playwright test regressions.spec.mjs` for layout and interaction regressions.

[Report an issue](https://github.com/GoldenFishe/react-loader-placeholder/issues) · [npm package](https://www.npmjs.com/package/react-loader-placeholder) · [MIT license](https://github.com/GoldenFishe/react-loader-placeholder/blob/master/LICENSE.md)
