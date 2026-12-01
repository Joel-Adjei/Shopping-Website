import fs from 'node:fs'
import path from 'node:path'
import {
  fetchProductForMeta,
  injectProductMetaIntoHtml,
  resolveOrigin,
} from './_lib/productMeta.js'

let cachedTemplate = null
let cachedManifest = undefined

function loadTemplateFromDisk() {
  if (cachedTemplate) return cachedTemplate
  const htmlPath = path.join(process.cwd(), 'dist', 'index.html')
  if (fs.existsSync(htmlPath)) {
    cachedTemplate = fs.readFileSync(htmlPath, 'utf8')
    return cachedTemplate
  }
  return null
}

function loadManifestFromDisk() {
  if (cachedManifest !== undefined) return cachedManifest
  const manifestPath = path.join(process.cwd(), 'dist', '.vite', 'manifest.json')
  if (fs.existsSync(manifestPath)) {
    try {
      cachedManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
      return cachedManifest
    } catch {
      cachedManifest = null
      return null
    }
  }
  cachedManifest = null
  return null
}

export default async function handler(req, res) {
  const origin = resolveOrigin(req.headers, process.env.VITE_SITE_URL)
  const reqUrl = new URL(req.url || '/', origin || 'http://localhost')
  const rawSlug = req.query?.slug ?? reqUrl.searchParams.get('slug') ?? ''
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : String(rawSlug)

  let html = loadTemplateFromDisk()
  if (!html && origin) {
    try {
      const upstream = await fetch(`${origin}/index.html`, {
        signal: AbortSignal.timeout(3000),
      })
      if (upstream.ok) html = await upstream.text()
    } catch {
      // Fall through to minimal fallback if upstream template is unreachable.
    }
  }

  if (!html) {
    res.statusCode = 500
    res.setHeader('Content-Type', 'text/plain; charset=utf-8')
    res.end('Storefront shell unavailable.')
    return
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || ''
  const supabaseKey =
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || ''

  const product = await fetchProductForMeta({
    slug,
    supabaseUrl,
    supabaseKey,
  })
  const manifest = loadManifestFromDisk()
  const renderedHtml = injectProductMetaIntoHtml(html, product, origin, manifest)

  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300')
  res.end(renderedHtml)
}
