import { build, version } from 'esbuild'
import { gzipSync } from 'node:zlib'
console.log('esbuild', version, 'Node', process.version)
for (const name of ['react-loader-placeholder', 'react-loading-skeleton', 'react-content-loader']) {
  const css = name === 'react-loading-skeleton' ? "import 'react-loading-skeleton/dist/skeleton.css'" : ''
  const result = await build({
    stdin: { contents: "export { default } from '" + name + "'\n" + css, resolveDir: process.cwd() },
    external: ['react', 'react-dom'], bundle: true, minify: true, format: 'esm',
    platform: 'browser', target: 'es2020', write: false, outdir: 'out'
  })
  console.log(name, result.outputFiles.map(f => [f.path.split('.').pop(), f.contents.length, gzipSync(f.contents, {level:9}).length]))
}
