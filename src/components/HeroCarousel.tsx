import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { studioImages } from "../assets/asset";

const EASE = [0.22, 0.61, 0.36, 1] as const;

const heroSlides = [
  {
    kicker: "TAILORED FOR EVERY STEP",
    title: (
      <>
        Every step
        <br />
        <em className="font-serif font-semibold italic tracking-[-0.02em] text-gold-300">
          starts with you.
        </em>
      </>
    ),
    body: "Bespoke suits, handcrafted brogues, watches, and personalised pieces — curated and finished in Accra.",
    image: studioImages.navySuitHero,
    label: "Midnight tailored suiting",
  },
  {
    kicker: "MADE TO MAKE AN IMPRESSION",
    title: (
      <>
        Walk bold.
        <br />
        <em className="font-serif font-semibold italic tracking-[-0.02em] text-gold-300">
          Live beautifully.
        </em>
      </>
    ),
    body: "From sculpted blazers and dresses to everyday leather carryalls, find pieces that make every outfit intentional.",
    image: studioImages.tailoredDressBlazer,
    label: "Sculpted ivory tailoring",
  },
  {
    kicker: "YOUR STYLE, YOUR MARK",
    title: (
      <>
        Finished
        <br />
        <em className="font-serif font-semibold italic tracking-[-0.02em] text-gold-300">
          just for you.
        </em>
      </>
    ),
    body: "Engraved bracelets, necklaces, watches, caps, and monogrammed gift sets crafted for lasting impressions.",
    image: studioImages.watchGiftBox,
    label: "Watches & engraved sets",
  },
];

const arrowButton =
  "absolute top-1/2 z-20 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/45 bg-navy-950/25 text-cream-50 backdrop-blur-md transition-colors duration-300 hover:bg-cream-50 hover:text-navy-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-400 lg:grid";

function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0]);

  useEffect(() => {
    if (paused || reduceMotion) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % heroSlides.length),
      6500,
    );
    return () => window.clearInterval(timer);
  }, [paused, reduceMotion]);

  const slide = heroSlides[active];

  const goTo = (index: number) =>
    setActive((index + heroSlides.length) % heroSlides.length);

  return (
    <section
      ref={heroRef}
      aria-roledescription="carousel"
      aria-label="Featured collections"
      className="tone-dark relative isolate h-[calc(100svh-72px)] max-h-[860px] min-h-[560px] w-full overflow-hidden bg-navy-950 text-cream-50 sm:h-[calc(100svh-78px)] lg:h-[calc(100svh-86px)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduceMotion ? undefined : { y: bgY, scale: bgScale }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={slide.image}
            className="absolute inset-0 h-full w-full object-cover object-center"
            src={slide.image}
            alt={slide.label}
            initial={reduceMotion ? false : { opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.7 },
              scale: { duration: 7, ease: "linear" },
            }}
          />
        </AnimatePresence>
      </motion.div>

      {/* Dark scrim keeps the copy readable over any photo. */}
      <div className="pointer-events-none absolute inset-0 bg-navy-950/30 sm:bg-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-navy-950/95 via-navy-950/60 to-navy-950/10" />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-navy-950/85 via-transparent to-navy-950/25" />

      <motion.div
        className="relative z-10 mx-auto flex h-full w-full max-w-[1440px] items-center justify-center px-5 will-change-transform sm:justify-start sm:px-[4%] lg:px-[5.4%]"
        style={reduceMotion ? undefined : { y: copyY, opacity: copyOpacity }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`copy-${active}`}
            className="flex w-full max-w-[660px] flex-col items-center pb-24 text-center sm:items-start sm:pb-14 sm:text-left lg:pb-2"
            initial={reduceMotion ? false : { opacity: 0, x: -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <span className="flex items-center justify-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300 sm:justify-start">
              <span className="hidden h-px w-8 bg-linear-to-r from-gold-400 to-transparent sm:inline-block" />
              {slide.kicker}
            </span>

            <h1 className="mt-5 text-[clamp(2.7rem,6.2vw,5.6rem)] font-semibold uppercase leading-[0.96] tracking-[-0.03em] text-cream-50 [text-shadow:0_2px_26px_rgba(7,26,46,0.45)]">
              {slide.title}
            </h1>

            <p className="mx-auto mt-5 max-w-[430px] text-[15px] leading-[1.75] text-cream-100/85 sm:mx-0 sm:text-base">
              {slide.body}
            </p>

            <Link
              to="/shop"
              className="group mt-8 inline-flex h-12 items-center justify-center gap-3 bg-cream-50 px-8 text-xs font-semibold uppercase tracking-[0.16em] text-navy-950 transition-colors duration-300 hover:bg-gold-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream-50"
            >
              Shop the collection
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Editorial scroll prompt that fades cleanly once scrolling begins */}
      <motion.div
        aria-hidden="true"
        style={reduceMotion ? undefined : { opacity: cueOpacity }}
        className="pointer-events-none absolute bottom-6 left-5 z-20 hidden items-center gap-3 sm:left-[4%] sm:flex lg:bottom-8 lg:left-[5.4%]"
      >
        <span className="relative h-8 w-px overflow-hidden bg-cream-100/20">
          {!reduceMotion && (
            <motion.span
              className="absolute inset-x-0 top-0 h-4 bg-gold-300"
              animate={{ y: [-16, 32] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-cream-100/70">
          Scroll to explore
        </span>
      </motion.div>

      <button
        className={`${arrowButton} left-3`}
        aria-label="Previous slide"
        onClick={() => goTo(active - 1)}
      >
        <ChevronLeft size={20} />
      </button>
      <button
        className={`${arrowButton} right-3`}
        aria-label="Next slide"
        onClick={() => goTo(active + 1)}
      >
        <ChevronRight size={20} />
      </button>

      <div className="absolute bottom-5 right-5 z-20 flex items-end gap-2 sm:bottom-7 sm:right-[4%] lg:bottom-8 lg:right-[5.4%]">
        <span className="mb-1 mr-1 hidden text-xs font-medium tabular-nums tracking-[0.18em] text-cream-100/75 sm:block">
          {String(active + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}
        </span>
        {heroSlides.map((item, index) => (
          <button
            key={item.label}
            className={`relative h-14 w-11 overflow-hidden border-2 transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 sm:h-[74px] sm:w-[58px] ${
              index === active
                ? "border-cream-50 opacity-100"
                : "border-white/20 opacity-50 hover:opacity-90"
            }`}
            aria-label={`Show slide ${index + 1}: ${item.label}`}
            aria-current={index === active}
            onClick={() => setActive(index)}
          >
            <img className="h-full w-full object-cover" src={item.image} alt="" />
          </button>
        ))}
      </div>
    </section>
  );
}

export default HeroCarousel;
