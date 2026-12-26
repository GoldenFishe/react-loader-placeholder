import { resolve } from 'node:path';
import { pluginReact } from '@rsbuild/plugin-react';
import { defineConfig } from '@rslib/core';

const shared = {
    banner: { js: '"use client";' },
    dts: { autoExtension: true },
};

export default defineConfig({
    plugins: [pluginReact()],
    lib: [
        { ...shared, format: 'esm' },
        { ...shared, format: 'cjs', shims: { cjs: { 'import.meta.url': false } } },
    ],
    tools: {
        styleLoader: { styleTagTransform: resolve('styleTagTransform.cjs') },
    },
    output: {
        target: 'web',
        injectStyles: true,
        minify: true,
    },
});
