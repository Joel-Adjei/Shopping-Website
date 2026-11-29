import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdminProductsStore } from "../../stores/useAdminProductsStore";
import { isReviewHidden, useReviewsStore } from "../../stores/useReviewsStore";
import { money } from "../../util/export";
import {
  accentText,
  btnPrimary,
  btnSecondary,
  eyebrow,
  fieldInput,
  panel,
  tableCell,
  tableHead,
} from "../../lib/ui";

type RatingChartTab = "byProduct" | "starDistribution";
type RatingSortMode = "highest" | "mostReviewed" | "lowest";
type StockHealthKey = "all" | "healthy" | "low" | "out";
type SortBy = "stockAsc" | "ratingDesc" | "reviewsDesc" | "priceDesc" | "newest";

type ProductRatingStat = {
  productId: string;
  name: string;
  categoryName: string;
  avgRating: number;
  reviewCount: number;
  fiveStarCount: number;
  latestReviewAt: string;
};

const PRICE_BANDS = [
  { id: "under300", label: "Under GHS 300", min: 0, max: 299.99 },
  { id: "300to699", label: "GHS 300 – 699", min: 300, max: 699.99 },
  { id: "700to1199", label: "GHS 700 – 1,199", min: 700, max: 1199.99 },
  { id: "1200plus", label: "GHS 1,200+", min: 1200, max: Infinity },
] as const;

