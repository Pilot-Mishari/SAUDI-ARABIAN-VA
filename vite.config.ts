import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Markdown from 'unplugin-vue-markdown/vite'
import { apiDev } from './vite/api-dev'

export default defineConfig({
  base: '/',
  plugins: [
    apiDev(),
    vue({ include: [/\.vue$/, /\.md$/] }),
    Markdown({
      // Raw HTML in content is escaped, so Markdown can never inject markup or scripts.
      markdownOptions: { html: false },
      markdownSetup(md) {
        const renderDefault = md.renderer.rules.link_open
        md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
          const token = tokens[idx]
          // External links must not hand the opener to third-party sites.
          if (token && /^https?:\/\//.test(token.attrGet('href') ?? '')) {
            token.attrSet('target', '_blank')
            token.attrSet('rel', 'noopener noreferrer')
          }
          return renderDefault
            ? renderDefault(tokens, idx, options, env, self)
            : self.renderToken(tokens, idx, options)
        }
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
