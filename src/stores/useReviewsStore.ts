import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { ProductReview } from '../types'

type ReviewInput = {
  productId: string
  authorName: string
  rating: number
  body: string
}

type ReviewsState = {
  byProduct: Record<string, ProductReview[]>
  hiddenIds: Record<string, boolean>
  loading: Record<string, boolean>
  loaded: Record<string, boolean>
  error: Record<string, string>
  allReviews: ProductReview[]
  allLoading: boolean
  allLoaded: boolean
  allError: string
  load: (productId: string, force?: boolean) => Promise<void>
  loadAll: (force?: boolean) => Promise<void>
  // Resolves to an error message, or null on success.
  add: (input: ReviewInput) => Promise<string | null>
  setReviewHidden: (reviewId: string, productId: string, isHidden: boolean) => Promise<string | null>
  deleteReview: (reviewId: string, productId: string) => Promise<string | null>
}

const HIDDEN_STORAGE_KEY = 'ssc_hidden_reviews'
const BASE_FIELDS = 'id,product_id,author_name,rating,body,created_at'
let supportsHiddenColumn = true

const isMissingHiddenColumn = (error: { code?: string; message: string } | null) =>
  Boolean(error && (error.code === '42703' || /is_hidden/i.test(error.message)))

function readStoredHiddenIds(): Record<string, boolean> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(HIDDEN_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, boolean>) : {}
  } catch {
    return {}
  }
}

function writeStoredHiddenIds(map: Record<string, boolean>) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(HIDDEN_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota errors.
  }
}

export function isReviewHidden(review: ProductReview, hiddenIds: Record<string, boolean>): boolean {
  return Boolean(review.is_hidden || hiddenIds[review.id])
}

const friendlyError = (error: { code?: string; message: string }): string => {
  if (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /could not find the table|schema cache/i.test(error.message)
  )
    return 'Reviews are not enabled yet. Apply supabase/migrations/005_product_reviews.sql.'
  if (error.code === '23503')
    return 'This piece is not in the live catalogue yet, so the review could not be saved.'
  if (error.code === '42501' || /row-level security/i.test(error.message))
    return 'Permission denied or the product is hidden. Check admin review permissions or set the product live first.'
  return error.message
}

const selectFields = () => (supportsHiddenColumn ? `${BASE_FIELDS},is_hidden` : BASE_FIELDS)

