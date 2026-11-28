import { useRef } from "react";
import { ArrowRight, Package, ShieldCheck, Sparkles } from "lucide-react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import PersonaliseSection from "../components/PersonaliseSection";
import CustomisationSpotlight from "../components/CustomisationSpotlight";
import SpotlightCarousel from "../components/SpotlightCarousel";
import ProductCard from "../components/ProductCard";
import PromoBento from "../components/PromoBento";
import Reveal from "../components/Reveal";
import { useCatalogStore } from "../stores/useCatalogStore";
import HeroCarousel from "../components/HeroCarousel";
import ScrollShowcaseStory from "../components/ScrollShowcaseStory";
import { accentText, eyebrow, sectionTitle, textLink } from "../lib/ui";

const EASE = [0.22, 0.61, 0.36, 1] as const;

const trustItems = [
  { icon: Sparkles, label: "Considered essentials" },
  { icon: ShieldCheck, label: "Quality over quantity" },
  { icon: Package, label: "Delivery across Ghana" },
];

export default function HomePage() {
  const products = useCatalogStore((state) => state.products);
  const featured = products.filter((product) => product.is_featured);
  const picks = (featured.length ? featured : products).slice(0, 3);

  const reduceMotion = useReducedMotion();
  const picksRef = useRef<HTMLElement>(null);

  const { scrollYProgress: pageProgress } = useScroll();
  const scaleX = useSpring(pageProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: picksProgress } = useScroll({
    target: picksRef,
    offset: ["start end", "end start"],
  });
  const smoothPicks = useSpring(picksProgress, { stiffness: 120, damping: 24 });
  const centerCardY = useTransform(smoothPicks, [0, 1], [22, -22]);

  return (
    <main className="relative">
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX }}
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-linear-to-r from-gold-600 via-gold-400 to-forest-600"
        />
      )}

      <HeroCarousel />

      <motion.section
        className="relative grid gap-3 bg-cream-200/85 px-5 py-5 backdrop-blur-sm sm:grid-cols-3 sm:gap-4 sm:px-[4%] lg:px-[5.4%]"
        initial={reduceMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.25 }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-navy-900/10"
          variants={{
            hidden: { scaleX: 0 },
            show: { scaleX: 1, transition: { duration: 0.75, ease: EASE } },
          }}
        />
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-right bg-navy-900/10"
          variants={{
            hidden: { scaleX: 0 },
            show: { scaleX: 1, transition: { duration: 0.75, ease: EASE } },
          }}
        />
        {trustItems.map(({ icon: Icon, label }) => (
          <motion.div
            key={label}
            className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.1em] text-navy-900/80 sm:justify-center"
            variants={{
              hidden: { opacity: 0, y: 14 },
              show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
            }}
          >
            <motion.span
              className="grid h-8 w-8 place-items-center rounded-full bg-linear-to-br from-forest-700/15 to-gold-200 text-forest-700"
              variants={{
                hidden: { scale: 0.8, opacity: 0 },
                show: { scale: 1, opacity: 1, transition: { duration: 0.5, ease: EASE } },
              }}
            >
              <Icon size={15} />
            </motion.span>
            <span>{label}</span>
          </motion.div>
        ))}
      </motion.section>

      <ScrollShowcaseStory />

      <PromoBento />


      <section ref={picksRef} className="bg-cream-50 px-5 py-16 sm:px-[4%] sm:py-20 lg:px-[5.4%] lg:py-28">
        <Reveal className="mb-9 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className={eyebrow}>A WARDROBE, REFINED</span>
            <h2 className={sectionTitle}>
              Pieces to <em className={accentText}>keep.</em>
            </h2>
          </div>
          <p className="max-w-[290px] text-sm leading-relaxed text-navy-900/65">
            Designed to move with you. Chosen to stay with you.
          </p>
        </Reveal>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 md:gap-x-[18px] md:gap-y-[42px]">
          {picks.map((product, index) => (
            <motion.div
              key={product.id}
              className={index === 1 ? "md:will-change-transform" : undefined}
              style={index === 1 && !reduceMotion ? { y: centerCardY } : undefined}
            >
              <ProductCard product={product} index={index} />
            </motion.div>
          ))}
        </div>
        <Reveal className="relative mt-12 flex flex-wrap items-center justify-between gap-4 pt-5 sm:mt-14">
          <motion.span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-navy-900/10"
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.7, ease: EASE }}
          />
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-navy-900/60 sm:text-xs">
            A FEW OF OUR FAVOURITES
          </span>
          <Link to="/shop" className={textLink}>
            Shop the full collection <ArrowRight size={15} />
          </Link>
        </Reveal>
      </section>

      
      <SpotlightCarousel />

      <CustomisationSpotlight />

      <PersonaliseSection />

    </main>
  );
}
