import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import {
  fetchProductForMeta,
  injectProductMetaIntoHtml,
  resolveOrigin,
} from './api/_lib/productMeta.js'

function extractProductSlug(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null
  const pathname = rawUrl.split('?')[0]
  if (
    pathname.startsWith('/@') ||
    pathname.startsWith('/src/') ||
    pathname.startsWith('/node_modules/') ||
    pathname.startsWith('/api/') ||
    /\.[a-z0-9]+$/i.test(pathname)
  ) {
    return null
  }
  const match = pathname.match(/^\/product\/([^/]+)\/?$/)
  if (!match) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

export default defineConfig(({ mode }) => {
  // Empty prefix also lets Vercel's system variables (VERCEL_*) through.
  const env = loadEnv(mode, '.', '')

  // Crawlers need absolute URLs, so resolve the deploying host at build time.
  const siteUrl = (
    env.VITE_SITE_URL ??
    (env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
      : env.VERCEL_URL
        ? `https://${env.VERCEL_URL}`
        : '')
  ).replace(/\/+$/, '')

  const supabaseUrl = env.VITE_SUPABASE_URL || env.SUPABASE_URL || ''
  const supabaseKey = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.SUPABASE_ANON_KEY || ''

  const socialPreview: Plugin = {
    name: 'ssc-social-preview',
    transformIndexHtml(html) {
      return html
        .replaceAll('__SITE_URL__', siteUrl)
        .replaceAll('__OG_IMAGE__', `${siteUrl}/og/ssc-share.jpg`)
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const slug = extractProductSlug(req.url)
        if (!slug) return next()

        try {
          const origin = resolveOrigin(req.headers, siteUrl || 'http://localhost:3000')
          const templatePath = path.resolve(process.cwd(), 'index.html')
          const rawHtml = fs.readFileSync(templatePath, 'utf8')
          const transformed = await server.transformIndexHtml(req.url || '/', rawHtml)
          const product = await fetchProductForMeta({ slug, supabaseUrl, supabaseKey })
          const html = injectProductMetaIntoHtml(transformed, product, origin)

          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (err) {
          next(err)
        }
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') return next()
        const slug = extractProductSlug(req.url)
        if (!slug) return next()

        try {
          const distDir = path.resolve(process.cwd(), 'dist')
          const htmlPath = path.join(distDir, 'index.html')
          if (!fs.existsSync(htmlPath)) return next()

          const manifestPath = path.join(distDir, '.vite', 'manifest.json')
          const manifest = fs.existsSync(manifestPath)
            ? (JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<string, { file?: string }>)
            : null

          const origin = resolveOrigin(req.headers, siteUrl || 'http://localhost:4173')
          const rawHtml = fs.readFileSync(htmlPath, 'utf8')
          const product = await fetchProductForMeta({ slug, supabaseUrl, supabaseKey })
          const html = injectProductMetaIntoHtml(rawHtml, product, origin, manifest)

          res.statusCode = 200
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (err) {
          next(err)
        }
      })
    },
  }

  return {
    plugins: [react(), tailwindcss(), socialPreview],
    build: {
      manifest: true,
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
    },
  }
})
