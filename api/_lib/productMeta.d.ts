import type { IncomingHttpHeaders } from 'node:http'

export type ProductMetaRecord = {
  id?: string
  name: string
  slug: string
  description?: string | null
  price: number
  stock_quantity?: number
  image_url?: string | null
  images?: string[] | null
}

export const DEMO_PRODUCT_META: ProductMetaRecord[]

export function resolveOrigin(headers?: IncomingHttpHeaders, fallbackSiteUrl?: string): string

export function resolveAbsoluteImageUrl(
  product: ProductMetaRecord | null,
  origin: string,
  manifest?: Record<string, { file?: string }> | null,
): string

export function fetchProductForMeta(params: {
  slug: string
  supabaseUrl?: string
  supabaseKey?: string
}): Promise<ProductMetaRecord | null>

export function injectProductMetaIntoHtml(
  baseHtml: string,
  product: ProductMetaRecord | null,
  origin: string,
  manifest?: Record<string, { file?: string }> | null,
): string
