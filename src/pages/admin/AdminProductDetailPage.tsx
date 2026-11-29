import {
  ArrowLeft,
  ArrowRight,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Package,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import BrandLoader from "../../components/BrandLoader";
import {
  accentText,
  btnPrimary,
  btnSecondary,
  eyebrow,
  fieldInput,
  fieldLabel,
  focusRing,
  panel,
} from "../../lib/ui";
import { useAdminProductsStore } from "../../stores/useAdminProductsStore";
import { isReviewHidden, useReviewsStore } from "../../stores/useReviewsStore";
import { useUIStore } from "../../stores/useUIStore";
import type { ProductReview } from "../../types";
import { money } from "../../util/export";

const EMPTY_REVIEWS: ProductReview[] = [];

type VisibilityTab = "all" | "visible" | "hidden";

function AdminStars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(value)
              ? "fill-gold-500 text-gold-500"
              : "text-navy-900/20"
          }
        />
      ))}
    </span>
  );
}

function AdminProductDetailPage() {
  const { id } = useParams<{ id: string }>();

  const products = useAdminProductsStore((state) => state.products);
  const categories = useAdminProductsStore((state) => state.categories);
  const loaded = useAdminProductsStore((state) => state.loaded);
  const loadingProducts = useAdminProductsStore((state) => state.loading);
  const loadProducts = useAdminProductsStore((state) => state.load);
  const setProductActive = useAdminProductsStore((state) => state.setActive);

  const product = useMemo(
    () => products.find((p) => p.id === id) ?? null,
    [products, id],
  );

  const reviews = useReviewsStore((state) => (id ? state.byProduct[id] : undefined)) ?? EMPTY_REVIEWS;
  const hiddenIds = useReviewsStore((state) => state.hiddenIds);
  const reviewsLoading = useReviewsStore((state) => (id ? state.loading[id] : false)) ?? false;
  const reviewsError = useReviewsStore((state) => (id ? state.error[id] : "")) ?? "";
  const loadReviews = useReviewsStore((state) => state.load);
  const addReview = useReviewsStore((state) => state.add);
  const setReviewHidden = useReviewsStore((state) => state.setReviewHidden);
  const deleteReview = useReviewsStore((state) => state.deleteReview);
  const showToast = useUIStore((state) => state.showToast);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [visibilityTab, setVisibilityTab] = useState<VisibilityTab>("all");
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [productStatusBusy, setProductStatusBusy] = useState(false);

  // Add review form state
  const [authorName, setAuthorName] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [savingReview, setSavingReview] = useState(false);
  const [reviewFormError, setReviewFormError] = useState("");
  const [modError, setModError] = useState("");
  const [busyReviewId, setBusyReviewId] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded && !loadingProducts) {
      void loadProducts();
    }
  }, [loaded, loadingProducts, loadProducts]);

  useEffect(() => {
    if (id) {
      void loadReviews(id, true);
    }
    setActiveImageIdx(0);
  }, [id, loadReviews]);

  const categoryName = useMemo(() => {
    if (!product?.category_id) return "Uncategorised";
    return categories.find((c) => c.id === product.category_id)?.name ?? "Uncategorised";
  }, [categories, product]);

  const galleryImages = useMemo(() => {
    if (!product) return [];
    if (product.images?.length) return product.images;
    return product.image_url ? [product.image_url] : [];
  }, [product]);

  const { visibleReviews, hiddenReviews, avgRating, starBreakdown } = useMemo(() => {
    const vis: ProductReview[] = [];
    const hid: ProductReview[] = [];
    const tiers: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    for (const r of reviews) {
      if (isReviewHidden(r, hiddenIds)) {
        hid.push(r);
      } else {
        vis.push(r);
        const clamped = Math.min(5, Math.max(1, Math.round(r.rating)));
        tiers[clamped] = (tiers[clamped] ?? 0) + 1;
        sum += clamped;
      }
    }

    const totalVis = vis.length;
    const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: tiers[stars] ?? 0,
      percent: totalVis > 0 ? Math.round(((tiers[stars] ?? 0) / totalVis) * 100) : 0,
    }));

    return {
      visibleReviews: vis,
      hiddenReviews: hid,
      avgRating: totalVis > 0 ? sum / totalVis : 0,
      starBreakdown: breakdown,
    };
  }, [hiddenIds, reviews]);

  const displayedReviews = useMemo(() => {
    const base =
      visibilityTab === "visible"
        ? visibleReviews
        : visibilityTab === "hidden"
          ? hiddenReviews
          : reviews;
    if (starFilter === null) return base;
    return base.filter((r) => Math.round(r.rating) === starFilter);
  }, [hiddenReviews, reviews, starFilter, visibilityTab, visibleReviews]);

  async function handleToggleProductActive() {
    if (!product || productStatusBusy) return;
    setProductStatusBusy(true);
    const failure = await setProductActive(product.id, !product.is_active);
    setProductStatusBusy(false);
    if (failure) {
      showToast("Could not update status", failure);
      return;
    }
    showToast(
      product.is_active ? "Product hidden" : "Product live",
      `${product.name} is now ${product.is_active ? "hidden from" : "live in"} the storefront.`,
    );
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    if (!product || savingReview) return;
    setReviewFormError("");
    if (!authorName.trim()) {
      setReviewFormError("Enter a reviewer name.");
      return;
    }
    if (rating < 1 || rating > 5) {
      setReviewFormError("Choose a star rating between 1 and 5.");
      return;
    }
    setSavingReview(true);
    const failure = await addReview({
      productId: product.id,
      authorName,
      rating,
      body,
    });
    setSavingReview(false);
    if (failure) {
      setReviewFormError(failure);
      return;
    }
    setAuthorName("");
    setRating(5);
    setBody("");
    showToast("Review published", `Added a ${rating}★ review for ${product.name}.`);
  }

  async function handleToggleReviewVisibility(review: ProductReview) {
    if (!product || busyReviewId) return;
    const currentlyHidden = isReviewHidden(review, hiddenIds);
    setBusyReviewId(review.id);
    setModError("");
    const failure = await setReviewHidden(review.id, product.id, !currentlyHidden);
    setBusyReviewId(null);
    if (failure) {
      setModError(failure);
      return;
    }
    showToast(
      currentlyHidden ? "Review restored" : "Review hidden",
      currentlyHidden
        ? `${review.author_name}'s review is visible on the storefront again.`
        : `${review.author_name}'s review is now hidden from the storefront.`,
    );
  }

  async function handleDeleteReview(review: ProductReview) {
    if (!product || busyReviewId) return;
    if (!window.confirm(`Permanently delete ${review.author_name}'s review?`)) return;
    setBusyReviewId(review.id);
    setModError("");
    const failure = await deleteReview(review.id, product.id);
    setBusyReviewId(null);
    if (failure) {
      setModError(failure);
      return;
    }
    showToast("Review deleted", `Removed ${review.author_name}'s review.`);
  }

  if (!loaded && loadingProducts) {
    return (
      <div className="mx-auto my-8 max-w-[1140px]">
        <BrandLoader variant="section" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto my-12 max-w-[760px] text-center">
        <div className={`${panel} p-10`}>
          <Package size={28} className="mx-auto mb-3 text-gold-500" />
          <h1 className="font-serif text-2xl font-bold text-navy-900">Product not found</h1>
          <p className="mt-2 text-sm text-navy-900/65">
            This product could not be located in your catalogue.
          </p>
          <Link to="/admin/products" className={`${btnPrimary} mt-6`}>
            <ArrowLeft size={15} /> Back to products
          </Link>
        </div>
      </div>
    );
  }

  const stockLabel =
    product.stock_quantity <= 0
      ? "Out of stock"
      : product.stock_quantity <= 5
        ? "Low stock"
        : "In stock";
  const stockColor =
    product.stock_quantity <= 0
      ? "text-red-900/85"
      : product.stock_quantity <= 5
        ? "text-gold-700"
        : "text-forest-700";

  return (
    <div className="mx-auto my-6 max-w-[1140px] sm:my-8 lg:my-10">
      {/* Top Breadcrumb & Action Bar */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-navy-900/65 transition-colors hover:text-forest-700"
          >
            <ArrowLeft size={14} /> All products
          </Link>
          <span className={`${eyebrow} mt-4`}>SSC / PRODUCT DETAILS</span>
          <h1 className="mb-1.5 mt-2 font-serif text-[clamp(1.9rem,3.5vw,2.85rem)] font-bold leading-[1.08] tracking-[-0.03em] text-navy-900">
            {product.name}
          </h1>
          <p className="text-xs uppercase tracking-[0.14em] text-navy-900/60">
            {categoryName} · {product.is_active ? "Live in store" : "Hidden"}
            {product.is_featured ? " · Featured" : ""}
            {product.customization_enabled ? " · Customisable" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {product.is_active && (
            <Link
              to={`/product/${product.slug}`}
              className={`${btnSecondary} min-h-[42px] whitespace-nowrap px-4 py-2`}
            >
              View page <ExternalLink size={14} />
            </Link>
          )}
          <button
            type="button"
            onClick={handleToggleProductActive}
            disabled={productStatusBusy}
            className={`${btnSecondary} min-h-[42px] whitespace-nowrap px-4 py-2`}
          >
            {product.is_active ? <EyeOff size={14} /> : <Eye size={14} />}
            {product.is_active ? "Hide product" : "Show product"}
          </button>
          <Link
            to={`/admin/products/${product.id}/edit`}
            className={`${btnPrimary} min-h-[42px] whitespace-nowrap px-5 py-2`}
          >
            <Edit3 size={14} /> Edit product
          </Link>
        </div>
      </div>

      {/* Product Specification Overview */}
      <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.25fr)]">
        <div className={`${panel} p-4`}>
          <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-cream-200/70">
            {galleryImages[activeImageIdx] ? (
              <img
                src={galleryImages[activeImageIdx]}
                alt={product.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-navy-900/35">
                <Package size={36} />
              </div>
            )}
          </div>
          {galleryImages.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {galleryImages.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                  className={`h-14 w-12 overflow-hidden rounded-sm border transition-all ${
                    activeImageIdx === idx
                      ? "border-gold-600 ring-2 ring-gold-500/35"
                      : "border-navy-900/12 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={`${panel} flex flex-col justify-between p-5 sm:p-6`}>
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-navy-900/10 pb-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Pricing
                </span>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <strong className="font-serif text-3xl font-bold tabular-nums text-navy-900">
                    {money(product.price)}
                  </strong>
                  {product.compare_at_price !== null && product.compare_at_price > product.price && (
                    <span className="text-sm tabular-nums text-navy-900/45 line-through">
                      {money(product.compare_at_price)}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Inventory
                </span>
                <div className="mt-1 flex items-baseline gap-2 sm:justify-end">
                  <strong className={`font-serif text-2xl font-bold tabular-nums ${stockColor}`}>
                    {product.stock_quantity}
                  </strong>
                  <span className={`text-xs font-semibold ${stockColor}`}>{stockLabel}</span>
                </div>
              </div>
            </div>

            {product.description && (
              <div className="mt-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Description
                </span>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-900/80">
                  {product.description}
                </p>
              </div>
            )}

            <dl className="mt-5 grid gap-4 border-t border-navy-900/10 pt-4 sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Available sizes
                </dt>
                <dd className="mt-1 text-sm text-navy-900">
                  {product.sizes.length ? product.sizes.join(" · ") : "One size"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Colours
                </dt>
                <dd className="mt-1 text-sm text-navy-900">
                  {product.colors.length ? product.colors.join(" · ") : "Default"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Tags
                </dt>
                <dd className="mt-1 text-sm text-navy-900">
                  {product.tags.length ? product.tags.join(" · ") : "None"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy-900/55">
                  Personalisation
                </dt>
                <dd className="mt-1 text-sm text-navy-900">
                  {product.customization_enabled
                    ? product.customization_label || "Enabled"
                    : "Not enabled"}
                </dd>
              </div>
            </dl>
          </div>

          {/* Rating Snapshot Inside Product Card */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-navy-900/10 pt-4">
            <div className="flex items-center gap-3">
              <AdminStars value={avgRating} size={16} />
              <span className="text-sm font-semibold tabular-nums text-navy-900">
                {visibleReviews.length > 0 ? `${avgRating.toFixed(1)} / 5` : "No visible ratings"}
              </span>
            </div>
            <span className="text-xs tabular-nums text-navy-900/60">
              {visibleReviews.length} visible · {hiddenReviews.length} hidden
            </span>
          </div>
        </div>
      </section>

      {/* Ratings Breakdown & Add Review Section */}
      <section className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.25fr)]">
        {/* Left: Rating Summary + Add a Review Form */}
        <div className="flex flex-col gap-6">
          {/* Star Breakdown Card */}
          <div className={`${panel} p-5 sm:p-6`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className={eyebrow}>RATING SUMMARY</span>
                <h2 className="mt-1.5 font-serif text-[22px] font-bold text-navy-900">
                  Customer <em className={accentText}>score.</em>
                </h2>
              </div>
              {starFilter !== null && (
                <button
                  type="button"
                  onClick={() => setStarFilter(null)}
                  className="text-xs font-medium text-gold-700 underline underline-offset-4"
                >
                  Clear {starFilter}★
                </button>
              )}
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <strong className="font-serif text-4xl font-bold tabular-nums text-navy-900">
                {visibleReviews.length > 0 ? avgRating.toFixed(1) : "—"}
              </strong>
              <div>
                <AdminStars value={avgRating} size={14} />
                <p className="mt-1 text-xs tabular-nums text-navy-900/60">
                  Based on {visibleReviews.length} visible review
                  {visibleReviews.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              {starBreakdown.map((tier) => {
                const active = starFilter === tier.stars;
                return (
                  <button
                    key={tier.stars}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setStarFilter((curr) => (curr === tier.stars ? null : tier.stars))
                    }
                    className={`flex items-center gap-3 rounded-sm px-2 py-1.5 text-left text-xs transition-colors ${
                      active ? "bg-gold-100/80" : "hover:bg-cream-200/50"
                    }`}
                  >
                    <span className="inline-flex w-10 shrink-0 items-center gap-1 font-semibold tabular-nums text-navy-900">
                      {tier.stars} <Star size={11} className="fill-gold-500 text-gold-500" />
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-navy-900/8">
                      <div
                        className="h-full rounded-full bg-gold-500 transition-all duration-300"
                        style={{ width: `${Math.max(tier.count > 0 ? 4 : 0, tier.percent)}%` }}
                      />
                    </div>
                    <span className="w-16 shrink-0 text-right tabular-nums text-navy-900/70">
                      {tier.count} ({tier.percent}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Admin Add Review Form */}
          <form className={`${panel} flex flex-col gap-4 p-5 sm:p-6`} onSubmit={handleAddReview}>
            <div>
              <span className={eyebrow}>ADD REVIEW</span>
              <h2 className="mt-1.5 font-serif text-[22px] font-bold text-navy-900">
                Post a customer review
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-navy-900/65">
                Add verified customer feedback directly to this product.
              </p>
            </div>

            <label className={fieldLabel}>
              Reviewer name
              <input
                type="text"
                required
                maxLength={60}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Ama Mensah"
                className={fieldInput}
              />
            </label>

            <div className={fieldLabel}>
              <span>Star rating</span>
              <div className="flex items-center gap-1.5 pt-0.5" role="group" aria-label="Select rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star === 1 ? "" : "s"}`}
                    aria-pressed={star <= rating}
                    onClick={() => setRating(star)}
                    className={`rounded-full p-1 transition-transform hover:scale-110 ${focusRing} ${
                      star <= rating ? "text-gold-500" : "text-navy-900/20"
                    }`}
                  >
                    <Star size={20} className={star <= rating ? "fill-gold-500" : ""} />
                  </button>
                ))}
                <span className="ml-2 text-xs font-medium normal-case tracking-normal text-navy-900/70 tabular-nums">
                  {rating} / 5
                </span>
              </div>
            </div>

            <label className={fieldLabel}>
              <span>
                Review comment{" "}
                <span className="font-normal normal-case tracking-normal text-navy-900/50">
                  (optional)
                </span>
              </span>
              <textarea
                rows={3}
                maxLength={1000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Share notes on fit, craftsmanship, or delivery…"
                className={`${fieldInput} resize-y`}
              />
            </label>

            {reviewFormError && (
              <div
                role="alert"
                className="rounded-sm border border-red-900/25 bg-red-900/5 px-3 py-2.5 text-xs text-red-900"
              >
                {reviewFormError}
              </div>
            )}

            <button
              type="submit"
              disabled={savingReview}
              className={`${btnPrimary} w-full justify-between sm:w-auto sm:justify-center`}
            >
              <span className="inline-flex items-center gap-2">
                <Plus size={15} />
                {savingReview ? "Publishing…" : "Add review"}
              </span>
              <ArrowRight size={14} />
            </button>
          </form>
        </div>

        {/* Right: Reviews Moderation List */}
        <div className={`${panel} flex flex-col p-5 sm:p-6`}>
          <div className="flex flex-col justify-between gap-3 border-b border-navy-900/10 pb-4 sm:flex-row sm:items-center">
            <div>
              <span className={eyebrow}>MODERATION</span>
              <h2 className="mt-1.5 font-serif text-[22px] font-bold text-navy-900">
                Product reviews ({reviews.length})
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter reviews by visibility"
              className="inline-flex w-fit items-center gap-1 rounded-md border border-navy-900/10 bg-cream-200/70 p-1"
            >
              {(
                [
                  { key: "all", label: `All (${reviews.length})` },
                  { key: "visible", label: `Visible (${visibleReviews.length})` },
                  { key: "hidden", label: `Hidden (${hiddenReviews.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={visibilityTab === tab.key}
                  onClick={() => setVisibilityTab(tab.key)}
                  className={`whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    visibilityTab === tab.key
                      ? "bg-cream-100 font-semibold text-navy-900 shadow-xs"
                      : "text-navy-900/65 hover:text-navy-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {(reviewsError || modError) && (
            <div
              role="alert"
              className="mt-4 rounded-sm border border-red-900/25 bg-red-900/5 px-3 py-2.5 text-xs text-red-900"
            >
              {reviewsError || modError}
            </div>
          )}

          {reviewsLoading && !reviews.length ? (
            <div className="py-10">
              <BrandLoader variant="inline" />
            </div>
          ) : displayedReviews.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
              <Star size={24} className="mb-3 text-gold-500" />
              <p className="font-serif text-lg font-semibold text-navy-900">
                {reviews.length === 0
                  ? "No reviews for this product yet."
                  : "No reviews match this filter."}
              </p>
              <p className="mt-1.5 max-w-xs text-xs text-navy-900/60">
                {reviews.length === 0
                  ? "Use the form on the left to add a review, or wait for customer feedback."
                  : "Switch tabs or clear the star filter to see other reviews."}
              </p>
            </div>
          ) : (
            <ul className="mt-4 flex list-none flex-col gap-3 p-0">
              {displayedReviews.map((review) => {
                const hidden = isReviewHidden(review, hiddenIds);
                const busy = busyReviewId === review.id;
                return (
                  <li
                    key={review.id}
                    className={`rounded-sm border p-4 transition-colors ${
                      hidden
                        ? "border-navy-900/10 bg-cream-200/45 opacity-75"
                        : "border-navy-900/10 bg-cream-100/80"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-sm font-semibold text-navy-900">
                            {review.author_name}
                          </strong>
                          <span aria-hidden="true" className="text-navy-900/35">
                            ·
                          </span>
                          <span className="text-xs tabular-nums text-navy-900/55">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                          <span aria-hidden="true" className="text-navy-900/35">
                            ·
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              hidden ? "text-red-900/75" : "text-forest-700"
                            }`}
                          >
                            {hidden ? "Hidden from store" : "Visible"}
                          </span>
                        </div>
                        <div className="mt-1.5">
                          <AdminStars value={review.rating} size={13} />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleReviewVisibility(review)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${focusRing} ${
                            hidden
                              ? "border-forest-700/30 bg-forest-700/10 text-forest-800 hover:bg-forest-700/15"
                              : "border-navy-900/15 bg-cream-50 text-navy-800 hover:border-gold-500/60 hover:text-navy-900"
                          }`}
                        >
                          {hidden ? <Eye size={13} /> : <EyeOff size={13} />}
                          {hidden ? "Show review" : "Hide review"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDeleteReview(review)}
                          aria-label={`Delete ${review.author_name}'s review`}
                          className={`inline-flex min-h-[36px] items-center gap-1 rounded-sm border border-red-900/20 px-2.5 py-1 text-xs font-medium text-red-900/80 transition-colors hover:bg-red-900/8 ${focusRing}`}
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </div>

                    {review.body ? (
                      <p className="mt-3 text-sm leading-relaxed text-navy-900/80">
                        {review.body}
                      </p>
                    ) : (
                      <p className="mt-3 text-xs italic text-navy-900/45">
                        Rating only — no written comment.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminProductDetailPage;
