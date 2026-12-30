import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { articles } from './articles.js'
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
const pages = [...guides, ...articles]
const path = page => (page.example ? 'articles/' : 'examples/') + page.slug + '/'
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

const category = page => page.file ? page.file.split('.')[1].toUpperCase()
  : page.slug.endsWith('alternative') || page.slug.endsWith('comparison') ? 'Comparison' : 'Tutorial'

function cards(items, home, current) {
  return '<div class="gallery">' + items.filter(g => g !== current).map(g =>
    `<a href="${home + path(g)}"><span class="kind">${category(g)}</span>
    <strong>${g.title}<svg aria-hidden="true"><use href="#arrow"/></svg></strong>
    <span>${g.summary || g.description}</span></a>`).join('') + '</div>'
}

// Put the actual demo source in the HTML so the copy button and the preview stay in sync.
function guidePage(guide, article) {
  const url = base + path(guide)
  const demo = guide.example ? guides.find(g => g.slug === 'react-skeleton-' + guide.example) : guide
  const source = guide.example ? '' : read(path(demo) + demo.file).trimEnd()
  const language = demo.file.split('.')[1]
  const schema = {
    '@context': 'https://schema.org', '@type': 'TechArticle', headline: guide.title,
    description: guide.description, url, inLanguage: 'en', image: base + 'preview.png',
    author: { '@type': 'Organization', name: 'GoldenFishe', url: 'https://github.com/GoldenFishe' },
    about: { '@type': 'SoftwareSourceCode', name: 'react-loader-placeholder', url: base },
  }
  const fields = {
    title: guide.title, description: escape(guide.description), url, base,
    heading: guide.title.replace('React Skeleton ', 'React Skeleton <em>') + '</em>',
    schema: JSON.stringify(schema), file: demo.file, language: language.toUpperCase(),
    category: category(guide), tip: guide.tip, exampleUrl: '../../' + path(demo),
    entry: '../../' + path(demo) + demo.file,
    suffix: guide.example ? '' : ' — Live ' + category(demo) + ' Example',
    stackblitz: `https://stackblitz.com/edit/${demo.slug}-demo?file=${demo.file}`,
    code: source && hljs.highlight(source, { language }).value, article,
  }
  const render = file => read(file).replace(/\{\{(\w+)\}\}/g, (_, key) => fields[key])
  fields.body = render(guide.example ? 'article.html' : 'guide.html')
  return render('page.html')
}

export default defineConfig({
  build: {
    rolldownOptions: { input: ['index.html', ...pages.map(g => path(g) + 'index.html')] },
  },
  plugins: [{
    name: 'documentation',
    generateBundle() {
      const urls = [base, ...pages.map(page => base + path(page))]
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...urls.map(url => `  <url><loc>${escape(url)}</loc></url>`),
        '</urlset>',
      ]
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: xml.join('\n') + '\n' })
      this.emitFile({ type: 'asset', fileName: 'sitemap.txt', source: urls.join('\n') + '\n' })
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path: pathname }) {
        const guide = pages.find(g => pathname.endsWith('/' + path(g) + 'index.html'))
        const home = guide ? '../../' : './'
        return (guide ? guidePage(guide, html) : html)
          .replace('<!-- header.html -->', () => read('header.html')
            .replaceAll('{{home}}#', guide ? '../../#' : '#')
            .replaceAll('{{home}}', home))
          .replace('<!-- footer.html -->', () => read('footer.html').replaceAll('{{home}}', home))
          .replace('<!-- examples -->', () => cards(guides, home, guide))
          .replace('<!-- articles -->', () => cards(articles, home, guide))
      },
    },
  }],
})
