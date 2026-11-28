import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { studioImages } from "../assets/asset";
import { focusRing } from "../lib/ui";

const EASE = [0.22, 0.61, 0.36, 1] as const;

const editSlides = [
  {
    code: "01",
    group: "Suiting",
    heroWord: "Tailored",
    caption: "Midnight pinstripe wool suiting, balanced cleanly across the shoulder.",
    productSlug: "midnight-double-breasted-suit",
    title: "Midnight Pinstripe Suit",
    subtitle: "Full-canvas tailoring",
    price: 1850,
    detail:
      "Structured single-breasted wool suiting with crisp chalk pinstripes, horn buttons, and optional inner monogramming tailored in Accra.",
    cutout:
      "/assets/aistudio/blue_single_breasted_blazer_for_men_business_style_party_wear_2036-Photoroom_ed9cd722.png",
  },
  {
    code: "02",
    group: "Suiting",
    heroWord: "Sharp",
    caption: "Three-piece slim tailoring with waistcoat and structured trousers.",
    productSlug: "midnight-double-breasted-suit",
    title: "Obsidian Three-Piece Suit",
    subtitle: "Waistcoat & trouser set",
    price: 1950,
    detail:
      "Jet-black three-piece slim-fit ensemble complete with tailored vest, crisp notch lapels, and breathable lining built for all-day poise.",
    cutout:
      "/assets/aistudio/Elegant_Men_s_3-Piece_Slim_Fit_Suit_Set_-_One_Button_Blazer__Vest___Pants_For___Color__Black_Red_Tan___Size__41r-Photoroom_12baec0a.png",
  },
  {
    code: "03",
    group: "Watches",
    heroWord: "Timeless",
    caption: "Brushed black titanium GPS chronograph built to endure.",
    productSlug: "obsidian-chronograph-bracelet-set",
    title: "Astron Titanium Chronograph",
    subtitle: "Dual-time obsidian dial",
    price: 620,
    detail:
      "Stealth matte-black titanium case and bracelet with multi-dial solar timing and luminous hands for effortless day-to-night wear.",
    cutout:
      "/assets/aistudio/5X_Dual-Time_Sport_Titanium___Astron___Brands___Seiko_Watch_Corporation-Photoroom_475bc956.png",
  },
  {
    code: "04",
    group: "Watches",
    heroWord: "Precision",
    caption: "Deep midnight dial framed against stitched cognac suede.",
    productSlug: "obsidian-chronograph-bracelet-set",
    title: "Benyar Midnight & Suede Chrono",
    subtitle: "Waterproof leather strap",
    price: 490,
    detail:
      "Polished steel chronograph featuring sun-moon sub-dials, date window, and a supple tan suede strap that softens with every wear.",
    cutout:
      "/assets/aistudio/Amazon_com__BY_BENYAR_Men_s_Watches_Waterproof_-Photoroom_8a029a69.png",
  },
  {
    code: "05",
    group: "Watches",
    heroWord: "Lustre",
    caption: "Two-tone brushed steel & gold with a cobalt chronograph bezel.",
    productSlug: "obsidian-chronograph-bracelet-set",
    title: "Cobalt & Gold Dress Chronograph",
    subtitle: "Two-tone stainless steel",
    price: 580,
    detail:
      "A bold sunburst blue dial paired with champagne gold center links and precision chronograph pushers — made to catch evening light.",
    cutout:
      "/assets/aistudio/Amazon_com__Mens_Watches_Chronograph_Black_Gold_-Photoroom_c43953b8.png",
  },
  {
    code: "06",
    group: "Caps",
    heroWord: "Crowned",
    caption: "Structured monochrome cotton twill finished with subtle hardware.",
    productSlug: "monogrammed-atelier-cap",
    title: "Monochrome Metal-Tab Cap",
    subtitle: "Structured six-panel twill",
    price: 145,
    detail:
      "Heavyweight black cotton twill cap with a curved brim, minimal metallic bar emblem, and optional custom embroidery on request.",
    cutout: "/assets/aistudio/Cap_for_men_in_UAE-Photoroom_53c14a77.png",
  },
  {
    code: "07",
    group: "Caps",
    heroWord: "Relaxed",
    caption: "Warm ivory crown & espresso contrast brim in washed cotton.",
    productSlug: "monogrammed-atelier-cap",
    title: "Two-Tone Heritage Cap",
    subtitle: "Cream & espresso twill",
    price: 145,
    detail:
      "Relaxed six-panel silhouette pairing warm oatmeal cotton with a rich brown suede-feel peak and raised tonal embroidery.",
    cutout:
      "/assets/aistudio/_47_New_York_Yankees_Two-Tone_Baseball_Hat-Photoroom_b676970f.png",
  },
  {
    code: "08",
    group: "Formal",
    heroWord: "Command",
    caption: "Razor-clean obsidian two-piece suiting for milestone nights.",
    productSlug: "midnight-double-breasted-suit",
    title: "Obsidian Classic Formal Suit",
    subtitle: "Evening tailoring",
    price: 1850,
    detail:
      "Sharp two-button black wool tailoring with satin-trim pockets and flat-front trousers — built for weddings, galas, and formal dinners.",
    cutout: "/assets/aistudio/740771838759986016-Photoroom_e33ae2a5.png",
  },
];

