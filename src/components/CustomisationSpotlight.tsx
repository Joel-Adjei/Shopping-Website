import { useRef } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { studioImages } from "../assets/asset";
import { eyebrow, eyebrowLine, focusRing } from "../lib/ui";
import { useCatalogStore } from "../stores/useCatalogStore";
import { useShopFilterStore } from "../stores/useShopFilterStore";

const EASE = [0.22, 0.61, 0.36, 1] as const;

const finishes = [
  {
    name: "Bracelets & Necklaces",
    term: "engraved",
    technique: "Engraved by hand",
    note: "A name, a date or a few words, cut into metal that stays with you.",
    image: studioImages.engravedJewelry,
    alt: "Custom engraved gold tag necklaces and cuff bracelet",
  },
  {
    name: "Caps",
    term: "cap",
    technique: "Embroidered to order",
    note: "Initials or a short word, stitched front and centre.",
    image: studioImages.embroideredCap,
    alt: "Structured black cap with gold monogram embroidery",
  },
];

const steps = [
  {
    title: "Choose the piece",
    note: "Start with a bracelet or a cap from the collection.",
  },
  {
    title: "Add your words",
    note: "A name, initials, a date or a short message.",
  },
  {
    title: "We finish it by hand",
    note: "Engraved or embroidered to order, then checked before dispatch.",
  },
];

const primaryButton = `inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-cream-50 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-navy-950 transition-colors hover:bg-gold-300 active:scale-[0.985] ${focusRing}`;
const secondaryButton = `inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-cream-100 transition-colors hover:border-gold-300 hover:text-gold-200 ${focusRing}`;

export default function CustomisationSpotlight() {
  const products = useCatalogStore((state) => state.products);
  const setSearch = useShopFilterStore((state) => state.setSearch);
  const resetFilters = useShopFilterStore((state) => state.reset);

  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const starsY = useTransform(smoothProgress, [0, 1], [-28, 28]);
  const leftCardY = useTransform(smoothProgress, [0, 1], [16, -16]);
  const rightCardY = useTransform(smoothProgress, [0, 1], [34, -30]);

  // Start from a clean shop view so old facets can't hide the pieces we're linking to.
  const openPiece = (term: string) => {
    resetFilters();
    const hasMatches = products.some((product) => product.name.toLowerCase().includes(term));
    setSearch(hasMatches ? term : "");
  };

  return (
    <section
      ref={sectionRef}
      id="customise"
      className="tone-dark relative overflow-hidden bg-navy-950 py-14 text-cream-100 sm:py-16 lg:py-20"
    >
      <motion.div
        style={reduceMotion ? undefined : { y: starsY }}
        className="ssc-star-field pointer-events-none absolute -inset-y-8 inset-x-0 opacity-80 will-change-transform"
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(188,153,69,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(42,79,62,0.28),transparent_60%)]" />

      <div className="relative mx-auto grid w-full max-w-[1440px] items-center gap-11 px-5 sm:px-[4%] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 lg:px-[5.4%]">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
        >
          <motion.span
            className={`${eyebrow} text-gold-300`}
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
            }}
          >
            <motion.span
              className={`${eyebrowLine} origin-left`}
              variants={{
                hidden: { scaleX: 0 },
                show: { scaleX: 1, transition: { duration: 0.6, ease: EASE } },
              }}
            />
            THE PERSONAL EDIT
          </motion.span>
          <motion.h2
            className="mt-4 max-w-[420px] font-serif text-[clamp(2.3rem,4.6vw,3.3rem)] font-bold leading-[1.02] tracking-[-0.04em] text-cream-50"
            variants={{
              hidden: { opacity: 0, y: 22 },
              show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
            }}
          >
            Your mark,{" "}
            <em className="font-serif font-bold italic text-gold-300">made to last.</em>
          </motion.h2>
          <motion.p
            className="mt-5 max-w-[380px] text-sm leading-[1.8] text-cream-200/75"
            variants={{
              hidden: { opacity: 0, y: 18 },
              show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
            }}
          >
            Engrave a bracelet with a name, date or a few words. Embroider a cap with your
            initials. Each piece is finished by hand and checked before it leaves the studio.
          </motion.p>

          <motion.ol
            className="mt-7 grid gap-4"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.11, delayChildren: 0.1 } },
            }}
          >
            {steps.map((step, index) => (
              <motion.li
                key={step.title}
                className="flex gap-3.5"
                variants={{
                  hidden: { opacity: 0, x: -16 },
                  show: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EASE } },
                }}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gold-400/35 text-xs font-semibold tabular-nums text-gold-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-cream-100">
                    {step.title}
                  </h3>
                  <p className="mt-1 max-w-[340px] text-sm leading-relaxed text-cream-200/70">
                    {step.note}
                  </p>
                </div>
              </motion.li>
            ))}
          </motion.ol>

          <motion.div
            className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3"
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
            }}
          >
            <Link to="/shop" className={primaryButton} onClick={() => openPiece("bracelet")}>
              Shop customisable pieces <ArrowRight size={14} />
            </Link>
            <Link to="/contact" className={secondaryButton}>
              Ask about a custom order
            </Link>
          </motion.div>
        </motion.div>

        <div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {finishes.map((piece, index) => (
              <motion.div
                key={piece.name}
                style={
                  reduceMotion
                    ? undefined
                    : { y: index === 0 ? leftCardY : rightCardY }
                }
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.16 }}
                transition={{ duration: 0.65, delay: index * 0.12, ease: EASE }}
                className="will-change-transform"
              >
                <Link
                  to="/shop"
                  onClick={() => openPiece(piece.term)}
                  className={`group relative block overflow-hidden rounded-sm bg-navy-900 ring-1 ring-white/10 transition-shadow duration-300 hover:ring-gold-400/50 ${focusRing}`}
                  aria-label={`Shop customisable ${piece.name.toLowerCase()}`}
                >
                  <div className="aspect-[3/4] overflow-hidden">
                    <img
                      className="h-full w-full object-cover saturate-[0.9] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      src={piece.image}
                      alt={piece.alt}
                      loading="lazy"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-navy-950/90 via-navy-950/15 to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-navy-950/55 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-200 backdrop-blur-sm">
                    <Sparkles size={11} />
                    {piece.technique}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                    <h3 className="font-serif text-[20px] font-semibold leading-tight text-cream-50">
                      {piece.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-cream-200/80">
                      {piece.note}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-gold-300 transition-colors group-hover:text-gold-200">
                      Make it yours <ArrowRight size={12} />
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="relative mx-auto mt-10 w-full max-w-[1440px] px-5 sm:px-[4%] lg:px-[5.4%]">
        <div className="relative flex flex-wrap items-center justify-between gap-3 pt-5">
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-white/10"
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.75, ease: EASE }}
          />
          <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-cream-200/60 sm:text-xs">
            NAMES · INITIALS · DATES · SHORT MESSAGES
          </span>
          <Link
            to="/shop"
            className={`group inline-flex items-center gap-2.5 border-b border-gold-400/40 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-cream-100 transition-colors hover:border-gold-300 hover:text-gold-200 ${focusRing}`}
            onClick={resetFilters}
          >
            Browse the collection <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
