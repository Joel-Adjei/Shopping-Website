import { ArrowDown, ArrowRight, ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { studioImages } from '../assets/asset'
import BrandLoader from '../components/BrandLoader'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import ShopFilters from '../components/ShopFilters'
import { isSupabaseConfigured } from '../lib/supabase'
import { useCatalogStore } from '../stores/useCatalogStore'
import {
  ALL_CATEGORIES,
  applyFilters,
  useShopFilterStore,
  type SortOption,
} from '../stores/useShopFilterStore'
import { eyebrow, focusRing } from '../lib/ui'

export default function ShopPage() {
  const products = useCatalogStore((state) => state.products)
  const categoryNames = useCatalogStore((state) => state.categoryNames)
  const isLoading = useCatalogStore((state) => state.isLoading)

  const search = useShopFilterStore((state) => state.search)
  const category = useShopFilterStore((state) => state.category)
  const sort = useShopFilterStore((state) => state.sort)
  const priceMin = useShopFilterStore((state) => state.priceMin)
  const priceMax = useShopFilterStore((state) => state.priceMax)
  const sizes = useShopFilterStore((state) => state.sizes)
  const colors = useShopFilterStore((state) => state.colors)
  const tags = useShopFilterStore((state) => state.tags)
  const inStock = useShopFilterStore((state) => state.inStock)
  const customisable = useShopFilterStore((state) => state.customisable)
  const setSearch = useShopFilterStore((state) => state.setSearch)
  const setSort = useShopFilterStore((state) => state.setSort)
  const reset = useShopFilterStore((state) => state.reset)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const visible = useMemo(
    () =>
      applyFilters(
        products,
        { search, category, priceMin, priceMax, sizes, colors, tags, inStock, customisable },
        sort,
      ),
    [products, search, category, priceMin, priceMax, sizes, colors, tags, inStock, customisable, sort],
  )

  const activeCount =
    (category !== ALL_CATEGORIES ? 1 : 0) +
    (priceMin !== null || priceMax !== null ? 1 : 0) +
    sizes.length +
    colors.length +
    tags.length +
    (inStock ? 1 : 0) +
    (customisable ? 1 : 0)

  return (
    <main>
      <section className="tone-dark relative isolate flex min-h-[260px] items-center justify-center overflow-hidden bg-navy-950 px-5 py-14 text-center text-cream-50 sm:min-h-[330px] sm:px-[4%] sm:py-20 lg:min-h-[380px] lg:px-[5.4%]">
        <img
          src={studioImages.allProductsBanner}
          alt="Stylish Steps Collection featuring tailored suiting, leather brogues, briefcase, wristwatch, engraved jewellery, embroidered cap, diary, bottle, and sweatshirt"
          loading="eager"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-navy-950/55 bg-linear-to-t from-navy-950/85 via-navy-950/45 to-navy-950/50"
        />

        <Reveal className="mx-auto flex max-w-[660px] flex-col items-center">
          <span className={`${eyebrow} justify-center text-gold-300`}>
            A WARDROBE, REFINED
          </span>
          <h1 className="mt-4 font-serif text-[clamp(2.6rem,5vw,4rem)] font-bold leading-[1.06] tracking-[-0.04em] text-cream-50">
            Pieces to{' '}
            <em className="bg-linear-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text font-serif font-bold italic text-transparent">
              keep.
            </em>
          </h1>
          <p className="mt-3 max-w-[440px] text-sm leading-relaxed text-cream-100/88 sm:text-[15px]">
            Designed to move with you. Chosen to stay with you.
          </p>
        </Reveal>
      </section>

      <div className="sticky top-[72px] z-20 border-b border-navy-900/10 bg-cream-100/92 px-5 py-3.5 backdrop-blur-xl sm:top-[78px] sm:px-[4%] lg:top-[86px] lg:px-[5.4%]">
        <div className="relative mx-auto max-w-[540px]">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-900/45"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suits, shoes, leather bags, gifts..."
            aria-label="Search collection"
            className={`w-full rounded-sm border border-navy-900/15 bg-cream-50/85 py-2.5 pl-11 pr-10 text-sm text-navy-900 outline-none transition placeholder:text-navy-900/45 focus:border-gold-500 focus:bg-cream-50 focus:ring-4 focus:ring-gold-500/10 ${focusRing} [&::-webkit-search-cancel-button]:hidden`}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className={`absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-sm text-navy-900/55 transition-colors hover:bg-navy-900/8 hover:text-navy-900 ${focusRing}`}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>

      <section className="px-5 pb-14 pt-8 sm:px-[4%] sm:pb-20 sm:pt-10 lg:px-[5.4%] lg:pb-24">
        {!isSupabaseConfigured && (
          <div className="mb-6 flex items-center gap-2.5 rounded-sm border border-gold-500/30 bg-linear-to-r from-gold-100/80 via-cream-100 to-cream-200 px-4 py-3 text-xs leading-relaxed text-navy-900/80 sm:text-sm">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" />
            Preview mode — connect Supabase to load your live catalogue and accept real orders.
          </div>
        )}

        <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-[168px] max-h-[calc(100vh-188px)] overflow-y-auto pr-1 [scrollbar-width:thin]">
              <ShopFilters products={products} categoryNames={categoryNames} />
            </div>
          </aside>

          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/10 pb-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-medium uppercase tracking-[0.14em] text-navy-900/65">
                  Showing {visible.length} of {products.length} pieces
                </span>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((open) => !open)}
                  aria-expanded={filtersOpen}
                  className={`inline-flex items-center gap-2 rounded-full border border-navy-900/15 bg-cream-50/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-navy-800 transition-colors hover:border-gold-500/60 lg:hidden ${focusRing}`}
                >
                  <SlidersHorizontal size={14} className="text-gold-600" />
                  Filters
                  {activeCount > 0 && (
                    <span className="grid h-4 min-w-4 place-items-center rounded-full bg-forest-700 px-1 text-[11px] text-cream-50">
                      {activeCount}
                    </span>
                  )}
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-navy-900/75">
                <span className="uppercase tracking-[0.12em]">Sort</span>
                <span className="relative">
                  <select
                    className="max-w-[155px] cursor-pointer appearance-none bg-transparent pr-5 text-sm font-medium text-navy-900 outline-none"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortOption)}
                    aria-label="Sort products"
                  >
                    <option value="featured">Featured</option>
                    <option value="price-low">Price: low to high</option>
                    <option value="price-high">Price: high to low</option>
                    <option value="name">Name</option>
                  </select>
                  <ChevronDown
                    size={13}
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-navy-900/50"
                  />
                </span>
              </label>
            </div>

            {filtersOpen && (
              <div className="mb-6 border border-navy-900/10 bg-cream-50/55 p-4 backdrop-blur-sm lg:hidden">
                <ShopFilters
                  products={products}
                  categoryNames={categoryNames}
                  resultCount={visible.length}
                  onDone={() => setFiltersOpen(false)}
                />
              </div>
            )}

            {isLoading && (
              <BrandLoader variant="inline" />
            )}

            <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 md:gap-x-[18px] md:gap-y-[42px]">
              {visible.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>

            {!visible.length && (
              <div className="py-16 text-center text-sm text-navy-900/65">
                <p className="mb-4">No pieces found for this edit.</p>
                <button
                  className="inline-flex items-center gap-2 border-b border-gold-500/50 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-navy-800 transition-colors hover:border-forest-700 hover:text-forest-700"
                  onClick={reset}
                >
                  Clear filters <ArrowRight size={15} />
                </button>
              </div>
            )}

            <div className="mt-12 flex items-center justify-between gap-3 border-t border-navy-900/10 pt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-navy-900/60 sm:mt-14 sm:text-xs">
              <span>SHOWING {visible.length} CONSIDERED PIECES</span>
              <span className="hidden items-center gap-1.5 sm:flex">
                MADE FOR YOUR EVERYDAY <ArrowDown size={13} />
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
