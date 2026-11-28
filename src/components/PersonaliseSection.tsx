import { useRef } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import { studioImages } from "../assets/asset";
import { useCatalogStore } from "../stores/useCatalogStore";
import { useShopFilterStore } from "../stores/useShopFilterStore";
import { accentText, eyebrow, sectionTitle, textLink } from "../lib/ui";

const EASE = [0.22, 0.61, 0.36, 1] as const;

const pieces = [
  {
    name: "Bracelets & Necklaces",
    term: "engraved",
    note: "Engraved with a name, date or short message.",
    image: studioImages.engravedJewelry,
    alt: "Custom engraved gold necklaces and cuff bracelet",
  },
  {
    name: "Suits",
    term: "suit",
    note: "Tailored to your fit, finished with your initials.",
    image: studioImages.navySuitHero,
    alt: "Double-breasted midnight navy tailored suit",
  },
  {
    name: "Caps",
    term: "cap",
    note: "Initials or a word, embroidered front and centre.",
    image: studioImages.embroideredCap,
    alt: "Monogrammed black cap on travertine stone",
  },
  {
    name: "Diaries & Bottles",
    term: "diary",
    note: "A monogrammed gift box for every desk and journey.",
    image: studioImages.customDiaryBottle,
    alt: "Monogrammed diary, insulated bottle, mug and brass pen set",
  },
  {
    name: "Tees & Crewnecks",
    term: "crew",
    note: "Heavyweight cotton finished with your mark.",
    image: studioImages.customSweatshirt,
    alt: "Custom monogrammed charcoal crewneck and tee",
  },
];

export default function PersonaliseSection() {
  const products = useCatalogStore((state) => state.products);
  const setSearch = useShopFilterStore((state) => state.setSearch);
  const resetFilters = useShopFilterStore((state) => state.reset);

  const gridRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: gridRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const evenY = useTransform(smoothProgress, [0, 1], [-10, 10]);
  const oddY = useTransform(smoothProgress, [0, 1], [16, -16]);

  // Start from a clean shop view so old facets can't hide the pieces we're linking to.
  const openPiece = (term: string) => {
    resetFilters();
    const hasMatches = products.some((product) => product.name.toLowerCase().includes(term));
    setSearch(hasMatches ? term : "");
  };

  return (
    <section className="bg-cream-200/65 px-5 py-16 sm:px-[4%] sm:py-20 lg:px-[5.4%] lg:py-24">
      <Reveal className="mb-9 flex flex-col gap-4 sm:mb-11 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className={eyebrow}>MADE PERSONAL</span>
          <h2 className={sectionTitle}>
            Yours, down to the <em className={accentText}>detail.</em>
          </h2>
        </div>
        <div className="max-w-[340px]">
          <p className="text-sm leading-relaxed text-navy-900/65">
            Bracelets, suits, caps, diaries and bottles — add a name, initials or a message and
            we finish the piece to order.
          </p>
          <Link
            to="/shop"
            className={`${textLink} mt-4`}
            onClick={resetFilters}
          >
            Shop personalisable pieces <ArrowRight size={15} />
          </Link>
        </div>
      </Reveal>

      <div
        ref={gridRef}
        className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-4"
      >
        {pieces.map((piece, index) => (
          <motion.div
            key={piece.name}
            style={
              reduceMotion ? undefined : { y: index % 2 === 0 ? evenY : oddY }
            }
            className="min-w-0 lg:will-change-transform"
          >
            <motion.article
              className="min-w-0"
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.58, delay: Math.min(index * 0.07, 0.28), ease: EASE }}
            >
              <Link
                to="/shop"
                onClick={() => openPiece(piece.term)}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
                aria-label={`Shop customisable ${piece.name.toLowerCase()}`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-cream-200 ring-1 ring-transparent transition-all duration-300 group-hover:ring-gold-500/40">
                  <motion.img
                    src={piece.image}
                    alt={piece.alt}
                    initial={reduceMotion ? false : { scale: 1.07 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 0.16 }}
                    transition={{ duration: 0.85, delay: Math.min(index * 0.07, 0.28), ease: EASE }}
                    className="h-full w-full object-cover saturate-[0.9] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="tone-dark pointer-events-none absolute inset-0 bg-linear-to-t from-navy-950/35 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-cream-50/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy-900 shadow-sm backdrop-blur-sm">
                    <Sparkles size={11} className="text-gold-600" />
                    Customisable
                  </span>
                  <span className="absolute bottom-3 right-3 grid h-8 w-8 translate-y-1.5 place-items-center rounded-full bg-cream-50 text-navy-900 opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                    <ArrowUpRight size={14} />
                  </span>
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-[18px] font-semibold leading-snug text-navy-900">
                      {piece.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-navy-900/65">{piece.note}</p>
                  </div>
                  <span className="pt-1 text-xs tabular-nums tracking-[0.12em] text-navy-900/45">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
              </Link>
            </motion.article>
          </motion.div>
        ))}
      </div>

      <Reveal className="relative mt-9 flex flex-wrap items-center justify-between gap-3 pt-5">
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-navy-900/10"
          initial={reduceMotion ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: EASE }}
        />
        <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-navy-900/60 sm:text-xs">
          FINISHED TO ORDER · ALLOW 3–5 WORKING DAYS
        </span>
        <Link
          to="/shop"
          className={textLink}
          onClick={resetFilters}
        >
          Browse the collection <ArrowRight size={15} />
        </Link>
      </Reveal>
    </section>
  );
}
