export const DEMO_PRODUCT_META = [
  {
    id: 'demo-1',
    name: 'Midnight Double-Breasted Suit',
    slug: 'midnight-double-breasted-suit',
    description:
      'A sharp, full-canvas double-breasted suit in midnight navy wool, tailored to order with optional inner monogramming.',
    price: 1850,
    stock_quantity: 14,
    image_url: 'src/assets/images/ssc_navy_suit_hero_1795739737000.jpg',
    images: ['src/assets/images/ssc_navy_suit_hero_1795739737000.jpg'],
  },
  {
    id: 'demo-2',
    name: 'The Sculpted Ivory Suit Dress',
    slug: 'sculpted-ivory-suit-dress',
    description:
      'An architectural warm-ivory blazer paired with a sculpted pencil dress for poised daytime and evening dressing.',
    price: 920,
    stock_quantity: 16,
    image_url: 'src/assets/images/ssc_tailored_dress_blazer_1795739740220.jpg',
    images: ['src/assets/images/ssc_tailored_dress_blazer_1795739740220.jpg'],
  },
  {
    id: 'demo-3',
    name: 'Heritage Wingtip Brogues',
    slug: 'heritage-wingtip-brogues',
    description:
      'Hand-lasted black full-grain leather Oxford brogues with fine medallion punching and cushioned leather insoles.',
    price: 540,
    stock_quantity: 18,
    image_url: 'src/assets/images/ssc_brogue_shoes_1795739737121.jpg',
    images: ['src/assets/images/ssc_brogue_shoes_1795739737121.jpg'],
  },
  {
    id: 'demo-4',
    name: 'Executive Leather Briefcase',
    slug: 'executive-leather-briefcase',
    description:
      'Structured chestnut full-grain leather portfolio bag with brushed bronze clasp, padded laptop sleeve, and detachable strap.',
    price: 480,
    stock_quantity: 12,
    image_url: 'src/assets/images/ssc_leather_briefcase_1795739737693.jpg',
    images: ['src/assets/images/ssc_leather_briefcase_1795739737693.jpg'],
  },
  {
    id: 'demo-5',
    name: 'Obsidian Chronograph & Bracelet Set',
    slug: 'obsidian-chronograph-bracelet-set',
    description:
      'Brushed black steel chronograph watch paired with a matching engraved cuff bracelet inside a midnight velvet presentation box.',
    price: 620,
    stock_quantity: 11,
    image_url: 'src/assets/images/ssc_watch_gift_box_1795739738316.jpg',
    images: ['src/assets/images/ssc_watch_gift_box_1795739738316.jpg'],
  },
  {
    id: 'demo-6',
    name: 'Engraved Gold Tag Necklace & Cuff',
    slug: 'engraved-gold-tag-necklace-cuff',
    description:
      '18k gold-plated pendant tags and black-and-gold bangle bracelet, custom laser-engraved with names, dates, or meaningful words.',
    price: 260,
    stock_quantity: 30,
    image_url: 'src/assets/images/ssc_engraved_jewelry_1795739738876.jpg',
    images: ['src/assets/images/ssc_engraved_jewelry_1795739738876.jpg'],
  },
  {
    id: 'demo-7',
    name: 'Monogrammed Atelier Cap',
    slug: 'monogrammed-atelier-cap',
    description:
      'Structured black cotton-and-mesh cap finished with clean gold-thread monogram embroidery front and centre.',
    price: 145,
    stock_quantity: 28,
    image_url: 'src/assets/images/ssc_embroidered_cap_1795739738810.jpg',
    images: ['src/assets/images/ssc_embroidered_cap_1795739738810.jpg'],
  },
  {
    id: 'demo-8',
    name: 'Custom Diary & Bottle Gift Set',
    slug: 'custom-diary-bottle-gift-set',
    description:
      'Personalised matte-navy presentation box with hardbound journal, insulated steel bottle, ceramic mug, and brass pen.',
    price: 340,
    stock_quantity: 20,
    image_url: 'src/assets/images/ssc_custom_diary_bottle_1795739739444.jpg',
    images: ['src/assets/images/ssc_custom_diary_bottle_1795739739444.jpg'],
  },
  {
    id: 'demo-9',
    name: 'Custom Monogram Crew & Tee',
    slug: 'custom-monogram-crew-tee',
    description:
      'Heavyweight combed cotton sweatshirt and layered tee cut for a clean drape, finished with custom chest embroidery or print.',
    price: 220,
    stock_quantity: 40,
    image_url: 'src/assets/images/ssc_custom_sweatshirt_1795739783462.jpg',
    images: ['src/assets/images/ssc_custom_sweatshirt_1795739783462.jpg'],
  },
]

