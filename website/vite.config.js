import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import hljs from 'highlight.js/lib/core'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'

hljs.registerLanguage('jsx', javascript)
hljs.registerLanguage('tsx', typescript)

const base = 'https://goldenfishe.github.io/react-loader-placeholder/'
const guides = [
  {
    slug: 'react-skeleton-loader', title: 'React Skeleton Loader', file: 'Player.jsx',
    summary: 'Reveal track details without resetting the favorite button.',
    description: 'Build a React skeleton loader that keeps local state. Toggle a live music player between loading and loaded, then copy the working JSX.',
  },
  {
    slug: 'react-skeleton-card', title: 'React Skeleton Card', file: 'AlbumCard.jsx',
    summary: 'Load artwork and album details independently.',
    description: 'Create a React skeleton card with separate loading states for artwork and text. Try nested placeholders and copy a responsive album card.',
  },
  {
    slug: 'react-skeleton-table', title: 'React Skeleton Table', file: 'ChartTable.jsx',
    summary: 'Keep headers and column widths stable as rows load.',
    description: 'Add skeleton rows to a React table without invalid markup. Keep column headings visible, reserve cell space and sort the live chart.',
  },
  {
    slug: 'react-skeleton-list', title: 'React Skeleton List', file: 'Queue.jsx',
    summary: 'Append new rows while keeping the current list visible.',
    description: 'Build a React list with skeletons for the next page. Load more tracks, preserve existing rows and copy a working pagination example.',
  },
  {
    slug: 'react-skeleton-image', title: 'React Skeleton Image', file: 'Cover.jsx',
    summary: 'Reserve space for images and handle failed loads.',
    description: 'Show a React image skeleton until the browser loads the image. Try success and error states with a fixed aspect ratio and an accessible fallback.',
  },
  {
    slug: 'react-skeleton-loader-typescript', title: 'React Skeleton Loader with TypeScript', file: 'StatsPanel.tsx',
    summary: 'Type nullable data and reuse the package props.',
    description: 'Use a React skeleton loader with TypeScript. Copy a strict TSX example with typed props, nullable data and a real zero-value state.',
  },
]

const read = file => readFileSync(file, 'utf8')
const path = guide => 'examples/' + guide.slug + '/'
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

function cards(home, current) {
  return '<div class="gallery">' + guides.filter(g => g !== current).map(g =>
    `<a href="${home + path(g)}"><span class="kind">${g.file.split('.')[1].toUpperCase()}</span>
    <strong>${g.title}<svg aria-hidden="true"><use href="#arrow"/></svg></strong>
    <span>${g.summary}</span></a>`).join('') + '</div>'
}

// Put the actual demo source in the HTML so the copy button and the preview stay in sync.
function guidePage(guide, article) {
  const url = base + path(guide)
  const source = read(path(guide) + guide.file).trimEnd()
  const language = guide.file.split('.')[1]
  const schema = {
    '@context': 'https://schema.org', '@type': 'TechArticle', headline: guide.title,
    description: guide.description, url, inLanguage: 'en', image: base + 'preview.png',
    author: { '@type': 'Organization', name: 'GoldenFishe', url: 'https://github.com/GoldenFishe' },
    about: { '@type': 'SoftwareSourceCode', name: 'react-loader-placeholder', url: base },
  }
  const fields = {
    title: guide.title, description: escape(guide.description), url, base,
    heading: guide.title.replace('React Skeleton ', 'React Skeleton <em>') + '</em>',
    schema: JSON.stringify(schema), file: guide.file, language: language.toUpperCase(),
    code: hljs.highlight(source, { language }).value, article,
  }
  return read('guide.html').replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key])
}

export default defineConfig({
  build: {
    rolldownOptions: { input: ['index.html', ...guides.map(g => path(g) + 'index.html')] },
  },
  plugins: [{
    name: 'documentation',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path: pathname }) {
        const guide = guides.find(g => pathname.endsWith('/' + path(g) + 'index.html'))
        const home = guide ? '../../' : './'
        return (guide ? guidePage(guide, html) : html)
          .replace('<!-- header.html -->', () => read('header.html').replaceAll('{{home}}', home))
          .replace('<!-- footer.html -->', () => read('footer.html').replaceAll('{{home}}', home))
          .replace('<!-- examples -->', () => cards(home, guide))
      },
    },
  }],
})