export const useReviewsStore = create<ReviewsState>()((set, get) => ({
  byProduct: {},
  hiddenIds: readStoredHiddenIds(),
  loading: {},
  loaded: {},
  error: {},
  allReviews: [],
  allLoading: false,
  allLoaded: false,
  allError: '',

  load: async (productId, force = false) => {
    if (get().loading[productId] || (get().loaded[productId] && !force)) return
    if (!supabase) {
      set((state) => ({ loaded: { ...state.loaded, [productId]: true } }))
      return
    }
    set((state) => ({ loading: { ...state.loading, [productId]: true } }))

    const runQuery = (fields: string) =>
      supabase!
        .from('product_reviews')
        .select(fields)
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
        .limit(100)

    let { data, error } = await runQuery(selectFields())
    if (supportsHiddenColumn && isMissingHiddenColumn(error)) {
      supportsHiddenColumn = false
      ;({ data, error } = await runQuery(selectFields()))
    }

    set((state) => ({
      loading: { ...state.loading, [productId]: false },
      loaded: { ...state.loaded, [productId]: true },
      byProduct: error
        ? state.byProduct
        : { ...state.byProduct, [productId]: (data ?? []) as unknown as ProductReview[] },
      error: { ...state.error, [productId]: error ? friendlyError(error) : '' },
    }))
  },

  loadAll: async (force = false) => {
    if (get().allLoading || (get().allLoaded && !force)) return
    if (!supabase) {
      const localReviews = Object.values(get().byProduct)
        .flat()
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      set({
        allReviews: localReviews,
        allLoading: false,
        allLoaded: true,
        allError: '',
      })
      return
    }
    set({ allLoading: true, allError: '' })

    const runQuery = (fields: string) =>
      supabase!
        .from('product_reviews')
        .select(fields)
        .order('created_at', { ascending: false })
        .limit(500)

    let { data, error } = await runQuery(selectFields())
    if (supportsHiddenColumn && isMissingHiddenColumn(error)) {
      supportsHiddenColumn = false
      ;({ data, error } = await runQuery(selectFields()))
    }

    set((state) => ({
      allLoading: false,
      allLoaded: true,
      allReviews: error ? state.allReviews : ((data ?? []) as unknown as ProductReview[]),
      allError: error ? friendlyError(error) : '',
    }))
  },

  add: async (input) => {
    const authorName = input.authorName.trim()
    const body = input.body.trim() || null
    const rating = Math.round(input.rating)
    if (!authorName || rating < 1 || rating > 5) return 'Please add your name and a star rating.'

    if (!supabase) {
      const review: ProductReview = {
        id: crypto.randomUUID(),
        product_id: input.productId,
        author_name: authorName,
        rating,
        body,
        created_at: new Date().toISOString(),
        is_hidden: false,
      }
      set((state) => ({
        loaded: { ...state.loaded, [input.productId]: true },
        byProduct: {
          ...state.byProduct,
          [input.productId]: [review, ...(state.byProduct[input.productId] ?? [])],
        },
        allReviews: [review, ...state.allReviews],
      }))
      return null
    }

    const insertQuery = (fields: string) =>
      supabase!
        .from('product_reviews')
        .insert({ product_id: input.productId, author_name: authorName, rating, body })
        .select(fields)
        .single()

    let { data, error } = await insertQuery(selectFields())
    if (supportsHiddenColumn && isMissingHiddenColumn(error)) {
      supportsHiddenColumn = false
      ;({ data, error } = await insertQuery(selectFields()))
    }
    if (error) return friendlyError(error)

    const saved = data as unknown as ProductReview
    set((state) => ({
      loaded: { ...state.loaded, [input.productId]: true },
      error: { ...state.error, [input.productId]: '' },
      byProduct: {
        ...state.byProduct,
        [input.productId]: [saved, ...(state.byProduct[input.productId] ?? [])],
      },
      allReviews: [saved, ...state.allReviews],
    }))
    return null
  },

  setReviewHidden: async (reviewId, productId, isHidden) => {
    const updateLocal = () => {
      set((state) => {
        const nextHiddenIds = { ...state.hiddenIds }
        if (isHidden) {
          nextHiddenIds[reviewId] = true
        } else {
          delete nextHiddenIds[reviewId]
        }
        writeStoredHiddenIds(nextHiddenIds)

        return {
          hiddenIds: nextHiddenIds,
          byProduct: {
            ...state.byProduct,
            [productId]: (state.byProduct[productId] ?? []).map((r) =>
              r.id === reviewId ? { ...r, is_hidden: isHidden } : r,
            ),
          },
          allReviews: state.allReviews.map((r) =>
            r.id === reviewId ? { ...r, is_hidden: isHidden } : r,
          ),
        }
      })
    }

    if (!supabase || !supportsHiddenColumn) {
      updateLocal()
      return null
    }

    const { error } = await supabase
      .from('product_reviews')
      .update({ is_hidden: isHidden })
      .eq('id', reviewId)

    if (error) {
      if (isMissingHiddenColumn(error)) {
        supportsHiddenColumn = false
        updateLocal()
        return null
      }
      return friendlyError(error)
    }

    updateLocal()
    return null
  },

  deleteReview: async (reviewId, productId) => {
    if (supabase) {
      const { error } = await supabase.from('product_reviews').delete().eq('id', reviewId)
      if (error) return friendlyError(error)
    }

    set((state) => {
      const nextHiddenIds = { ...state.hiddenIds }
      delete nextHiddenIds[reviewId]
      writeStoredHiddenIds(nextHiddenIds)

      return {
        hiddenIds: nextHiddenIds,
        byProduct: {
          ...state.byProduct,
          [productId]: (state.byProduct[productId] ?? []).filter((r) => r.id !== reviewId),
        },
        allReviews: state.allReviews.filter((r) => r.id !== reviewId),
      }
    })
    return null
  },
}))