const editGroups = [
  { label: "Suiting", targetIndex: 0 },
  { label: "Watches", targetIndex: 2 },
  { label: "Caps", targetIndex: 5 },
  { label: "Formal", targetIndex: 7 },
];

const inspectDetails = [
  {
    code: "01",
    navLabel: "Tailoring",
    heroWord: "Tailored",
    caption: "Full-canvas midnight suiting, balanced across the shoulder.",
    productSlug: "midnight-double-breasted-suit",
    title: "Midnight Double-Breasted Suit",
    subtitle: "Full-canvas tailoring",
    price: 1850,
    detail:
      "Cut from breathable midnight navy wool with pitched sleeves, horn buttons, and optional inner monogramming finished by hand in Accra.",
    topImage: studioImages.navySuitHero,
    bottomImage: studioImages.brogueShoes,
  },
  {
    code: "02",
    navLabel: "Silhouettes",
    heroWord: "Sculpted",
    caption: "Architectural ivory lines made for poise and ease.",
    productSlug: "sculpted-ivory-suit-dress",
    title: "The Sculpted Ivory Suit Dress",
    subtitle: "Structured women's edit",
    price: 920,
    detail:
      "A contoured warm-ivory blazer paired with a clean pencil dress — tailored with crisp seaming for effortless day-to-evening transitions.",
    topImage: studioImages.tailoredDressBlazer,
    bottomImage: studioImages.leatherBriefcase,
  },
  {
    code: "03",
    navLabel: "Leather",
    heroWord: "Crafted",
    caption: "Full-grain hides hand-lasted and burnished to last.",
    productSlug: "heritage-wingtip-brogues",
    title: "Heritage Wingtip Brogues",
    subtitle: "Hand-lasted footwear",
    price: 540,
    detail:
      "Supple black full-grain leather brogues paired with structured chestnut carryalls, finished with bronze clasps and cushioned insoles.",
    topImage: studioImages.brogueShoes,
    bottomImage: studioImages.leatherBriefcase,
  },
  {
    code: "04",
    navLabel: "Personal",
    heroWord: "Engraved",
    caption: "Your initials, dates, and mark cut cleanly into metal.",
    productSlug: "obsidian-chronograph-bracelet-set",
    title: "Obsidian Watch & Cuff Set",
    subtitle: "Personalised gift box",
    price: 620,
    detail:
      "Brushed black steel chronograph and custom-engraved bracelet presented in midnight velvet, alongside gold tag pendants and caps.",
    topImage: studioImages.watchGiftBox,
    bottomImage: studioImages.engravedJewelry,
  },
];

