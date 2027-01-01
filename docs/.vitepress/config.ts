import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { transformerTwoslash } from '@shikijs/vitepress-twoslash'
import UnoCSS from 'unocss/vite'
import Components from 'unplugin-vue-components/vite'
import type { DefaultTheme } from 'vitepress'
import { defineConfig } from 'vitepress'
import { groupIconMdPlugin, groupIconVitePlugin as GroupIconVitePlugin } from 'vitepress-plugin-group-icons'
import { version } from '../../package.json'

const GUIDES: DefaultTheme.NavItemWithLink[] & DefaultTheme.SidebarItem[] = [
  { text: 'Getting Started', link: '/guide/' },
  { text: 'Installation & Usage', link: '/guide/install' },
]

const componentsDir = fileURLToPath(new URL('components', import.meta.url))
const componentsDts = fileURLToPath(new URL('../components.d.ts', import.meta.url))
const unoConfig = fileURLToPath(new URL('uno.config.ts', import.meta.url))

const VERSIONS: (DefaultTheme.NavItemWithLink | DefaultTheme.NavItemChildren)[] = [
  { text: `v${version} (current)`, link: '/' },
  { text: `Release Notes`, link: 'https://github.com/lumirelle/pkg-placeholder/releases' },
  {
    text: `Contributing`,
    link: 'https://github.com/lumirelle/.github/blob/main/CONTRIBUTING.md',
  },
]

export default defineConfig({
  title: 'pkg-placeholder',
  description: '_description_',
  head: [
    // ['meta', { name: 'theme-color', content: '#ffffff' }],
    // ['link', { rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }],
    ['meta', { name: 'author', content: 'Lumirelle' }],
    // ['meta', { property: 'og:title', content: '' }],
    // ['meta', { property: 'og:image', content: '' }],
    // ['meta', { property: 'og:description', content: '_description_' }],
    // ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    // ['meta', { name: 'twitter:image', content: '' }],
    ['meta', { name: 'viewport', content: 'width=device-width, initial-scale=1.0, viewport-fit=cover' }],
  ],

  themeConfig: {
    // logo: '/logo.svg',
    nav: [
      { text: 'Guide', items: GUIDES },
      { text: `v${version}`, items: VERSIONS },
    ],
    sidebar: {
      '/': [{ text: 'Guide', items: GUIDES }],
    },
    outline: {
      level: [2, 3],
    },
    editLink: {
      pattern: 'https://github.com/lumirelle/pkg-placeholder/edit/main/docs/:path',
      text: 'Suggest changes to this page',
    },
    search: {
      provider: 'local',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/lumirelle/pkg-placeholder' }],
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2025-PRESENT Lumirelle.',
    },
  },

  cleanUrls: true,

  // VitePress renders its own HTML. Register the map before any module scripts.
  async transformHtml(html, _id, { siteConfig }) {
    const map = await readFile(`${siteConfig.outDir}/importmap.json`, 'utf8')
    const json = map.replaceAll('<', String.raw`\u003c`)
    return html.replace('<meta charset="utf-8">', (tag) => `${tag}\n    <script type="importmap">${json}</script>`)
  },

  vite: {
    environments: {
      client: { build: { chunkImportMap: true } },
    },
    optimizeDeps: {
      include: ['@shikijs/vitepress-twoslash/client'],
    },
    resolve: {
      tsconfigPaths: true,
    },
    plugins: [
      Components({
        dirs: [componentsDir],
        dts: componentsDts,
        include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
        extensions: ['vue', 'md'],
      }),
      UnoCSS(unoConfig),
      // The icon stylesheet can load before VitePress transforms the snippet in guide/install.md.
      GroupIconVitePlugin({ defaultLabels: ['index.ts'] }),
    ],
  },

  markdown: {
    theme: {
      light: 'vitesse-light',
      dark: 'vitesse-dark',
    },
    codeTransformers: [transformerTwoslash()],
    languages: ['js', 'jsx', 'ts', 'tsx'],
    config: (md) => {
      md.use(groupIconMdPlugin)
    },
  },
})