function firstHeader(value) {
  if (!value) return ''
  const raw = Array.isArray(value) ? value[0] : value
  return String(raw).split(',')[0].trim()
}

export function resolveOrigin(headers = {}, fallbackSiteUrl = '') {
  const host = firstHeader(headers['x-forwarded-host']) || firstHeader(headers.host)
  if (host) {
    const protoHeader = firstHeader(headers['x-forwarded-proto'])
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1')
    const proto = protoHeader || (isLocal ? 'http' : 'https')
    return `${proto}://${host}`.replace(/\/+$/, '')
  }
  return String(fallbackSiteUrl || '').replace(/\/+$/, '')
}

function escapeHtmlAttr(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function truncateText(value, maxLength = 158) {
  const clean = String(value || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLength) return clean
  const sliced = clean.slice(0, maxLength - 1)
  const lastSpace = sliced.lastIndexOf(' ')
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`
}

function formatMoney(price) {
  const numeric = Number(price)
  if (!Number.isFinite(numeric)) return ''
  return `GHS ${numeric.toLocaleString('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function inferImageMimeType(imageUrl) {
  const cleanUrl = String(imageUrl || '').split('?')[0].toLowerCase()
  if (cleanUrl.endsWith('.png')) return 'image/png'
  if (cleanUrl.endsWith('.webp')) return 'image/webp'
  if (cleanUrl.endsWith('.gif')) return 'image/gif'
  if (cleanUrl.endsWith('.jpg') || cleanUrl.endsWith('.jpeg')) return 'image/jpeg'
  return ''
}

export function resolveAbsoluteImageUrl(product, origin, manifest = null) {
  const candidates = []
  if (Array.isArray(product?.images)) {
    for (const img of product.images) {
      if (typeof img === 'string' && img.trim()) candidates.push(img.trim())
    }
  }
  if (typeof product?.image_url === 'string' && product.image_url.trim()) {
    candidates.push(product.image_url.trim())
  }

  for (const raw of candidates) {
    if (raw.startsWith('data:') || raw.startsWith('blob:')) continue
    if (raw.startsWith('https://') || raw.startsWith('http://')) {
      return raw
    }
    const manifestKey = raw.replace(/^\/+/, '')
    if (manifest && manifest[manifestKey]?.file) {
      const filePath = manifest[manifestKey].file.replace(/^\/+/, '')
      return origin ? `${origin}/${filePath}` : `/${filePath}`
    }
    const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`
    return origin ? `${origin}${normalizedPath}` : normalizedPath
  }

  return origin ? `${origin}/og/ssc-share.jpg` : '/og/ssc-share.jpg'
}

export async function fetchProductForMeta({ slug, supabaseUrl, supabaseKey }) {
  const normalizedSlug = String(slug || '').trim()
  if (!normalizedSlug) return null

  const baseUrl = String(supabaseUrl || '').replace(/\/+$/, '')
  const key = String(supabaseKey || '').trim()

  if (baseUrl && key) {
    const fieldVariants = [
      'id,name,slug,description,price,compare_at_price,image_url,images,stock_quantity',
      'id,name,slug,description,price,compare_at_price,image_url,stock_quantity',
    ]

    for (const fields of fieldVariants) {
      try {
        const endpoint = `${baseUrl}/rest/v1/products?slug=eq.${encodeURIComponent(normalizedSlug)}&is_active=eq.true&select=${fields}&limit=1`
        const res = await fetch(endpoint, {
          headers: {
            apikey: key,
            Authorization: `Bearer ${key}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(3500),
        })

        if (res.ok) {
          const rows = await res.json()
          if (Array.isArray(rows) && rows[0]) {
            return rows[0]
          }
          break
        }

        const errorText = await res.text()
        if (!/images/i.test(errorText)) {
          break
        }
      } catch {
        break
      }
    }
  }

  return DEMO_PRODUCT_META.find((item) => item.slug === normalizedSlug) ?? null
}

function replaceOrAppendMeta(html, attrName, attrValue, content) {
  const escapedContent = escapeHtmlAttr(content)
  const tagRegex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*\\/?>`,
    'i',
  )
  const replacement = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`
  if (tagRegex.test(html)) {
    return html.replace(tagRegex, replacement)
  }
  return html.replace('</head>', `    ${replacement}\n  </head>`)
}