function AdminDashboardPage() {
  const products = useAdminProductsStore((state) => state.products);
  const categories = useAdminProductsStore((state) => state.categories);
  const loading = useAdminProductsStore((state) => state.loading);
  const error = useAdminProductsStore((state) => state.error);
  const load = useAdminProductsStore((state) => state.load);

  const allReviews = useReviewsStore((state) => state.allReviews);
  const hiddenIds = useReviewsStore((state) => state.hiddenIds);
  const reviewsLoading = useReviewsStore((state) => state.allLoading);
  const reviewsError = useReviewsStore((state) => state.allError);
  const loadAllReviews = useReviewsStore((state) => state.loadAll);

  const [ratingTab, setRatingTab] = useState<RatingChartTab>("byProduct");
  const [ratingSort, setRatingSort] = useState<RatingSortMode>("highest");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [selectedStarTier, setSelectedStarTier] = useState<number | null>(null);

  const [stockFilter, setStockFilter] = useState<StockHealthKey>("all");
  const [hoveredStockKey, setHoveredStockKey] = useState<Exclude<StockHealthKey, "all"> | null>(null);
  const [selectedPriceBand, setSelectedPriceBand] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("stockAsc");

  useEffect(() => {
    void load();
    void loadAllReviews();
  }, [load, loadAllReviews]);

  function refreshDashboard() {
    void load();
    void loadAllReviews(true);
  }

  const categoryNameMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  // Top-level summary metrics (Active catalogue + Stock attention)
  const summary = useMemo(() => {
    const totalProducts = products.length;
    const activeProducts = products.filter((p) => p.is_active);
    const hiddenCount = totalProducts - activeProducts.length;
    const featuredCount = products.filter((p) => p.is_featured).length;
    const outOfStockCount = products.filter((p) => p.stock_quantity <= 0).length;
    const lowStockCount = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= 5).length;

    return {
      totalProducts,
      activeCount: activeProducts.length,
      hiddenCount,
      featuredCount,
      outOfStockCount,
      lowStockCount,
    };
  }, [products]);

  // Aggregate visible product ratings from all loaded reviews
  const visibleReviews = useMemo(
    () => allReviews.filter((r) => !isReviewHidden(r, hiddenIds)),
    [allReviews, hiddenIds],
  );

  const { productRatingStats, ratingMap, ratingSummary, starTiers } = useMemo(() => {
    const productById = new Map(products.map((p) => [p.id, p]));
    const grouped = new Map<
      string,
      { sum: number; count: number; fiveStars: number; latest: string }
    >();

    const tierCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRatingSum = 0;

    for (const review of visibleReviews) {
      const clamped = Math.min(5, Math.max(1, Math.round(review.rating)));
      tierCounts[clamped] = (tierCounts[clamped] ?? 0) + 1;
      totalRatingSum += clamped;

      const current = grouped.get(review.product_id) ?? {
        sum: 0,
        count: 0,
        fiveStars: 0,
        latest: review.created_at,
      };
      current.sum += clamped;
      current.count += 1;
      if (clamped === 5) current.fiveStars += 1;
      if (new Date(review.created_at).getTime() > new Date(current.latest).getTime()) {
        current.latest = review.created_at;
      }
      grouped.set(review.product_id, current);
    }

    const stats: ProductRatingStat[] = [];
    const lookup = new Map<string, { avg: number; count: number; fiveStarCount: number }>();

    for (const [productId, data] of grouped.entries()) {
      const product = productById.get(productId);
      if (!product) continue;
      const avg = data.sum / data.count;
      lookup.set(productId, { avg, count: data.count, fiveStarCount: data.fiveStars });
      stats.push({
        productId,
        name: product.name,
        categoryName:
          (product.category_id && categoryNameMap[product.category_id]) || "Uncategorised",
        avgRating: avg,
        reviewCount: data.count,
        fiveStarCount: data.fiveStars,
        latestReviewAt: data.latest,
      });
    }

    const total = visibleReviews.length;
    const tiers = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: tierCounts[stars] ?? 0,
      percent: total > 0 ? Math.round(((tierCounts[stars] ?? 0) / total) * 100) : 0,
    }));

    return {
      productRatingStats: stats,
      ratingMap: lookup,
      ratingSummary: {
        total,
        avg: total > 0 ? totalRatingSum / total : 0,
        reviewedProductCount: stats.length,
        fiveStarShare: total > 0 ? Math.round(((tierCounts[5] ?? 0) / total) * 100) : 0,
      },
      starTiers: tiers,
    };
  }, [visibleReviews, categoryNameMap, products]);

  // Sorted bars for the Product Rating chart
  const chartedRatings = useMemo(() => {
    const copy = [...productRatingStats];
    copy.sort((a, b) => {
      if (ratingSort === "mostReviewed") {
        return b.reviewCount - a.reviewCount || b.avgRating - a.avgRating;
      }
      if (ratingSort === "lowest") {
        return a.avgRating - b.avgRating || b.reviewCount - a.reviewCount;
      }
      return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount;
    });
    return copy.slice(0, 8);
  }, [productRatingStats, ratingSort]);

  const activeHoverProduct = useMemo(() => {
    const targetId = hoveredProductId ?? selectedProductId;
    if (!targetId) return null;
    return productRatingStats.find((item) => item.productId === targetId) ?? null;
  }, [hoveredProductId, productRatingStats, selectedProductId]);

  // Stock health donut segments
  const stockSegments = useMemo(() => {
    const healthy = products.filter((p) => p.stock_quantity > 5).length;
    const low = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= 5).length;
    const out = products.filter((p) => p.stock_quantity <= 0).length;
    const total = Math.max(products.length, 1);

    const items = [
      {
        key: "healthy" as const,
        label: "Healthy stock",
        sub: "> 5 units",
        count: healthy,
        percent: Math.round((healthy / total) * 100),
        color: "#115331",
        dotClass: "bg-forest-700",
      },
      {
        key: "low" as const,
        label: "Low stock",
        sub: "1 – 5 units",
        count: low,
        percent: Math.round((low / total) * 100),
        color: "#b6894a",
        dotClass: "bg-gold-500",
      },
      {
        key: "out" as const,
        label: "Out of stock",
        sub: "0 units",
        count: out,
        percent: Math.round((out / total) * 100),
        color: "#8c2f2f",
        dotClass: "bg-red-800",
      },
    ];
    return { items, total: products.length };
  }, [products]);

  const focusedStockSegment = useMemo(() => {
    const key = hoveredStockKey ?? (stockFilter !== "all" ? stockFilter : null);
    if (!key) return null;
    return stockSegments.items.find((s) => s.key === key) ?? null;
  }, [hoveredStockKey, stockFilter, stockSegments.items]);

  // Price band distribution
  const priceBandStats = useMemo(() => {
    const total = Math.max(products.length, 1);
    const rows = PRICE_BANDS.map((band) => {
      const matching = products.filter((p) => p.price >= band.min && p.price <= band.max);
      const units = matching.reduce((sum, p) => sum + Math.max(0, p.stock_quantity), 0);
      return {
        ...band,
        count: matching.length,
        share: Math.round((matching.length / total) * 100),
        units,
      };
    });
    const maxCount = Math.max(...rows.map((r) => r.count), 1);
    return { rows, maxCount };
  }, [products]);

  // Products matching a clicked star tier (when filtered by star tier)
  const productIdsMatchingStarTier = useMemo(() => {
    if (selectedStarTier === null) return null;
    const ids = new Set<string>();
    for (const review of visibleReviews) {
      if (Math.round(review.rating) === selectedStarTier) {
        ids.add(review.product_id);
      }
    }
    return ids;
  }, [visibleReviews, selectedStarTier]);

  // Filtered and sorted watchlist products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedProductId && p.id !== selectedProductId) return false;
        if (productIdsMatchingStarTier && !productIdsMatchingStarTier.has(p.id)) return false;
        if (stockFilter === "healthy" && p.stock_quantity <= 5) return false;
        if (stockFilter === "low" && (p.stock_quantity <= 0 || p.stock_quantity > 5)) return false;
        if (stockFilter === "out" && p.stock_quantity > 0) return false;
        if (selectedPriceBand) {
          const band = PRICE_BANDS.find((b) => b.id === selectedPriceBand);
          if (band && (p.price < band.min || p.price > band.max)) return false;
        }
        if (q) {
          const catName = (p.category_id && categoryNameMap[p.category_id]) || "";
          const haystack = `${p.name} ${catName} ${p.tags.join(" ")}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const ratingA = ratingMap.get(a.id)?.avg ?? 0;
        const ratingB = ratingMap.get(b.id)?.avg ?? 0;
        const countA = ratingMap.get(a.id)?.count ?? 0;
        const countB = ratingMap.get(b.id)?.count ?? 0;

        if (sortBy === "ratingDesc") return ratingB - ratingA || countB - countA;
        if (sortBy === "reviewsDesc") return countB - countA || ratingB - ratingA;
        if (sortBy === "priceDesc") return b.price - a.price;
        if (sortBy === "newest") {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        }
        return a.stock_quantity - b.stock_quantity || b.price - a.price;
      });
  }, [
    categoryNameMap,
    productIdsMatchingStarTier,
    products,
    ratingMap,
    searchQuery,
    selectedPriceBand,
    selectedProductId,
    sortBy,
    stockFilter,
  ]);

  const hasActiveFilters =
    selectedProductId !== null ||
    selectedStarTier !== null ||
    stockFilter !== "all" ||
    selectedPriceBand !== null ||
    searchQuery.trim() !== "";

  function clearAllFilters() {
    setSelectedProductId(null);
    setSelectedStarTier(null);
    setStockFilter("all");
    setSelectedPriceBand(null);
    setSearchQuery("");
  }

  // SVG Donut geometry
  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let cumulativeArc = 0;

  // Product Rating SVG Chart geometry (0.0 to 5.0 stars)
  const svgWidth = 640;
  const svgHeight = 240;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 40;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const barSlotWidth = chartedRatings.length ? plotWidth / chartedRatings.length : plotWidth;
  const barWidth = Math.min(44, Math.max(18, barSlotWidth * 0.48));
  const avgRatingY = padTop + plotHeight - (ratingSummary.avg / 5) * plotHeight;

  const isBusy = loading || reviewsLoading;

  return (
    <div className="mx-auto my-6 max-w-[1140px] sm:my-8 lg:my-10">
      {/* Top Header Row */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className={eyebrow}>SSC / DASHBOARD</span>
          <h1 className="mb-2 mt-3 font-serif text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1.06] tracking-[-0.035em] text-navy-900">
            Store <em className={accentText}>overview.</em>
          </h1>
          <p className="text-sm text-navy-900/70">
            Catalogue readiness, customer product ratings, and stock health across your store.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={refreshDashboard}
            disabled={isBusy}
            className={`${btnSecondary} min-h-[42px] whitespace-nowrap px-4 py-2`}
          >
            <RefreshCw size={14} className={isBusy ? "animate-spin" : ""} />
            {isBusy ? "Syncing…" : "Refresh"}
          </button>
          <Link to="/admin/products/new" className={`${btnPrimary} min-h-[42px] whitespace-nowrap px-5 py-2`}>
            <Plus size={15} /> Add product
          </Link>
        </div>
      </div>

      {(error || reviewsError) && (
        <div
          role="alert"
          className="mt-6 rounded-sm border border-red-900/25 bg-red-900/5 px-4 py-3 text-xs leading-relaxed text-red-900"
        >
          {error || reviewsError}
        </div>
      )}

      {/* 3-Column KPI Strip */}
      <section aria-label="Key store metrics" className="mt-7 grid gap-3 sm:grid-cols-3 lg:gap-4">
        <div className={`${panel} flex flex-col justify-between gap-2.5 p-4 sm:p-5`}>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/60">
            Active catalogue
          </span>
          <strong className="font-serif text-[clamp(1.45rem,2.5vw,1.95rem)] font-bold leading-none tabular-nums text-navy-900">
            {loading && !products.length ? "—" : `${summary.activeCount} / ${summary.totalProducts}`}
          </strong>
          <span className="text-xs tabular-nums text-navy-900/65">
            {summary.featuredCount} featured · {summary.hiddenCount} hidden
          </span>
        </div>

        <div className={`${panel} flex flex-col justify-between gap-2.5 p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/60">
              Stock attention
            </span>
            {summary.outOfStockCount + summary.lowStockCount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-gold-700">
                <AlertTriangle size={12} /> Restock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-forest-700">
                <CheckCircle2 size={12} /> Nominal
              </span>
            )}
          </div>
          <strong className="font-serif text-[clamp(1.45rem,2.5vw,1.95rem)] font-bold leading-none tabular-nums text-navy-900">
            {loading && !products.length
              ? "—"
              : summary.outOfStockCount + summary.lowStockCount}
          </strong>
          <span className="text-xs tabular-nums text-navy-900/65">
            {summary.outOfStockCount} out · {summary.lowStockCount} low (≤ 5)
          </span>
        </div>

        <div className={`${panel} flex flex-col justify-between gap-2.5 p-4 sm:p-5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/60">
              Product rating
            </span>
            {ratingSummary.total > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums text-gold-700">
                <Star size={12} className="fill-gold-500 text-gold-500" /> {ratingSummary.fiveStarShare}% 5★
              </span>
            )}
          </div>
          <strong className="font-serif text-[clamp(1.45rem,2.5vw,1.95rem)] font-bold leading-none tabular-nums text-navy-900">
            {reviewsLoading && !ratingSummary.total
              ? "—"
              : ratingSummary.total > 0
                ? `${ratingSummary.avg.toFixed(1)} / 5`
                : "No ratings"}
          </strong>
          <span className="text-xs tabular-nums text-navy-900/65">
            {ratingSummary.total} review{ratingSummary.total === 1 ? "" : "s"} across{" "}
            {ratingSummary.reviewedProductCount} piece
            {ratingSummary.reviewedProductCount === 1 ? "" : "s"}
          </span>
        </div>
      </section>

      {/* Main Analytics Row: Product Rating Chart + Stock Health & Price Tiers */}
      {loading && !products.length ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className={`${panel} h-[370px] animate-pulse p-5`} />
          <div className={`${panel} h-[370px] animate-pulse p-5`} />
        </div>
      ) : products.length === 0 ? (
        <div className={`${panel} mt-6 px-5 py-14 text-center`}>
          <Package size={28} className="mx-auto mb-3 text-gold-500" />
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            Your catalogue has no products yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-navy-900/65">
            Add products to track stock health, price tiers, and customer product ratings.
          </p>
          <Link to="/admin/products/new" className={`${btnPrimary} mt-5`}>
            <Plus size={15} /> Add first product
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            {/* Interactive Product Rating Chart Card */}
            <div className={`${panel} flex flex-col justify-between p-4 sm:p-6`}>
              <div>
                <div className="flex flex-col justify-between gap-3 border-b border-navy-900/10 pb-4 sm:flex-row sm:items-start">
                  <div>
                    <span className={eyebrow}>CUSTOMER FEEDBACK</span>
                    <h2 className="mt-1.5 font-serif text-[22px] font-bold text-navy-900 sm:text-[24px]">
                      Product ratings
                    </h2>
                  </div>

                  {/* Chart View Mode Switcher */}
                  <div
                    role="tablist"
                    aria-label="Rating chart view"
                    className="inline-flex w-fit items-center gap-1 rounded-md border border-navy-900/10 bg-cream-200/70 p-1"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ratingTab === "byProduct"}
                      onClick={() => setRatingTab("byProduct")}
                      className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        ratingTab === "byProduct"
                          ? "bg-cream-100 font-semibold text-navy-900 shadow-xs"
                          : "text-navy-900/65 hover:text-navy-900"
                      }`}
                    >
                      By product
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={ratingTab === "starDistribution"}
                      onClick={() => setRatingTab("starDistribution")}
                      className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                        ratingTab === "starDistribution"
                          ? "bg-cream-100 font-semibold text-navy-900 shadow-xs"
                          : "text-navy-900/65 hover:text-navy-900"
                      }`}
                    >
                      Star breakdown
                    </button>
                  </div>
                </div>

                {ratingTab === "byProduct" && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="group"
                      aria-label="Sort product ratings"
                      className="flex flex-wrap items-center gap-1.5"
                    >
                      {(
                        [
                          { key: "highest", label: "Highest rated" },
                          { key: "mostReviewed", label: "Most reviewed" },
                          { key: "lowest", label: "Lowest rated" },
                        ] as const
                      ).map((opt) => {
                        const active = ratingSort === opt.key;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => setRatingSort(opt.key)}
                            className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                              active
                                ? "border-navy-900 bg-navy-900 text-cream-50"
                                : "border-navy-900/12 bg-cream-100/70 text-navy-800/80 hover:border-gold-500/50 hover:text-navy-900"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {(selectedProductId || selectedStarTier !== null) && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProductId(null);
                          setSelectedStarTier(null);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-gold-700 underline-offset-4 hover:underline"
                      >
                        <X size={13} /> Clear rating filter
                      </button>
                    )}
                  </div>
                )}

                {ratingTab === "starDistribution" && selectedStarTier !== null && (
                  <div className="mt-4 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedStarTier(null)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-gold-700 underline-offset-4 hover:underline"
                    >
                      <X size={13} /> Clear {selectedStarTier}★ filter
                    </button>
                  </div>
                )}

                {/* Interactive Inspector Strip */}
                {ratingTab === "byProduct" && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border border-navy-900/8 bg-cream-100/80 px-3.5 py-2.5 text-xs">
                    {activeHoverProduct ? (
                      <>
                        <div className="flex items-center gap-2 font-semibold text-navy-900">
                          <span>{activeHoverProduct.name}</span>
                          <span aria-hidden="true" className="text-navy-900/35">
                            ·
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums text-gold-700">
                            <Star size={12} className="fill-gold-500 text-gold-500" />
                            {activeHoverProduct.avgRating.toFixed(1)} / 5
                          </span>
                        </div>
                        <div className="flex items-center gap-3 tabular-nums text-navy-900/65">
                          <span>{activeHoverProduct.categoryName}</span>
                          <span>
                            {activeHoverProduct.reviewCount} review
                            {activeHoverProduct.reviewCount === 1 ? "" : "s"}
                          </span>
                          <span>{activeHoverProduct.fiveStarCount} five-star</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="text-navy-900/65">
                          {chartedRatings.length
                            ? "Hover a bar for rating detail or click to filter the product list below."
                            : "Customer reviews on storefront product pages populate this chart."}
                        </span>
                        <span className="font-medium tabular-nums text-navy-900/80">
                          Store avg: {ratingSummary.total ? `${ratingSummary.avg.toFixed(1)} ★` : "—"}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Chart Viewport */}
              {ratingTab === "byProduct" ? (
                <div className="mt-4 overflow-x-auto">
                  {chartedRatings.length ? (
                    <svg
                      viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                      className="h-auto min-w-[440px] w-full select-none"
                      role="img"
                      aria-label="Product average ratings interactive bar chart"
                    >
                      {/* Y-Axis Gridlines (1★ to 5★) */}
                      {[1, 2, 3, 4, 5].map((starTick) => {
                        const y = padTop + plotHeight * (1 - starTick / 5);
                        return (
                          <g key={starTick}>
                            <line
                              x1={padLeft}
                              x2={svgWidth - padRight}
                              y1={y}
                              y2={y}
                              stroke="rgba(11,31,58,0.08)"
                              strokeDasharray="3 4"
                            />
                            <text
                              x={padLeft - 8}
                              y={y + 4}
                              textAnchor="end"
                              className="fill-navy-900/55 text-[10px] tabular-nums"
                            >
                              {starTick}.0★
                            </text>
                          </g>
                        );
                      })}
                      <line
                        x1={padLeft}
                        x2={svgWidth - padRight}
                        y1={padTop + plotHeight}
                        y2={padTop + plotHeight}
                        stroke="rgba(11,31,58,0.12)"
                      />

                      {/* Store Average Benchmark Line */}
                      {ratingSummary.avg > 0 && (
                        <g>
                          <line
                            x1={padLeft}
                            x2={svgWidth - padRight}
                            y1={avgRatingY}
                            y2={avgRatingY}
                            stroke="#b6894a"
                            strokeWidth="1.5"
                            strokeDasharray="5 4"
                          />
                          <text
                            x={svgWidth - padRight}
                            y={Math.max(12, avgRatingY - 5)}
                            textAnchor="end"
                            className="fill-gold-700 text-[9.5px] font-semibold uppercase tracking-[0.08em]"
                          >
                            Avg {ratingSummary.avg.toFixed(1)}★
                          </text>
                        </g>
                      )}

                      {/* Product Rating Bars */}
                      {chartedRatings.map((item, idx) => {
                        const barH = Math.max(6, (item.avgRating / 5) * plotHeight);
                        const x = padLeft + idx * barSlotWidth + (barSlotWidth - barWidth) / 2;
                        const y = padTop + plotHeight - barH;
                        const isSelected = selectedProductId === item.productId;
                        const isHovered = hoveredProductId === item.productId;
                        const dimmed = selectedProductId !== null && !isSelected;

                        const shortLabel =
                          item.name.length > 12 ? `${item.name.slice(0, 11)}…` : item.name;

                        return (
                          <g
                            key={item.productId}
                            role="button"
                            tabIndex={0}
                            aria-label={`${item.name}: ${item.avgRating.toFixed(1)} out of 5 from ${item.reviewCount} reviews`}
                            aria-pressed={isSelected}
                            className="cursor-pointer outline-none"
                            onMouseEnter={() => setHoveredProductId(item.productId)}
                            onMouseLeave={() => setHoveredProductId(null)}
                            onFocus={() => setHoveredProductId(item.productId)}
                            onBlur={() => setHoveredProductId(null)}
                            onClick={() =>
                              setSelectedProductId((curr) =>
                                curr === item.productId ? null : item.productId,
                              )
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedProductId((curr) =>
                                  curr === item.productId ? null : item.productId,
                                );
                              }
                            }}
                          >
                            <rect
                              x={padLeft + idx * barSlotWidth}
                              y={padTop}
                              width={barSlotWidth}
                              height={plotHeight + padBottom}
                              fill="transparent"
                            />
                            {(isHovered || isSelected) && (
                              <rect
                                x={padLeft + idx * barSlotWidth + 4}
                                y={padTop}
                                width={barSlotWidth - 8}
                                height={plotHeight}
                                rx={4}
                                fill="rgba(182, 137, 74, 0.08)"
                              />
                            )}
                            <rect
                              x={x}
                              y={y}
                              width={barWidth}
                              height={barH}
                              rx={3}
                              fill={
                                isSelected
                                  ? "#b6894a"
                                  : isHovered
                                    ? "#115331"
                                    : "#0b1f3a"
                              }
                              opacity={dimmed ? 0.35 : 1}
                              className="transition-all duration-200"
                            />
                            <text
                              x={x + barWidth / 2}
                              y={Math.max(12, y - 6)}
                              textAnchor="middle"
                              className={`text-[10px] tabular-nums ${
                                isSelected || isHovered
                                  ? "fill-navy-900 font-semibold"
                                  : "fill-navy-900/65"
                              }`}
                            >
                              {item.avgRating.toFixed(1)}
                            </text>
                            <text
                              x={x + barWidth / 2}
                              y={svgHeight - 14}
                              textAnchor="middle"
                              className={`text-[10.5px] ${
                                isSelected || isHovered
                                  ? "fill-navy-900 font-semibold"
                                  : "fill-navy-900/65"
                              }`}
                            >
                              {shortLabel}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  ) : (
                    <div className="flex min-h-[220px] flex-col items-center justify-center rounded-sm border border-dashed border-navy-900/12 bg-cream-100/50 px-6 py-10 text-center">
                      <Star size={24} className="mb-3 text-gold-500" />
                      <h3 className="font-serif text-lg font-semibold text-navy-900">
                        No product ratings yet
                      </h3>
                      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-navy-900/60">
                        Once shoppers rate pieces on product pages, average scores and review counts
                        will plot automatically here.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 flex flex-col gap-3">
                  <p className="text-xs text-navy-900/65">
                    Click any star rating tier to filter matching pieces in the table below.
                  </p>
                  {starTiers.map((tier) => {
                    const active = selectedStarTier === tier.stars;
                    return (
                      <button
                        key={tier.stars}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setSelectedStarTier((curr) => (curr === tier.stars ? null : tier.stars))
                        }
                        className={`flex items-center gap-3 rounded-sm border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? "border-gold-500 bg-gold-100/75"
                            : "border-navy-900/8 bg-cream-100/65 hover:border-navy-900/20"
                        }`}
                      >
                        <span className="inline-flex w-12 shrink-0 items-center gap-1 text-xs font-semibold tabular-nums text-navy-900">
                          {tier.stars} <Star size={12} className="fill-gold-500 text-gold-500" />
                        </span>
                        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-navy-900/8">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              active
                                ? "bg-gold-600"
                                : tier.stars >= 4
                                  ? "bg-forest-700"
                                  : tier.stars === 3
                                    ? "bg-gold-500"
                                    : "bg-red-800"
                            }`}
                            style={{ width: `${Math.max(tier.count > 0 ? 4 : 0, tier.percent)}%` }}
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right text-xs font-medium tabular-nums text-navy-900/75">
                          {tier.count} ({tier.percent}%)
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Secondary Chart Panel: Stock Readiness Donut & Price Bands */}
            <div className={`${panel} flex flex-col justify-between gap-5 p-4 sm:p-6`}>
              <div>
                <div className="flex items-start justify-between gap-2 border-b border-navy-900/10 pb-4">
                  <div>
                    <span className={eyebrow}>STOCK READINESS</span>
                    <h2 className="mt-1.5 font-serif text-[22px] font-bold text-navy-900 sm:text-[24px]">
                      Inventory health
                    </h2>
                  </div>
                  {stockFilter !== "all" && (
                    <button
                      type="button"
                      onClick={() => setStockFilter("all")}
                      className="inline-flex items-center gap-1 text-xs font-medium text-gold-700 underline-offset-4 hover:underline"
                    >
                      <X size={13} /> Reset
                    </button>
                  )}
                </div>

                {/* Interactive Donut + Interactive Legend */}
                <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row">
                  <div className="relative h-[144px] w-[144px] shrink-0">
                    <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
                      <circle
                        cx={72}
                        cy={72}
                        r={donutRadius}
                        fill="none"
                        stroke="rgba(11,31,58,0.08)"
                        strokeWidth={14}
                      />
                      {stockSegments.items.map((seg) => {
                        const length =
                          stockSegments.total > 0
                            ? (seg.count / stockSegments.total) * donutCircumference
                            : 0;
                        const offset = -cumulativeArc;
                        cumulativeArc += length;
                        const active =
                          hoveredStockKey === seg.key || stockFilter === seg.key;
                        const dimmed =
                          (hoveredStockKey !== null && hoveredStockKey !== seg.key) ||
                          (stockFilter !== "all" && stockFilter !== seg.key);

                        if (length <= 0) return null;

                        return (
                          <circle
                            key={seg.key}
                            cx={72}
                            cy={72}
                            r={donutRadius}
                            fill="none"
                            stroke={seg.color}
                            strokeWidth={active ? 17 : 14}
                            strokeDasharray={`${Math.max(length - 2, 0)} ${donutCircumference}`}
                            strokeDashoffset={offset}
                            opacity={dimmed ? 0.35 : 1}
                            className="cursor-pointer transition-all duration-200"
                            onMouseEnter={() => setHoveredStockKey(seg.key)}
                            onMouseLeave={() => setHoveredStockKey(null)}
                            onClick={() =>
                              setStockFilter((curr) => (curr === seg.key ? "all" : seg.key))
                            }
                          />
                        );
                      })}
                    </svg>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                      <strong className="font-serif text-2xl font-bold leading-none tabular-nums text-navy-900">
                        {focusedStockSegment ? focusedStockSegment.count : stockSegments.total}
                      </strong>
                      <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy-900/60">
                        {focusedStockSegment ? `${focusedStockSegment.percent}%` : "pieces"}
                      </span>
                    </div>
                  </div>

                  <div className="flex w-full flex-col gap-2">
                    {stockSegments.items.map((seg) => {
                      const active = stockFilter === seg.key;
                      return (
                        <button
                          key={seg.key}
                          type="button"
                          onMouseEnter={() => setHoveredStockKey(seg.key)}
                          onMouseLeave={() => setHoveredStockKey(null)}
                          onClick={() =>
                            setStockFilter((curr) => (curr === seg.key ? "all" : seg.key))
                          }
                          aria-pressed={active}
                          className={`flex items-center justify-between rounded-sm border px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? "border-gold-500 bg-gold-100/70"
                              : "border-navy-900/8 bg-cream-100/60 hover:border-navy-900/20"
                          }`}
                        >
                          <span className="flex items-center gap-2 font-medium text-navy-900">
                            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-xs ${seg.dotClass}`} />
                            <span>
                              {seg.label}
                              <span className="ml-1.5 text-[11px] font-normal text-navy-900/55">
                                {seg.sub}
                              </span>
                            </span>
                          </span>
                          <span className="font-semibold tabular-nums text-navy-900">
                            {seg.count} ({seg.percent}%)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Interactive Price Tiers */}
              <div className="border-t border-navy-900/10 pt-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/65">
                    Price bands (click to filter)
                  </span>
                  {selectedPriceBand && (
                    <button
                      type="button"
                      onClick={() => setSelectedPriceBand(null)}
                      className="text-[11px] font-medium text-gold-700 hover:underline"
                    >
                      Clear band
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2.5">
                  {priceBandStats.rows.map((band) => {
                    const active = selectedPriceBand === band.id;
                    const widthPct = Math.round((band.count / priceBandStats.maxCount) * 100);
                    return (
                      <button
                        key={band.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setSelectedPriceBand((curr) => (curr === band.id ? null : band.id))
                        }
                        className={`group flex flex-col gap-1.5 rounded-sm px-2 py-1 text-left transition-colors ${
                          active ? "bg-gold-100/75" : "hover:bg-cream-200/45"
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-navy-900">{band.label}</span>
                          <span className="tabular-nums text-navy-900/70">
                            {band.count} pieces · {band.units} units
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-navy-900/8">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              active ? "bg-gold-600" : "bg-navy-800 group-hover:bg-forest-700"
                            }`}
                            style={{ width: `${Math.max(band.count > 0 ? 6 : 0, widthPct)}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Catalogue, Rating & Stock Watchlist Table */}
          <section className={`${panel} mt-6 p-4 sm:p-6`} aria-label="Catalogue stock and rating breakdown">
            <div className="mb-5 flex flex-col justify-between gap-4 border-b border-navy-900/10 pb-4 lg:flex-row lg:items-end">
              <div>
                <span className={eyebrow}>CATALOGUE LEDGER</span>
                <h2 className="mt-1.5 font-serif text-[23px] font-bold text-navy-900 sm:text-[25px]">
                  Stock &amp; rating breakdown
                </h2>
                <p className="mt-1 text-xs tabular-nums text-navy-900/65">
                  Showing {filteredProducts.length} of {products.length} catalogue pieces
                  {selectedStarTier !== null && ` · Filtered by ${selectedStarTier}★ reviews`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-[200px] flex-1 sm:w-[230px] sm:flex-initial">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-900/45"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter pieces…"
                    aria-label="Filter dashboard products"
                    className={`${fieldInput} py-2 pl-9 text-sm`}
                  />
                </div>

                <label className="inline-flex items-center gap-2 rounded-sm border border-navy-900/15 bg-cream-50/80 px-3 py-2 text-xs font-medium text-navy-800">
                  <SlidersHorizontal size={14} className="text-gold-600" />
                  <span className="sr-only">Sort pieces by</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortBy)}
                    className="bg-transparent text-xs font-medium text-navy-900 outline-none"
                  >
                    <option value="stockAsc">Lowest stock first</option>
                    <option value="ratingDesc">Highest rating</option>
                    <option value="reviewsDesc">Most reviewed</option>
                    <option value="priceDesc">Highest unit price</option>
                    <option value="newest">Newest added</option>
                  </select>
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-gold-500/40 bg-gold-100/70 px-3 py-2 text-xs font-semibold text-navy-900 transition-colors hover:bg-gold-200/70"
                  >
                    <X size={13} /> Reset filters
                  </button>
                )}
              </div>
            </div>

            {filteredProducts.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse whitespace-nowrap text-left">
                  <thead>
                    <tr>
                      <th className={tableHead}>PRODUCT</th>
                      <th className={tableHead}>CATEGORY</th>
                      <th className={`${tableHead} text-right`}>UNIT PRICE</th>
                      <th className={`${tableHead} text-right`}>RATING</th>
                      <th className={`${tableHead} text-right`}>STOCK</th>
                      <th className={`${tableHead} text-right`}>ACTION</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => {
                      const ratingInfo = ratingMap.get(product.id);
                      const stockLabel =
                        product.stock_quantity <= 0
                          ? "Out of stock"
                          : product.stock_quantity <= 5
                            ? "Low stock"
                            : "Healthy";
                      const stockClass =
                        product.stock_quantity <= 0
                          ? "text-red-900/85"
                          : product.stock_quantity <= 5
                            ? "text-gold-700"
                            : "text-forest-700";

                      return (
                        <tr key={product.id} className="transition-colors hover:bg-cream-100/70">
                          <td className={tableCell}>
                            <Link
                              to={`/admin/products/${product.id}`}
                              className="group flex items-center gap-3"
                            >
                              <div className="grid h-11 w-9 shrink-0 place-items-center overflow-hidden rounded-sm bg-cream-200 text-navy-900/35">
                                {product.image_url ? (
                                  <img
                                    src={product.image_url}
                                    alt={product.name}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <Package size={15} />
                                )}
                              </div>
                              <div>
                                <strong className="block font-medium text-navy-900 transition-colors group-hover:text-forest-700">
                                  {product.name}
                                </strong>
                                <span className="text-xs text-navy-900/55">
                                  {product.is_active ? "Live" : "Hidden"}
                                  {product.customization_enabled ? " · Customisable" : ""}
                                  {product.is_featured ? " · Featured" : ""}
                                </span>
                              </div>
                            </Link>
                          </td>
                          <td className={tableCell}>
                            {(product.category_id && categoryNameMap[product.category_id]) || "Uncategorised"}
                          </td>
                          <td className={`${tableCell} text-right tabular-nums`}>
                            <span className="font-medium text-navy-900">{money(product.price)}</span>
                            {product.compare_at_price !== null &&
                              product.compare_at_price > product.price && (
                                <span className="block text-[11px] text-navy-900/45 line-through">
                                  {money(product.compare_at_price)}
                                </span>
                              )}
                          </td>
                          <td className={`${tableCell} text-right tabular-nums`}>
                            {ratingInfo ? (
                              <div className="inline-flex flex-col items-end">
                                <span className="inline-flex items-center gap-1 font-semibold text-navy-900">
                                  <Star size={12} className="fill-gold-500 text-gold-500" />
                                  {ratingInfo.avg.toFixed(1)}
                                </span>
                                <span className="text-[11px] text-navy-900/55">
                                  {ratingInfo.count} review{ratingInfo.count === 1 ? "" : "s"}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-navy-900/45">No reviews</span>
                            )}
                          </td>
                          <td className={`${tableCell} text-right tabular-nums`}>
                            <strong className={`font-semibold ${stockClass}`}>
                              {product.stock_quantity}
                            </strong>
                            <span className={`block text-[11px] font-medium ${stockClass}`}>
                              {stockLabel}
                            </span>
                          </td>
                          <td className={`${tableCell} text-right`}>
                            <div className="inline-flex items-center gap-3">
                              <Link
                                to={`/admin/products/${product.id}`}
                                className="border-b border-gold-500/50 pb-0.5 text-xs font-medium text-navy-800 transition-colors hover:border-forest-700 hover:text-forest-700"
                              >
                                View
                              </Link>
                              <Link
                                to={`/admin/products/${product.id}/edit`}
                                className="inline-flex items-center gap-1 border-b border-gold-500/50 pb-0.5 text-xs font-medium text-navy-800 transition-colors hover:border-forest-700 hover:text-forest-700"
                              >
                                Edit <ArrowRight size={12} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-3 py-10 text-center text-navy-900/65">
                <Package size={24} className="mx-auto mb-3 text-gold-500" />
                <p className="text-sm font-medium text-navy-900">
                  No pieces match your active dashboard filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-3 text-xs font-semibold text-forest-700 underline underline-offset-4"
                >
                  Reset all filters
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default AdminDashboardPage;
