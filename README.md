# react-loader-placeholder

[![npm version](https://img.shields.io/npm/v/react-loader-placeholder?style=flat-square&logo=npm&logoColor=white&color=cb3837)](https://www.npmjs.com/package/react-loader-placeholder)
[![Monthly downloads](https://img.shields.io/npm/dm/react-loader-placeholder?style=flat-square&label=downloads&color=1678c2)](https://npm-stat.com/charts.html?package=react-loader-placeholder)
[![Minified and gzipped bundle size](https://img.shields.io/bundlejs/size/react-loader-placeholder?style=flat-square&label=minzip&color=7952c7)](https://bundlejs.com/?q=react-loader-placeholder)
[![CI status](https://img.shields.io/github/actions/workflow/status/GoldenFishe/react-loader-placeholder/test.yml?style=flat-square&branch=master&label=CI&logo=githubactions&logoColor=white)](https://github.com/GoldenFishe/react-loader-placeholder/actions/workflows/test.yml)
[![MIT license](https://img.shields.io/npm/l/react-loader-placeholder?style=flat-square&label=license&color=087f75)](https://github.com/GoldenFishe/react-loader-placeholder/blob/master/LICENSE.md)

Build **React skeleton screens** with the same JSX you use for loaded content. Mark the elements that need a loading placeholder and keep the rest of the UI visible.

![An animated playlist. Album covers, track names and durations load in place while the waveforms and favorite buttons stay visible.](https://raw.githubusercontent.com/GoldenFishe/react-loader-placeholder/master/docs/images/playlist.gif)

**React 18 & 19** · **TypeScript** · **ESM & CommonJS** · **Zero runtime dependencies**

[Live playground](https://goldenfishe.github.io/react-loader-placeholder/) · [Quick start](#quick-start) · [Examples](#examples) · [Guides](https://goldenfishe.github.io/react-loader-placeholder/#articles) · [Styling](#styling) · [Props](#props) · [Migration](#migration-from-1x) · [Releases](https://github.com/GoldenFishe/react-loader-placeholder/releases)

## Quick start

Install the package in a project that already uses React and React DOM.

```sh
npm install react-loader-placeholder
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

## Examples

[Try all six examples in StackBlitz](https://stackblitz.com/edit/react-loader-placeholder-examples?file=main.jsx) or open a single demo below to toggle loading and copy its code.

| Live example | What to try |
| --- | --- |
| [Music player](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-loader/) | Keep a saved track selected across loading states. |
| [Album card](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-card/) | Load artwork and text independently. |
| [Sortable table](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-table/) | Keep column headers visible while rows load. |
| [Paginated list](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-list/) | Append tracks without hiding earlier rows. |
| [Image](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-image/) | Reserve space and retry a failed image. |
| [TypeScript](https://goldenfishe.github.io/react-loader-placeholder/examples/react-skeleton-loader-typescript/) | Distinguish missing data from zero values. |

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

**Keep `::after` free on marked elements.** The skeleton uses that pseudo-element. If your CSS uses it for a badge or icon, the two styles can conflict, even inside an idle nested placeholder while its parent is loading.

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
| `children` | `ReactNode` · **Required.** Stays mounted when loading changes. |
| `color` | `string` · Sets the background. Defaults to a multicolor gradient. |
| `disableAnimation` | `boolean` · Stops motion without hiding the overlay. Defaults to `false`. |
| `className` | `string` · Adds classes to the wrapper while loading. |
| `style` | `CSSProperties` · Sets inline styles on the wrapper while loading. |

TypeScript consumers can import `ReactLoaderPlaceholderProps` from the package root.

### Selective and nested loading

- Set `data-react-loader-placeholder={false}` or omit the attribute to leave an element uncovered. A marked ancestor still hides its subtree.
- Give independently loaded sections their own `<Placeholder>`. The nearest wrapper controls the loading state. Newly inserted elements pick it up automatically.
- Mark the individual fields of each section. Marking the entire card covers everything inside it.

### Focus and forms

The placeholder is visual. CSS hides marked content with `visibility: hidden` and paints an overlay in its place. The component never moves focus, cancels input events or changes `disabled` or `inert` attributes.

A previously focused control can still receive input in some browsers. **Disable controls in your application when editing or submission must stop.** Keep status messages and controls that must remain usable outside the marked subtree.

```tsx
<Placeholder loading={loading}>
  <div data-react-loader-placeholder>
    <input aria-label="Name" disabled={loading} />
  </div>
</Placeholder>
```

## Compatibility

- **React** — use matching versions of React and React DOM, either 18 or 19. Both are peer dependencies.
- **Browsers** — the stylesheet uses CSS cascade layers and `revert-layer`. Browsers without cascade layers show the original content and leave controls enabled.
- **Server rendering** — children render on the server. The browser injects the styles when it loads the JavaScript bundle.
- **CommonJS** — use `const { default: Placeholder } = require('react-loader-placeholder')`. Both module formats include TypeScript declarations.

## Migration from 1.x

Keep your default import, props and `data-react-loader-placeholder` markers. Check these changes before upgrading.

1. **Wrapper and layout.** In 1.x the wrapper disappeared after loading. In 2.0 a `div` stays mounted to preserve child state. It uses `display: contents` by default. Move sizing, padding, borders and flex sizing to a child. Check direct-child selectors such as `.list > .item` and use the component where a `div` is valid.
2. **Styling.** Replace overrides of the old `--background` variable with the `color` prop. Check [images and custom pseudo-elements](#images-and-custom-pseudo-elements).
3. **Interaction.** Marked content is hidden during loading. Review [focus and forms](#focus-and-forms) before using it around controls.
4. **Imports and browsers.** Import from `react-loader-placeholder` directly. The files in `dist/` have changed. Check [compatibility](#compatibility) for CSS requirements.

## Development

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
