import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import { useCatalogStore } from "../stores/useCatalogStore";
import { ALL_CATEGORIES, useShopFilterStore } from "../stores/useShopFilterStore";
import { studioImages } from "../assets/asset";
import { accentText, eyebrow, sectionTitle, textLink } from "../lib/ui";

const EASE = [0.22, 0.61, 0.36, 1] as const;

type PromoTileProps = {
  category: string;
  label: string;
  title: string;
  note?: string;
  image: string;
  imageAlt: string;
  background: string;
  scrim: string;
  variant?: "split" | "overlay";
  className?: string;
  compact?: boolean;
  badge?: string;
  delay?: number;
};

// Each tile sends the shopper to the shop with the matching category already applied.
function PromoTile({
  category,
  label,
  title,
  note,
  image,
  imageAlt,
  background,
  scrim,
  variant = "split",
  className = "",
  compact = false,
  badge,
  delay = 0,
}: PromoTileProps) {
  const categoryNames = useCatalogStore((state) => state.categoryNames);
  const products = useCatalogStore((state) => state.products);
  const setCategory = useShopFilterStore((state) => state.setCategory);
  const resetFilters = useShopFilterStore((state) => state.reset);
  const reduceMotion = useReducedMotion();

  const openCategory = () => {
    const match = Object.entries(categoryNames).find(
      ([, name]) => name.toLowerCase() === category.toLowerCase(),
    );
    const categoryId = match?.[0];
    // Until a category has stock, send the shopper to the full collection instead of an empty grid.
    const hasPieces = categoryId
      ? products.some((product) => product.category_id === categoryId)
      : false;
    resetFilters();
    setCategory(hasPieces ? categoryId! : ALL_CATEGORIES);
  };

  const isOverlay = variant === "overlay";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      className="h-full"
    >
      <Link
        to="/shop"
        onClick={openCategory}
        className={`group relative flex min-h-[210px] overflow-hidden rounded-sm ${
          isOverlay ? "tone-dark items-end bg-navy-950" : `promo-card items-center ${background}`
        } ${className}`}
      >
        <motion.img
          src={image}
          alt={imageAlt}
          initial={reduceMotion ? false : { scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.9, delay, ease: EASE }}
          className={
            isOverlay
              ? "absolute inset-0 h-full w-full object-cover object-center saturate-[0.92] transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
              : "absolute inset-y-0 right-0 h-full w-[62%] object-cover object-center saturate-[0.9] [mask-image:linear-gradient(to_right,transparent_0%,black_40%)] transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
          }
        />
        {isOverlay ? (
          <div
            className={`pointer-events-none absolute inset-0 bg-linear-to-t ${scrim} to-transparent`}
          />
        ) : (
          <div
            className={`promo-scrim pointer-events-none absolute inset-y-0 left-0 w-[76%] bg-linear-to-r ${scrim} via-[54%] to-transparent`}
          />
        )}
        <div
          className={`relative z-10 px-6 py-6 sm:px-7 ${
            isOverlay ? "w-full" : compact ? "max-w-[58%]" : "max-w-[54%]"
          }`}
        >
          <span
            className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
              isOverlay ? "text-gold-300" : "text-gold-700"
            }`}
          >
            {label}
          </span>
          <h3
            className={`mt-2 font-serif font-bold leading-[1.1] tracking-[-0.03em] ${
              isOverlay ? "text-cream-50" : "text-navy-900"
            } ${compact ? "text-[23px]" : "text-[clamp(1.6rem,2.3vw,2.1rem)]"}`}
          >
            {title}
          </h3>
          {note && (
            <p
              className={`mt-2 text-sm leading-relaxed ${
                isOverlay ? "text-cream-100/85" : "text-navy-900/75"
              }`}
            >
              {note}
            </p>
          )}
          <span
            className={`mt-4 inline-flex items-center gap-2 border-b pb-1 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
              isOverlay
                ? "border-cream-50/45 text-cream-50 group-hover:border-gold-300 group-hover:text-gold-300"
                : "border-navy-900/35 text-navy-900 group-hover:border-forest-700 group-hover:text-forest-700"
            }`}
          >
            Shop now <ArrowUpRight size={13} />
          </span>
        </div>
        {badge && (
          <span className="tone-dark absolute right-4 top-4 z-10 bg-gold-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-950 shadow-sm">
            {badge}
          </span>
        )}
      </Link>
    </motion.div>
  );
}

export default function PromoBento() {
  const resetFilters = useShopFilterStore((state) => state.reset);
  const reduceMotion = useReducedMotion();
  const bentoRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: bentoRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const heroImgY = useTransform(smoothProgress, [0, 1], [-18, 18]);
  const sscLetterY = useTransform(smoothProgress, [0, 1], [24, -28]);

  return (
    <section className="bg-cream-200/75 px-5 py-16 sm:px-[4%] sm:py-20 lg:px-[5.4%] lg:py-24">
      <Reveal className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className={eyebrow}>SHOP BY MOOD</span>
          <h2 className={sectionTitle}>
            More to <em className={accentText}>discover.</em>
          </h2>
        </div>
        <p className="max-w-[290px] text-sm leading-relaxed text-navy-900/65">
          From the pair you reach for daily to the detail that finishes the look.
        </p>
      </Reveal>

      <div ref={bentoRef} className="grid gap-3 lg:grid-cols-[1.45fr_1fr]">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: EASE }}
          className="h-full"
        >
          <Link
            to="/shop"
            onClick={resetFilters}
            className="tone-dark group relative flex min-h-[460px] flex-col justify-end overflow-hidden rounded-sm bg-forest-900 p-7 sm:min-h-[540px] sm:p-9 lg:min-h-full lg:p-11"
          >
            <motion.img
              src={studioImages.tailoredDressBlazer}
              alt="Tailored ivory blazer and sculpted dress"
              style={reduceMotion ? undefined : { y: heroImgY }}
              className="absolute -inset-y-6 inset-x-0 h-[calc(100%+3rem)] w-full object-cover object-top will-change-transform transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
            />
            <div className="absolute inset-0 bg-linear-to-t from-navy-950/92 via-forest-900/45 to-navy-950/5" />
            <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-navy-950/35 to-transparent" />
            <motion.span
              aria-hidden="true"
              style={reduceMotion ? undefined : { y: sscLetterY }}
              className="pointer-events-none absolute font-extrabold -bottom-6 right-1 select-none font-serif text-[150px] leading-none text-cream-50/10 will-change-transform sm:text-[190px]"
            >
              SSC
            </motion.span>
            <motion.div
              className="relative z-10 max-w-[430px]"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-cream-50/25 bg-cream-50/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream-50 backdrop-blur-sm">
                New arrivals
              </span>
              <h3 className="mt-4 font-serif text-[clamp(2.5rem,4.5vw,4.4rem)] font-bold leading-[1.02] tracking-[-0.05em] text-cream-50">
                The tailored <em className="font-serif font-bold italic text-gold-300">edit.</em>
              </h3>
              <p className="mt-3 max-w-[380px] text-sm leading-[1.75] text-cream-100/85">
                Architectural suits, sculpted dresses and pieces made to be worn on repeat — from
                morning meetings to evening occasions.
              </p>
              <span className="mt-6 inline-flex items-center gap-2.5 border-b border-cream-50/50 pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-cream-50 transition-colors group-hover:border-gold-400 group-hover:text-gold-300">
                Discover the collection <ArrowRight size={14} />
              </span>
              <span className="mt-8 flex items-center gap-2" aria-hidden="true">
                <span className="h-0.5 w-7 bg-cream-50" />
                <span className="h-0.5 w-7 bg-cream-50/30" />
                <span className="h-0.5 w-7 bg-cream-50/30" />
              </span>
            </motion.div>
          </Link>
        </motion.div>

        <div className="grid gap-3">
          <PromoTile
            category="Shoes"
            label="Men Shoes"
            title="Grounded in leather."
            note="Hand-finished wingtip brogues, built to last."
            image={studioImages.brogueShoes}
            imageAlt="Handcrafted black leather brogue shoes"
            background="bg-[#ede2d0]"
            scrim="from-[#ede2d0] via-[#ede2d0]/85"
            badge="New in"
            delay={0.08}
            className="min-h-[220px] sm:min-h-[250px] lg:min-h-[290px]"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <PromoTile
              category="Bags, Watches & Jewellery"
              label="Leather Bags"
              title="Structured carry."
              image={studioImages.leatherBriefcase}
              imageAlt="Chestnut full-grain leather briefcase"
              background="bg-navy-950"
              scrim="from-[#061322]/95 via-[#061322]/65 via-[52%]"
              variant="overlay"
              compact
              delay={0.16}
              className="min-h-[225px] lg:min-h-[255px]"
            />
            <PromoTile
              category="Bags, Watches & Jewellery"
              label="Watches"
              title="Time & detail."
              image={studioImages.watchGiftBox}
              imageAlt="Black chronograph watch and bracelet set"
              background="bg-navy-950"
              scrim="from-[#061322]/95 via-[#061322]/65 via-[52%]"
              variant="overlay"
              compact
              delay={0.22}
              className="min-h-[225px] lg:min-h-[255px]"
            />
          </div>
        </div>
      </div>

      <Reveal className="relative mt-7 flex flex-wrap items-center justify-between gap-3 pt-5">
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-navy-900/10"
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-navy-900/60 sm:text-xs">
          CURATED FOR THE SEASON
        </span>
        <Link to="/shop" className={textLink}>
          Browse everything <ArrowRight size={15} />
        </Link>
      </Reveal>
    </section>
  );
}