export function injectProductMetaIntoHtml(baseHtml, product, origin, manifest = null) {
  let html = String(baseHtml || '')
    .replaceAll('__SITE_URL__', origin)
    .replaceAll('__OG_IMAGE__', origin ? `${origin}/og/ssc-share.jpg` : '/og/ssc-share.jpg')

  if (!product) {
    return html
  }

  const priceLabel = formatMoney(product.price)
  const pageTitle = `${product.name} — Stylish Steps Collection`
  const ogTitle = priceLabel
    ? `${product.name} (${priceLabel}) — Stylish Steps Collection`
    : pageTitle
  const rawDescription =
    product.description?.trim() ||
    `${product.name}${priceLabel ? ` (${priceLabel})` : ''} from Stylish Steps Collection — considered fashion and customisation in Accra.`
  const description = truncateText(rawDescription, 158)
  const canonicalUrl = origin ? `${origin}/product/${product.slug}` : `/product/${product.slug}`
  const imageUrl = resolveAbsoluteImageUrl(product, origin, manifest)
  const imageAlt = `${product.name} — Stylish Steps Collection`
  const imageType = inferImageMimeType(imageUrl)
  const inStock = Number(product.stock_quantity ?? 1) > 0

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtmlAttr(pageTitle)}</title>`)
  html = replaceOrAppendMeta(html, 'name', 'description', description)
  html = replaceOrAppendMeta(html, 'property', 'og:type', 'product')
  html = replaceOrAppendMeta(html, 'property', 'og:site_name', 'Stylish Steps Collection')
  html = replaceOrAppendMeta(html, 'property', 'og:title', ogTitle)
  html = replaceOrAppendMeta(html, 'property', 'og:description', description)
  html = replaceOrAppendMeta(html, 'property', 'og:url', canonicalUrl)
  html = replaceOrAppendMeta(html, 'property', 'og:image', imageUrl)
  html = replaceOrAppendMeta(html, 'property', 'og:image:alt', imageAlt)

  // Clear homepage-specific image dimensions so product photos aren't rejected for mismatch.
  html = html
    .replace(/\s*<meta\s+property=["']og:image:width["'][^>]*\/?>/gi, '')
    .replace(/\s*<meta\s+property=["']og:image:height["'][^>]*\/?>/gi, '')
  if (imageType) {
    html = replaceOrAppendMeta(html, 'property', 'og:image:type', imageType)
  } else {
    html = html.replace(/\s*<meta\s+property=["']og:image:type["'][^>]*\/?>/gi, '')
  }

  html = replaceOrAppendMeta(html, 'name', 'twitter:card', 'summary_large_image')
  html = replaceOrAppendMeta(html, 'name', 'twitter:title', ogTitle)
  html = replaceOrAppendMeta(html, 'name', 'twitter:description', description)
  html = replaceOrAppendMeta(html, 'name', 'twitter:image', imageUrl)
  html = replaceOrAppendMeta(html, 'name', 'twitter:image:alt', imageAlt)

  html = replaceOrAppendMeta(html, 'property', 'product:price:amount', Number(product.price || 0).toFixed(2))
  html = replaceOrAppendMeta(html, 'property', 'product:price:currency', 'GHS')
  html = replaceOrAppendMeta(html, 'property', 'product:availability', inStock ? 'in stock' : 'out of stock')

  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  if (/<link\s+rel=["']canonical["'][^>]*\/?>/i.test(html)) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*\/?>/i, canonicalTag)
  } else {
    html = html.replace('</head>', `    ${canonicalTag}\n  </head>`)
  }

  const schemaData = {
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
      price: Number(product.price || 0).toFixed(2),
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }
  const safeJsonLd = JSON.stringify(schemaData).replace(/</g, '\\u003c')
  const jsonLdScript = `<script id="ssc-product-jsonld" type="application/ld+json">${safeJsonLd}</script>`
  if (/<script\s+id=["']ssc-product-jsonld["'][\s\S]*?<\/script>/i.test(html)) {
    html = html.replace(/<script\s+id=["']ssc-product-jsonld["'][\s\S]*?<\/script>/i, jsonLdScript)
  } else {
    html = html.replace('</head>', `    ${jsonLdScript}\n  </head>`)
  }

  return html
}