export default function ScrollShowcaseStory() {
  const reduceMotion = useReducedMotion();

  // Part 1: Typographic Wipe ("ONE COLLECTION.")
  const wipeRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: wipeProgress } = useScroll({
    target: wipeRef,
    offset: ["start start", "end end"],
  });
  const smoothWipe = useSpring(wipeProgress, { stiffness: 160, damping: 28 });
  const lightOpacity = useTransform(smoothWipe, [0.32, 0.62], [1, 0]);
  const darkOpacity = useTransform(smoothWipe, [0.32, 0.62], [0, 1]);
  const titleScale = useTransform(smoothWipe, [0, 0.5, 1], [0.88, 1.02, 1.12]);
  const subY = useTransform(smoothWipe, [0, 0.5, 1], [18, 0, -14]);
  const wipeBgScale = useTransform(smoothWipe, [0, 1], [1.08, 1]);
  const topOrbitY = useTransform(smoothWipe, [0, 1], [0, -24]);
  const bottomOrbitY = useTransform(smoothWipe, [0, 1], [0, 24]);
  const topLeftRotate = useTransform(smoothWipe, [0, 1], [-7, -2]);
  const topRightRotate = useTransform(smoothWipe, [0, 1], [6, 2]);
  const bottomLeftRotate = useTransform(smoothWipe, [0, 1], [6, 2]);
  const bottomRightRotate = useTransform(smoothWipe, [0, 1], [-7, -2]);

  // Part 2: Auto-Playing & Interactive Single-Image Slideshow ("ONE EDIT. EVERY POSSIBILITY.")
  const [activeEdit, setActiveEdit] = useState(0);
  const [editDirection, setEditDirection] = useState(1);
  const [editPaused, setEditPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || editPaused) return;
    const timer = window.setInterval(() => {
      setEditDirection(1);
      setActiveEdit((prev) => (prev + 1) % editSlides.length);
    }, 4600);
    return () => window.clearInterval(timer);
  }, [editPaused, reduceMotion]);

  const goToEdit = (index: number) => {
    const next = (index + editSlides.length) % editSlides.length;
    setEditDirection(next >= activeEdit ? 1 : -1);
    setActiveEdit(next);
  };

  const stepEdit = (delta: number) => {
    setEditDirection(delta >= 0 ? 1 : -1);
    setActiveEdit((prev) => (prev + delta + editSlides.length) % editSlides.length);
  };

  // Part 3: Full-Width Floating Editorial Showcase ("LOOK CLOSER.")
  const closerRef = useRef<HTMLDivElement>(null);
  const [activeDetail, setActiveDetail] = useState(0);
  const { scrollYProgress: closerProgress } = useScroll({
    target: closerRef,
    offset: ["start start", "end end"],
  });
  const smoothCloser = useSpring(closerProgress, { stiffness: 145, damping: 26 });

  const wordX = useTransform(smoothCloser, [0, 1], [18, -28]);
  const topCardY = useTransform(smoothCloser, [0, 0.5, 1], [-18, -32, -14]);
  const topCardRotate = useTransform(smoothCloser, [0, 0.5, 1], [-8, -4, -10]);
  const bottomCardY = useTransform(smoothCloser, [0, 0.5, 1], [24, 38, 18]);
  const bottomCardRotate = useTransform(smoothCloser, [0, 0.5, 1], [7, 11, 5]);
  const shadowScale = useTransform(smoothCloser, [0, 0.5, 1], [0.9, 1.08, 0.94]);

  useMotionValueEvent(smoothCloser, "change", (latest) => {
    const idx = Math.min(
      inspectDetails.length - 1,
      Math.max(0, Math.floor(latest * inspectDetails.length)),
    );
    setActiveDetail(idx);
  });

  const jumpToCloser = (index: number) => {
    setActiveDetail(index);
    const el = closerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.35) / inspectDetails.length;
    window.scrollTo({
      top: docTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const currentEdit = editSlides[activeEdit];
  const currentDetail = inspectDetails[activeDetail];

  if (reduceMotion) {
    return (
      <section className="tone-dark bg-navy-950 px-5 py-16 text-cream-50 sm:px-[4%] lg:px-[5.4%]">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            ONE COLLECTION
          </p>
          <h2 className="mt-3 font-serif text-4xl font-bold tracking-tight sm:text-6xl">
            One edit. Every possibility.
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {editSlides.slice(0, 4).map((slide) => (
              <Link
                key={slide.code}
                to="/shop"
                className="group overflow-hidden rounded-sm border border-white/10 bg-[#0b1f34] p-4"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-sm bg-radial from-white/5 to-transparent p-3">
                  <img
                    src={slide.cutout}
                    alt={slide.title}
                    className="h-full w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.7)]"
                  />
                </div>
                <p className="mt-3 font-serif text-base font-semibold text-cream-50">
                  {slide.title}
                </p>
                <p className="mt-0.5 text-xs text-cream-100/70">{slide.subtitle}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="relative">
      {/* ACT 1: Full-Viewport Typographic Light-to-Dark Wipe */}
      <div ref={wipeRef} className="relative h-[165vh]">
        <div className="sticky top-[72px] flex h-[calc(100svh-72px)] w-full items-center justify-center overflow-hidden sm:top-[78px] sm:h-[calc(100svh-78px)] lg:top-[86px] lg:h-[calc(100svh-86px)]">
          {/* Light / Theme-Adaptive Editorial State */}
          <motion.div
            style={{ opacity: lightOpacity }}
            className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-cream-50 px-6 text-center text-navy-950"
          >
            <motion.div
              aria-hidden="true"
              style={{ scale: wipeBgScale }}
              className="pointer-events-none absolute inset-0 will-change-transform"
            >
              <img
                src={studioImages.tailoredDressBlazer}
                alt=""
                className="h-full w-full object-cover object-top opacity-55"
              />
              <div className="absolute inset-0 bg-radial from-cream-50/82 via-cream-50/48 to-cream-200/35" />
            </motion.div>

            {/* Surrounding Editorial Product Frames */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] mx-auto max-w-[1440px]">
              <motion.figure
                style={{ y: topOrbitY, rotate: topLeftRotate }}
                className="absolute left-[5%] top-[6%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-navy-900/15 bg-cream-200 opacity-95 shadow-[0_22px_48px_-20px_rgba(6,19,34,0.5)] sm:left-[5%] sm:top-[9%] sm:h-40 sm:w-32 lg:left-[7%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.brogueShoes} alt="" className="h-full w-full object-cover" />
              </motion.figure>
              <motion.figure
                style={{ y: topOrbitY, rotate: topRightRotate }}
                className="absolute right-[5%] top-[7%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-navy-900/15 bg-cream-200 opacity-95 shadow-[0_22px_48px_-20px_rgba(6,19,34,0.5)] sm:right-[5%] sm:top-[10%] sm:h-40 sm:w-32 lg:right-[7%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.watchGiftBox} alt="" className="h-full w-full object-cover" />
              </motion.figure>
              <motion.figure
                style={{ y: bottomOrbitY, rotate: bottomLeftRotate }}
                className="absolute bottom-[5%] left-[5%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-navy-900/15 bg-cream-200 opacity-95 shadow-[0_22px_48px_-20px_rgba(6,19,34,0.5)] sm:bottom-[9%] sm:left-[6%] sm:h-40 sm:w-32 lg:left-[8%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.leatherBriefcase} alt="" className="h-full w-full object-cover" />
              </motion.figure>
              <motion.figure
                style={{ y: bottomOrbitY, rotate: bottomRightRotate }}
                className="absolute bottom-[6%] right-[5%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-navy-900/15 bg-cream-200 opacity-95 shadow-[0_22px_48px_-20px_rgba(6,19,34,0.5)] sm:bottom-[9%] sm:right-[6%] sm:h-40 sm:w-32 lg:right-[8%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.engravedJewelry} alt="" className="h-full w-full object-cover" />
              </motion.figure>
            </div>

            <motion.div style={{ scale: titleScale }} className="relative z-10 will-change-transform">
              <span className="block text-xs font-semibold uppercase tracking-[0.28em] text-gold-700">
                STYLISH STEPS COLLECTION
              </span>
              <h2 className="mt-4 font-serif text-[clamp(3.2rem,10vw,8.8rem)] font-bold uppercase leading-[0.88] tracking-[-0.05em] text-navy-950">
                ONE
                <br />
                <em className="font-serif font-bold italic tracking-[-0.02em] text-navy-900">
                  Collection.
                </em>
              </h2>
            </motion.div>
            <motion.p
              style={{ y: subY }}
              className="relative z-10 mt-7 max-w-md text-xs uppercase tracking-[0.18em] text-navy-900/80 sm:text-sm"
            >
              From tailoring to everyday footwear — scroll to enter the studio
            </motion.p>
          </motion.div>

          {/* Nocturnal Reveal State */}
          <motion.div
            style={{ opacity: darkOpacity }}
            className="tone-dark absolute inset-0 flex flex-col items-center justify-center overflow-hidden bg-[#061322] px-6 text-center text-cream-50"
          >
            <motion.div
              aria-hidden="true"
              style={{ scale: wipeBgScale }}
              className="pointer-events-none absolute inset-0 will-change-transform"
            >
              <img
                src={studioImages.navySuitHero}
                alt=""
                className="h-full w-full object-cover object-[center_20%] opacity-55"
              />
              <div className="absolute inset-0 bg-linear-to-b from-[#061322]/65 via-[#061322]/45 to-[#061322]/75" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(6,19,34,0.68)_0%,rgba(200,162,90,0.16)_52%,transparent_80%)]" />
            </motion.div>

            {/* Surrounding Nocturnal Product Frames */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] mx-auto max-w-[1440px]">
              <motion.figure
                style={{ y: topOrbitY, rotate: topLeftRotate }}
                className="absolute left-[5%] top-[6%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-gold-400/30 bg-[#0b1f3a] opacity-95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:left-[5%] sm:top-[9%] sm:h-40 sm:w-32 lg:left-[7%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.tailoredDressBlazer} alt="" className="h-full w-full object-cover object-top" />
              </motion.figure>
              <motion.figure
                style={{ y: topOrbitY, rotate: topRightRotate }}
                className="absolute right-[5%] top-[7%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-gold-400/30 bg-[#0b1f3a] opacity-95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:right-[5%] sm:top-[10%] sm:h-40 sm:w-32 lg:right-[7%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.customDiaryBottle} alt="" className="h-full w-full object-cover" />
              </motion.figure>
              <motion.figure
                style={{ y: bottomOrbitY, rotate: bottomLeftRotate }}
                className="absolute bottom-[5%] left-[5%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-gold-400/30 bg-[#0b1f3a] opacity-95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:bottom-[9%] sm:left-[6%] sm:h-40 sm:w-32 lg:left-[8%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.embroideredCap} alt="" className="h-full w-full object-cover" />
              </motion.figure>
              <motion.figure
                style={{ y: bottomOrbitY, rotate: bottomRightRotate }}
                className="absolute bottom-[6%] right-[5%] h-[132px] w-[108px] overflow-hidden rounded-sm border border-gold-400/30 bg-[#0b1f3a] opacity-95 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] sm:bottom-[9%] sm:right-[6%] sm:h-40 sm:w-32 lg:right-[8%] lg:h-52 lg:w-40 xl:h-60 xl:w-48"
              >
                <img src={studioImages.customSweatshirt} alt="" className="h-full w-full object-cover" />
              </motion.figure>
            </div>

            <motion.div style={{ scale: titleScale }} className="relative z-10 will-change-transform">
              <span className="block text-xs font-semibold uppercase tracking-[0.28em] text-gold-300">
                THE ATELIER LINEUP
              </span>
              <h2 className="mt-4 font-serif text-[clamp(3.2rem,10vw,8.8rem)] font-bold uppercase leading-[0.88] tracking-[-0.05em]">
                ONE
                <br />
                <em className="font-serif font-bold italic tracking-[-0.02em] text-gold-300">
                  Collection.
                </em>
              </h2>
            </motion.div>
            <motion.p
              style={{ y: subY }}
              className="relative z-10 mt-7 max-w-md text-xs uppercase tracking-[0.18em] text-cream-100/85 sm:text-sm"
            >
              Four signatures, built for every rhythm of your week
            </motion.p>
          </motion.div>
        </div>
      </div>

      {/* ACT 2: Full-Width Single-Image Slideshow ("ONE EDIT. EVERY POSSIBILITY.") */}
      <section
        aria-roledescription="carousel"
        aria-label="One edit featured collection slideshow"
        onMouseEnter={() => setEditPaused(true)}
        onMouseLeave={() => setEditPaused(false)}
        onFocusCapture={() => setEditPaused(true)}
        onBlurCapture={() => setEditPaused(false)}
        className="tone-dark relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden bg-linear-to-br from-[#061322] via-[#091f1b] to-[#071d15] px-5 py-6 text-cream-50 sm:min-h-[680px] sm:px-[4%] sm:py-8 lg:min-h-[calc(100svh-86px)] lg:px-[5.4%] lg:py-10"
      >
        {/* Subtle studio forest & gold radial glow */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_48%_52%,rgba(200,162,90,0.16),transparent_56%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_85%,rgba(17,83,49,0.24),transparent_48%)]" />

        {/* Top Bar */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="font-serif text-[15px] font-bold tracking-tight text-cream-50 sm:text-[17px]">
              One edit<span className="text-gold-300">.</span>
            </span>
            <span className="hidden text-xs uppercase tracking-[0.18em] text-cream-100/60 sm:inline">
              / Every possibility
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-6">
            <nav className="hidden items-center gap-5 md:flex" aria-label="Collection edit categories">
              {editGroups.map((group) => (
                <button
                  key={group.label}
                  type="button"
                  onClick={() => goToEdit(group.targetIndex)}
                  className={`text-xs font-medium tracking-[0.06em] transition-colors ${
                    currentEdit.group === group.label
                      ? "text-gold-300"
                      : "text-cream-100/65 hover:text-cream-50"
                  } ${focusRing}`}
                >
                  {group.label}
                </button>
              ))}
            </nav>
          
          </div>
        </div>

        {/* Center Full-Width Layered Stage: Giant Display Title + Cutout Image on Right */}
        <div className="relative z-10 mx-auto my-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col justify-center py-4 sm:py-6">
          <div className="relative flex min-h-[260px] w-full flex-col justify-center sm:min-h-[370px] lg:min-h-[460px]">
            {/* Layer 1 (z-10): Giant Display Headline spanning full width */}
            <div className="pointer-events-none relative z-10 w-full">
              <AnimatePresence mode="wait" custom={editDirection}>
                <motion.div
                  key={currentEdit.code}
                  initial={{ opacity: 0, x: editDirection * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -editDirection * 24 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="will-change-transform"
                >
                  <h2 className="select-none whitespace-nowrap font-serif text-[clamp(3.3rem,14.5vw,12rem)] font-bold leading-[0.88] tracking-[-0.045em] text-cream-50">
                    {currentEdit.heroWord}
                  </h2>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Layer 2 (z-20): Single Oversized Transparent Cutout Floating on Right Side */}
            <div className="pointer-events-none absolute right-0 top-1/2 z-20 flex -translate-y-1/2 items-center justify-center sm:right-[2%] lg:right-[4%] xl:right-[5%]">
              {/* Ambient studio halo behind silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[86%] w-[86%] rounded-full bg-[radial-gradient(circle,rgba(200,162,90,0.22)_0%,transparent_70%)] blur-2xl"
              />

              {/* Grounded Soft Studio Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 h-6 w-[72%] rounded-full bg-black/75 blur-xl sm:-bottom-4 sm:h-9"
              />

              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative flex h-[230px] w-[230px] items-center justify-center will-change-transform sm:h-[340px] sm:w-[340px] lg:h-[460px] lg:w-[460px] xl:h-[520px] xl:w-[520px]"
              >
                <AnimatePresence mode="wait" custom={editDirection}>
                  <motion.img
                    key={currentEdit.cutout}
                    src={currentEdit.cutout}
                    alt={currentEdit.title}
                    initial={{ opacity: 0, scale: 0.88, x: editDirection * 34, rotate: editDirection * 3 }}
                    animate={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, scale: 0.92, x: -editDirection * 34, rotate: -editDirection * 2 }}
                    transition={{ duration: 0.5, ease: EASE }}
                    className="h-full w-full object-contain drop-shadow-[0_34px_54px_rgba(0,0,0,0.9)]"
                  />
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Hairline + Editorial Caption under Left Headline */}
            <div className="relative z-10 mt-14 flex max-w-[230px] items-center gap-3 sm:mt-20 sm:max-w-[300px] lg:mt-24">
              <span className="h-px w-8 shrink-0 bg-gold-400/60" />
              <p className="text-xs leading-relaxed text-cream-100/80 sm:text-sm">
                {currentEdit.caption}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Product Details on Left + Slideshow Navigation on Right */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:pt-6">
        

          {/* Interactive Slideshow Controls: Prev/Next + Halo Dots */}
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepEdit(-1)}
                aria-label="Previous slide"
                className={`grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-cream-50 transition-colors hover:border-gold-300 hover:text-gold-300 ${focusRing}`}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => stepEdit(1)}
                aria-label="Next slide"
                className={`grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-cream-50 transition-colors hover:border-gold-300 hover:text-gold-300 ${focusRing}`}
              >
                <ChevronRight size={15} />
              </button>
            </div>

            <div
              className="flex items-center gap-1.5 sm:gap-2"
              role="tablist"
              aria-label="Edit slideshow slides"
            >
              {editSlides.map((item, index) => {
                const isActive = index === activeEdit;
                return (
                  <button
                    key={item.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`View ${item.title}`}
                    onClick={() => goToEdit(index)}
                    className={`grid h-5 w-5 place-items-center rounded-full transition-all ${
                      isActive
                        ? "border border-gold-300/80"
                        : "border border-transparent hover:border-white/25"
                    } ${focusRing}`}
                  >
                    <span
                      className={`rounded-full transition-all ${
                        isActive ? "h-1.5 w-1.5 bg-gold-300" : "h-1 w-1 bg-cream-100/40"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ACT 3: Full-Width Floating Showcase ("LOOK CLOSER.") */}
      <div
        ref={closerRef}
        className="tone-dark relative h-[280vh] border-t border-white/10 bg-linear-to-br from-[#162231] via-[#0c1724] to-[#071019]"
      >
        <div className="sticky top-[72px] flex h-[calc(100svh-72px)] w-full flex-col justify-between overflow-hidden px-5 py-5 text-cream-50 sm:top-[78px] sm:h-[calc(100svh-78px)] sm:px-[4%] sm:py-7 lg:top-[86px] lg:h-[calc(100svh-86px)] lg:px-[5.4%] lg:py-9">
          {/* Subtle ambient studio lighting */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_48%_50%,rgba(200,162,90,0.12),transparent_58%)]" />

          {/* Top Frame Bar */}
          <div className="relative z-20 mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <span className="font-serif text-[15px] font-semibold tracking-tight text-cream-50 sm:text-[17px]">
                Look closer<span className="text-gold-300">.</span>
              </span>
              <span className="hidden text-xs uppercase tracking-[0.18em] text-cream-100/60 sm:inline">
                / Craft & Detail
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-6">
              <nav className="hidden items-center gap-5 md:flex" aria-label="Craftsmanship chapters">
                {inspectDetails.map((item, index) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => jumpToCloser(index)}
                    className={`text-xs font-medium tracking-[0.06em] transition-colors ${
                      index === activeDetail
                        ? "text-gold-300"
                        : "text-cream-100/65 hover:text-cream-50"
                    } ${focusRing}`}
                  >
                    {item.navLabel}
                  </button>
                ))}
              </nav>
            
            </div>
          </div>

          {/* Center 3-Column Layered Stage */}
          <div className="relative z-10 mx-auto my-auto grid min-h-0 w-full max-w-[1440px] flex-1 items-center gap-2.5 py-1 sm:gap-4 sm:py-2 lg:grid-cols-[0.95fr_1.05fr_1fr] lg:gap-6">
            {/* Left: Oversized Display Typography + Hairline Caption */}
            <div className="relative z-10 flex flex-col justify-center overflow-visible">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDetail.code}
                  style={{ x: wordX }}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  className="will-change-transform"
                >
                  <h2 className="font-serif text-[clamp(2.4rem,8.5vw,7.4rem)] font-bold leading-[0.88] tracking-[-0.045em] text-cream-50 select-none lg:whitespace-nowrap">
                    {currentDetail.heroWord}
                  </h2>
                </motion.div>
              </AnimatePresence>

              <div className="mt-2 flex items-center gap-3 sm:mt-6 lg:mt-12">
                <span className="h-px w-8 shrink-0 bg-cream-100/45" />
                <p className="max-w-[250px] text-xs leading-relaxed text-cream-100/80 sm:text-sm">
                  {currentDetail.caption}
                </p>
              </div>
            </div>

            {/* Center: Twin Floating Angled Overlapping Product Frames */}
            <div className="relative z-20 flex h-[165px] items-center justify-center sm:h-[270px] lg:h-[410px]">
              {/* Grounded Soft Shadow */}
              <motion.div
                style={{ scaleX: shadowScale }}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 h-6 w-[68%] rounded-full bg-black/65 blur-xl sm:bottom-3 sm:h-10"
              />

              {/* Upper Floating Angled Frame */}
              <motion.div
                style={{ y: topCardY, rotate: topCardRotate }}
                className="relative -mr-7 h-[120px] w-[96px] overflow-hidden rounded-[16px] border border-white/25 bg-navy-950 shadow-[0_28px_60px_-15px_rgba(0,0,0,0.85)] will-change-transform sm:-mr-12 sm:h-[205px] sm:w-[164px] sm:rounded-[24px] lg:h-[260px] lg:w-[205px]"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentDetail.topImage}
                    src={currentDetail.topImage}
                    alt={currentDetail.title}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="h-full w-full object-cover object-top"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-linear-to-tr from-black/25 via-transparent to-white/15" />
              </motion.div>

              {/* Lower Floating Angled Frame */}
              <motion.div
                style={{ y: bottomCardY, rotate: bottomCardRotate }}
                className="relative -ml-5 h-[120px] w-[96px] overflow-hidden rounded-[16px] border border-gold-400/35 bg-navy-950 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.9)] will-change-transform sm:-ml-10 sm:h-[205px] sm:w-[164px] sm:rounded-[24px] lg:h-[260px] lg:w-[205px]"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentDetail.bottomImage}
                    src={currentDetail.bottomImage}
                    alt={currentDetail.subtitle}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="h-full w-full object-cover object-center"
                  />
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-linear-to-bl from-white/15 via-transparent to-black/35" />
              </motion.div>
            </div>

            {/* Right: Editorial Spec, Dot Pager & Pill CTA */}
            <div className="relative z-20 flex flex-col items-start justify-center lg:pl-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentDetail.code}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="w-full"
                >
                  <p className="text-[15px] font-semibold text-cream-50 sm:text-base">
                    {currentDetail.title}{" "}
                    <span className="font-normal text-cream-100/65">
                      ({currentDetail.subtitle})
                    </span>
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-[360px] text-xs leading-[1.6] text-cream-100/75 sm:mt-4 sm:line-clamp-none sm:text-sm sm:leading-[1.7]">
                    {currentDetail.detail}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Interactive Dot Pager with Halo Ring */}
              <div
                className="mt-2.5 flex items-center gap-2.5 sm:mt-6 sm:gap-3"
                role="tablist"
                aria-label="Detail slides"
              >
                {inspectDetails.map((item, index) => {
                  const isActive = index === activeDetail;
                  return (
                    <button
                      key={item.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Inspect ${item.title}`}
                      onClick={() => jumpToCloser(index)}
                      className={`grid h-5 w-5 place-items-center rounded-full transition-all ${
                        isActive
                          ? "border border-cream-100/65"
                          : "border border-transparent hover:border-white/25"
                      } ${focusRing}`}
                    >
                      <span
                        className={`rounded-full transition-all ${
                          isActive ? "h-1.5 w-1.5 bg-cream-50" : "h-1 w-1 bg-cream-100/40"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Collection Link */}
              <div className="mt-4 flex flex-wrap items-center gap-4 sm:mt-7">
                <Link
                  to="/shop"
                  className={`inline-flex items-center gap-2 border-b border-gold-400/50 pb-1 text-xs font-semibold uppercase tracking-[0.14em] text-cream-100 transition-colors hover:border-gold-300 hover:text-gold-300 ${focusRing}`}
                >
                  Explore the collection <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
