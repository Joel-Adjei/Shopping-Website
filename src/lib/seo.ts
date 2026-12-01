import type { Product } from '../types'
import { money } from '../util/export'

const DEFAULT_TITLE = 'Stylish Steps Collection — Fashion & Customisation'
const DEFAULT_DESCRIPTION =
  'Stylish Steps Collection — suits, dresses, shoes, leather goods, watches and personalised gifts, made in Accra.'
const DEFAULT_OG_DESCRIPTION =
  'Thoughtful fashion for a life well lived. Considered pieces and customisation, finished by hand in Accra.'
const DEFAULT_ALT =
  'Stylish Steps Collection — a woman in a cream tailored suit against a deep navy studio backdrop.'

const JSONLD_ID = 'ssc-product-jsonld'

function setMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (typeof document === 'undefined') return
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrName, attrValue)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

function removeMetaTag(attrName: 'name' | 'property', attrValue: string) {
  if (typeof document === 'undefined') return
  document.head.querySelector(`meta[${attrName}="${attrValue}"]`)?.remove()
}

function setCanonical(url: string) {
  if (typeof document === 'undefined') return
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

function resolveAbsoluteClientImage(product: Product): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const raw = product.images?.[0] || product.image_url || ''
  if (raw && (raw.startsWith('https://') || raw.startsWith('http://'))) {
    return raw
  }
  if (raw && !raw.startsWith('data:') && !raw.startsWith('blob:')) {
    const normalized = raw.startsWith('/') ? raw : `/${raw}`
    return origin ? `${origin}${normalized}` : normalized
  }
  return origin ? `${origin}/og/ssc-share.jpg` : '/og/ssc-share.jpg'
}

export function applyProductDocumentMeta(product: Product, canonicalUrl: string) {
  if (typeof document === 'undefined') return

  const priceText = money(product.price)
  const title = `${product.name} — Stylish Steps Collection`
  const ogTitle = `${product.name} (${priceText}) — Stylish Steps Collection`
  const rawDescription =
    product.description?.trim() ||
    `${product.name} (${priceText}) from Stylish Steps Collection — considered fashion and customisation in Accra.`
  const description =
    rawDescription.length > 158 ? `${rawDescription.slice(0, 157).trim()}…` : rawDescription
  const imageUrl = resolveAbsoluteClientImage(product)
  const imageAlt = `${product.name} — Stylish Steps Collection`
  const inStock = product.stock_quantity > 0

  document.title = title
  setCanonical(canonicalUrl)
  setMetaTag('name', 'description', description)
  setMetaTag('property', 'og:type', 'product')
  setMetaTag('property', 'og:title', ogTitle)
  setMetaTag('property', 'og:description', description)
  setMetaTag('property', 'og:url', canonicalUrl)
  setMetaTag('property', 'og:image', imageUrl)
  setMetaTag('property', 'og:image:alt', imageAlt)
  setMetaTag('name', 'twitter:card', 'summary_large_image')
  setMetaTag('name', 'twitter:title', ogTitle)
  setMetaTag('name', 'twitter:description', description)
  setMetaTag('name', 'twitter:image', imageUrl)
  setMetaTag('name', 'twitter:image:alt', imageAlt)
  setMetaTag('property', 'product:price:amount', Number(product.price).toFixed(2))
  setMetaTag('property', 'product:price:currency', 'GHS')
  setMetaTag('property', 'product:availability', inStock ? 'in stock' : 'out of stock')

  let script = document.getElementById(JSONLD_ID) as HTMLScriptElement | null
  if (!script) {
    script = document.createElement('script')
    script.id = JSONLD_ID
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: rawDescription,
    image: [imageUrl],
    brand: {
      '@type': 'Brand',
      name: 'Stylish Steps Collection',
    },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'GHS',
      price: Number(product.price).toFixed(2),
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  })
}

export function resetDefaultDocumentMeta() {
  if (typeof document === 'undefined') return
  const origin = window.location.origin
  const defaultImage = `${origin}/og/ssc-share.jpg`

  document.title = DEFAULT_TITLE
  setCanonical(`${origin}/`)
  setMetaTag('name', 'description', DEFAULT_DESCRIPTION)
  setMetaTag('property', 'og:type', 'website')
  setMetaTag('property', 'og:title', DEFAULT_TITLE)
  setMetaTag('property', 'og:description', DEFAULT_OG_DESCRIPTION)
  setMetaTag('property', 'og:url', `${origin}/`)
  setMetaTag('property', 'og:image', defaultImage)
  setMetaTag('property', 'og:image:alt', DEFAULT_ALT)
  setMetaTag('name', 'twitter:card', 'summary_large_image')
  setMetaTag('name', 'twitter:title', DEFAULT_TITLE)
  setMetaTag('name', 'twitter:description', DEFAULT_OG_DESCRIPTION)
  setMetaTag('name', 'twitter:image', defaultImage)
  setMetaTag('name', 'twitter:image:alt', DEFAULT_ALT)
  removeMetaTag('property', 'product:price:amount')
  removeMetaTag('property', 'product:price:currency')
  removeMetaTag('property', 'product:availability')
  document.getElementById(JSONLD_ID)?.remove()
}
