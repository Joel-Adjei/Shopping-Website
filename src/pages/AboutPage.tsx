import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Instagram,
  MessageCircle,
  Music2,
  Phone,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { studioImages } from "../assets/asset";
import Reveal from "../components/Reveal";
import {
  accentText,
  btnGold,
  btnPrimary,
  displayTitle,
  eyebrow,
  eyebrowLine,
  focusRing,
  layoutX,
  sectionTitle,
} from "../lib/ui";
import { normalizeWhatsAppNumber } from "../lib/whatsapp";
import { useStoreSettingsStore } from "../stores/useStoreSettingsStore";
import { money } from "../util/export";

const EASE = [0.22, 0.61, 0.36, 1] as const;

function socialHandle(url: string | null): string | null {
  if (!url) return null;
  const segment = url.replace(/\/+$/, "").split("/").filter(Boolean).pop();
  return segment ? `@${segment.replace(/^@/, "")}` : null;
}

type CraftDiscipline = {
  id: string;
  num: string;
  label: string;
  title: string;
  summary: string;
  primaryImage: string;
  primaryAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
  specs: { label: string; value: string }[];
  shopFilter?: string;
};

const CRAFT_DISCIPLINES: CraftDiscipline[] = [
  {
    id: "tailoring",
    num: "01",
    label: "Tailoring & Apparel",
    title: "Structured silhouettes cut around your posture.",
    summary:
      "Two- and three-piece suits, tailored dresses, blazers, and heavyweight sweatshirts finished in crisp wool blends and breathable cottons — fitted to your exact notes.",
    primaryImage: studioImages.tailoredDressBlazer,
    primaryAlt: "Tailored cream dress blazer from Stylish Steps Collection",
    secondaryImage: studioImages.customSweatshirt,
    secondaryAlt: "Custom heavyweight embroidered sweatshirt",
    specs: [
      { label: "Fit options", value: "Standard sizing or custom measurements" },
      { label: "Finishing", value: "Monogram cuffs, woven labels & crest stitch" },
      { label: "Occasions", value: "Boardroom, weddings & elevated weekends" },
    ],
  },
  {
    id: "leather",
    num: "02",
    label: "Leather & Footwear",
    title: "Full-grain leather built to carry your initials.",
    summary:
      "Hand-polished brogues, structured briefcases, and daily carry pieces shaped from rich hides and cleanly blind-debossed with your name or monogram.",
    primaryImage: studioImages.leatherBriefcase,
    primaryAlt: "Structured handcrafted brown leather briefcase",
    secondaryImage: studioImages.brogueShoes,
    secondaryAlt: "Hand-polished leather brogue dress shoes",
    specs: [
      { label: "Materials", value: "Full-grain cowhide & burnished hardware" },
      { label: "Finishing", value: "Blind debossing or gold-foil initials" },
      { label: "Care", value: "Polished, conditioned & boxed before dispatch" },
    ],
  },
  {
    id: "timepieces",
    num: "03",
    label: "Watches & Jewellery",
    title: "Keepsakes engraved with meaning.",
    summary:
      "Dress watches paired with custom dial lettering or caseback engraving, alongside precision-engraved bracelets and pendants curated for milestones.",
    primaryImage: studioImages.watchGiftBox,
    primaryAlt: "Luxury wristwatch presented in a velvet gift box",
    secondaryImage: studioImages.engravedJewelry,
    secondaryAlt: "Engraved gold-tone bracelet and pendant jewellery",
    specs: [
      { label: "Personalisation", value: "Dial monogram, caseback date & clasp engraving" },
      { label: "Presentation", value: "Signature cushioned presentation box" },
      { label: "Gifting", value: "Ideal for anniversaries, graduations & groomsmen" },
    ],
  },
  {
    id: "merch",
    num: "04",
    label: "Corporate & Gifts",
    title: "Cohesive sets for teams, launches, and hosts.",
    summary:
      "Embroidered caps, engraved insulated bottles, leather-bound diaries, and custom apparel compiled into unified gift sets for brands and private celebrations.",
    primaryImage: studioImages.customDiaryBottle,
    primaryAlt: "Custom engraved diary and insulated bottle gift set",
    secondaryImage: studioImages.embroideredCap,
    secondaryAlt: "Custom embroidered structured cap",
    specs: [
      { label: "Order scale", value: "From one thoughtful box to 200+ team kits" },
      { label: "Branding", value: "Multi-colour embroidery & laser engraving" },
      { label: "Turnaround", value: "Dedicated confirmation before production" },
    ],
  },
];

const ATELIER_PILLARS = [
  {
    num: "01",
    title: "Made to fit",
    detail: "Garments tailored to your measurements or curated studio sizing.",
  },
  {
    num: "02",
    title: "Signed in-house",
    detail: "Debossing, engraving, and embroidery completed by our team.",
  },
  {
    num: "03",
    title: "Single or bulk",
    detail: "Order one signature keepsake or outfit an entire corporate team.",
  },
  {
    num: "04",
    title: "Ghana-wide",
    detail: "Tracked dispatch from Accra to your doorstep.",
  },
];

export default function AboutPage() {
  const reduceMotion = useReducedMotion();
  const [activeCraftId, setActiveCraftId] = useState<string>(CRAFT_DISCIPLINES[0].id);

  const settings = useStoreSettingsStore((state) => state.settings);
  const whatsappDigits = normalizeWhatsAppNumber(settings.whatsapp_number);
  const whatsappUrl = whatsappDigits ? `https://wa.me/${whatsappDigits}` : null;
  const phoneDisplay = settings.contact_phone || (whatsappDigits ? `+${whatsappDigits}` : "");
  const instagramHandle = socialHandle(settings.instagram_url);
  const tiktokHandle = socialHandle(settings.tiktok_url);

  const deliveryStepText =
    settings.standard_delivery_fee === 0 || settings.free_delivery_threshold === 0
      ? "Nationwide delivery across Ghana — complimentary on every order."
      : `Nationwide delivery across Ghana. Complimentary on orders from ${money(settings.free_delivery_threshold).replace(".00", "")}, otherwise ${money(settings.standard_delivery_fee).replace(".00", "")}.`;

  const orderSteps = [
    {
      num: "01",
      title: "Share your brief",
      text: "Pick a piece from the collection or message us a reference, measurement note, name, or crest.",
    },
    {
      num: "02",
      title: "Approve & check out",
      text: "We confirm the material, placement, and total. Pay smoothly on delivery or via Mobile Money.",
    },
    {
      num: "03",
      title: "Delivered to your door",
      text: deliveryStepText,
    },
  ];

  const activeCraft =
    CRAFT_DISCIPLINES.find((item) => item.id === activeCraftId) ?? CRAFT_DISCIPLINES[0];

  const heroEnter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.65, delay, ease: EASE },
        };

  return (
    <main className="overflow-x-clip bg-cream-100 text-navy-900">
      {/* 1. Editorial Hero Split */}
      <section className={`relative bg-cream-100 pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20 ${layoutX}`}>
        <div className="pointer-events-none absolute -left-24 top-8 h-72 w-72 rounded-full bg-gold-200/35 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-6 h-80 w-80 rounded-full bg-forest-600/8 blur-3xl" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1.04fr_0.96fr] lg:gap-14 xl:gap-20">
          <div>
            <motion.span className={eyebrow} {...heroEnter(0)}>
              <span className={eyebrowLine} />
              STYLISH STEPS COLLECTION · ACCRA
            </motion.span>

            <motion.h1
              className={`${displayTitle} my-6 [text-wrap:balance]`}
              {...heroEnter(0.08)}
            >
              Crafted for presence.
              <br />
              Finished <em className={accentText}>for you.</em>
            </motion.h1>

            <motion.p
              className="max-w-[540px] text-[15.5px] leading-[1.82] text-navy-900/80 sm:text-base"
              {...heroEnter(0.16)}
            >
              Stylish Steps Collection is a Ghanaian fashion and accessories house
              built around personal distinction. Tailored suits and dresses,
              hand-finished brogues, full-grain leather bags, watches, and curated
              gifts — made to carry your fit, your initials, or your brand.
            </motion.p>

            <motion.p
              className="mt-7 border-y border-navy-900/12 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-navy-800/80"
              {...heroEnter(0.22)}
            >
              Accra Atelier <span className="mx-2 text-gold-600">·</span> Made to Measure{" "}
              <span className="mx-2 text-gold-600">·</span> In-House Engraving{" "}
              <span className="mx-2 text-gold-600">·</span> Nationwide Delivery
            </motion.p>

            <motion.div
              className="mt-8 flex flex-wrap items-center gap-5"
              {...heroEnter(0.28)}
            >
              <Link to="/shop" className={`${btnPrimary} whitespace-nowrap shrink-0`}>
                Explore collection <ArrowRight size={16} />
              </Link>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b border-gold-500/60 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-navy-900 transition-colors hover:border-forest-700 hover:text-forest-700 ${focusRing}`}
                >
                  Commission a piece <ArrowUpRight size={14} />
                </a>
              ) : (
                <Link
                  to="/contact"
                  className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b border-gold-500/60 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-navy-900 transition-colors hover:border-forest-700 hover:text-forest-700 ${focusRing}`}
                >
                  Contact the atelier <ArrowRight size={14} />
                </Link>
              )}
            </motion.div>
          </div>

          <motion.div
            className="relative"
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: 20 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.75, delay: 0.14, ease: EASE },
                })}
          >
            <div className="grid grid-cols-12 items-end gap-4 sm:gap-5">
              <figure className="tone-dark col-span-8 overflow-hidden rounded-sm bg-cream-300 shadow-[0_28px_60px_-34px_rgba(6,19,34,0.45)]">
                <img
                  src={studioImages.navySuitHero}
                  alt="Tailored double-breasted navy suit crafted by Stylish Steps Collection"
                  loading="eager"
                  className="aspect-[4/5] w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              </figure>

              <div className="col-span-4 flex flex-col gap-4">
                <figure className="tone-dark overflow-hidden rounded-sm bg-cream-300 shadow-[0_20px_44px_-28px_rgba(6,19,34,0.4)]">
                  <img
                    src={studioImages.tailoredDressBlazer}
                    alt="Tailored ivory dress blazer silhouette"
                    loading="eager"
                    className="aspect-[3/4] w-full object-cover object-top transition-transform duration-700 ease-out hover:scale-[1.04]"
                  />
                </figure>
                <div className="border-t border-navy-900/15 pt-3">
                  <p className="text-xs font-semibold tabular-nums uppercase tracking-[0.16em] text-gold-700">
                    01 / House Edit
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-navy-900/72">
                    Cut, pressed, and personalised under one roof in Accra.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Atelier Pillars Strip */}
      <section className={`border-y border-navy-900/10 bg-cream-50/75 py-10 sm:py-12 ${layoutX}`}>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-navy-900/10">
          {ATELIER_PILLARS.map((pillar, index) => (
            <Reveal
              key={pillar.num}
              delay={index * 0.06}
              y={16}
              className={index === 0 ? "lg:pr-8" : index === 3 ? "lg:pl-8" : "lg:px-8"}
            >
              <span className="block text-xs font-semibold tabular-nums uppercase tracking-[0.18em] text-gold-700">
                {pillar.num}
              </span>
              <h2 className="mt-2 font-serif text-lg font-bold tracking-[-0.02em] text-navy-900">
                {pillar.title}
              </h2>
              <p className="mt-1.5 text-sm leading-[1.7] text-navy-900/75">
                {pillar.detail}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. Interactive Craft Showcase */}
      <section className={`tone-dark relative overflow-hidden bg-linear-to-br from-navy-950 via-navy-900 to-forest-900 py-16 text-cream-100 sm:py-20 lg:py-24 ${layoutX}`}>
        <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-gold-500/12 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-forest-600/20 blur-3xl" />

        <div className="relative">
          <Reveal className="flex flex-col gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className={`${eyebrow} text-gold-300`}>
                <span className={eyebrowLine} />
                THE CUSTOMIZE ATELIER
              </span>
              <h2 className="mt-4 max-w-[660px] font-serif text-[clamp(2.2rem,4.4vw,3.4rem)] font-bold leading-[1.08] tracking-[-0.035em] text-cream-50 [text-wrap:balance]">
                Four disciplines, finished with{" "}
                <em className="bg-linear-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text font-serif font-bold italic text-transparent">
                  your signature.
                </em>
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Atelier craft disciplines"
              className="flex flex-wrap gap-2"
            >
              {CRAFT_DISCIPLINES.map((craft) => {
                const isActive = craft.id === activeCraft.id;
                return (
                  <button
                    key={craft.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCraftId(craft.id)}
                    className={`relative cursor-pointer rounded-sm border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] whitespace-nowrap transition-colors ${focusRing} ${
                      isActive
                        ? "border-gold-400/60 text-navy-950"
                        : "border-white/15 bg-white/[0.04] text-cream-100/80 hover:border-gold-400/35 hover:text-cream-50"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="about-craft-tab-bg"
                        transition={{ duration: 0.3, ease: EASE }}
                        className="absolute inset-0 rounded-sm bg-linear-to-r from-gold-400 to-gold-300"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      <span className="tabular-nums opacity-75">{craft.num}</span>
                      <span>{craft.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCraft.id}
              role="tabpanel"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: EASE }}
              className="mt-10 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14"
            >
              <div>
                <p className="text-xs font-semibold tabular-nums uppercase tracking-[0.18em] text-gold-300">
                  Discipline {activeCraft.num} · {activeCraft.label}
                </p>
                <h3 className="mt-3 font-serif text-[clamp(1.65rem,3vw,2.35rem)] font-bold leading-[1.15] tracking-[-0.025em] text-cream-50 [text-wrap:balance]">
                  {activeCraft.title}
                </h3>
                <p className="mt-4 max-w-[490px] text-[15px] leading-[1.82] text-cream-200/82">
                  {activeCraft.summary}
                </p>

                <dl className="mt-8 divide-y divide-white/12 border-y border-white/12">
                  {activeCraft.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
                        {spec.label}
                      </dt>
                      <dd className="text-sm text-cream-100/88 sm:text-right">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <Link
                    to="/shop"
                    className={`${btnGold} whitespace-nowrap shrink-0`}
                  >
                    Shop {activeCraft.label.split("&")[0].trim()} <ArrowRight size={15} />
                  </Link>
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b border-gold-300/45 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-cream-100 transition-colors hover:border-gold-300 hover:text-gold-300 ${focusRing}`}
                    >
                      Request custom finish <ArrowUpRight size={14} />
                    </a>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-12 items-end gap-4">
                <figure className="col-span-7 overflow-hidden rounded-sm bg-navy-900">
                  <img
                    src={activeCraft.primaryImage}
                    alt={activeCraft.primaryAlt}
                    className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                  />
                </figure>
                <figure className="col-span-5 overflow-hidden rounded-sm bg-navy-900">
                  <img
                    src={activeCraft.secondaryImage}
                    alt={activeCraft.secondaryAlt}
                    className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                  />
                </figure>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* 4. House Story & Ordering Rhythm */}
      <section className={`py-16 sm:py-20 lg:py-24 ${layoutX}`}>
        <div className="grid gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <Reveal>
            <span className={eyebrow}>
              <span className={eyebrowLine} />
              OUR STORY
            </span>
            <h2 className={`${sectionTitle} [text-wrap:balance]`}>
              Started in Accra,{" "}
              <em className={accentText}>built to keep.</em>
            </h2>
            <p className="mt-6 max-w-[520px] text-[15.5px] leading-[1.85] text-navy-900/80">
              Stylish Steps Collection began with one conviction: the things you
              step out in — and the gifts you hand someone important — should never
              feel anonymous. We pair ready-to-wear tailoring and polished everyday
              accessories with studio-grade customisation.
            </p>
            <p className="mt-4 max-w-[520px] text-[15.5px] leading-[1.85] text-navy-900/78">
              Every piece passes through our hands before dispatch, from inspecting
              the stitch on a lapel to embossing a briefcase or engraving a clasp.
              When your exact idea isn’t on the shelf, we source and finish it to
              your brief.
            </p>

            <div className="mt-9 grid grid-cols-2 gap-4">
              <figure className="tone-dark overflow-hidden rounded-sm bg-cream-300">
                <img
                  src={studioImages.brogueShoes}
                  alt="Classic polished leather brogues"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                />
              </figure>
              <figure className="tone-dark overflow-hidden rounded-sm bg-cream-300">
                <img
                  src={studioImages.engravedJewelry}
                  alt="Hand-engraved pendant and bracelet keepsakes"
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.04]"
                />
              </figure>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col justify-between rounded-sm border border-navy-900/12 bg-cream-50/75 p-6 sm:p-9 lg:p-10">
            <div>
              <span className={eyebrow}>ORDERING WITH US</span>
              <h3 className="mt-3 font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-bold leading-[1.14] tracking-[-0.03em] text-navy-900">
                Effortless from brief to doorstep.
              </h3>
              <p className="mt-3 text-sm leading-[1.75] text-navy-900/72">
                Whether you order directly online or message our team with custom
                notes, the path is transparent at every step.
              </p>

              <ol className="mt-8 divide-y divide-navy-900/10 border-t border-navy-900/10">
                {orderSteps.map((step) => (
                  <li key={step.num} className="grid grid-cols-[auto_1fr] gap-5 py-6">
                    <span className="pt-0.5 font-serif text-lg font-bold tabular-nums text-gold-700">
                      {step.num}
                    </span>
                    <div>
                      <h4 className="font-serif text-lg font-bold tracking-[-0.015em] text-navy-900">
                        {step.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-[1.75] text-navy-900/75">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-navy-900/12 pt-6">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-navy-900/68">
                Cash on Delivery & Mobile Money
              </span>
              <Link
                to="/shop"
                className={`inline-flex items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.16em] text-forest-700 transition-colors hover:text-gold-700 ${focusRing}`}
              >
                Browse ready pieces <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Direct Studio Concierge Invitation (Full Width) */}
      <section className="tone-dark relative w-full overflow-hidden bg-linear-to-br from-navy-950 via-navy-900 to-forest-900 px-5 py-16 text-center text-cream-100 sm:px-[4%] sm:py-20 lg:px-[5.4%] lg:py-24">
        <div className="pointer-events-none absolute left-1/2 top-0 h-72 w-[34rem] -translate-x-1/2 rounded-full bg-gold-500/15 blur-3xl" />

        <Reveal className="relative mx-auto max-w-[960px]">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
            READY WHEN YOU ARE
          </span>
          <h2 className="mx-auto mt-4 max-w-[660px] font-serif text-[clamp(2.3rem,4.8vw,3.8rem)] font-bold leading-[1.08] tracking-[-0.04em] text-cream-50 [text-wrap:balance]">
            Tell us what{" "}
            <em className="bg-linear-to-r from-gold-300 via-gold-400 to-gold-500 bg-clip-text font-serif font-bold italic text-transparent">
              you have in mind.
            </em>
          </h2>
          <p className="mx-auto mt-5 max-w-[480px] text-[15px] leading-[1.8] text-cream-200/80">
            One message is all it takes. We’ll help with sizing, materials,
            personalisation and delivery.
          </p>

          <div className="mx-auto mt-9 grid max-w-[820px] gap-3.5 sm:grid-cols-3">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
                className={`group flex flex-col items-center justify-center gap-2 rounded-sm border border-white/12 bg-white/[0.04] px-5 py-6 transition-colors hover:border-gold-400/50 hover:bg-white/[0.08] ${focusRing}`}
              >
                <MessageCircle size={18} className="text-gold-300" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cream-200/75">
                  WhatsApp
                </span>
                <span className="text-sm font-medium text-cream-50">
                  {phoneDisplay || "Message us"}
                </span>
              </a>
            )}
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer noopener"
                className={`group flex flex-col items-center justify-center gap-2 rounded-sm border border-white/12 bg-white/[0.04] px-5 py-6 transition-colors hover:border-gold-400/50 hover:bg-white/[0.08] ${focusRing}`}
              >
                <Instagram size={18} className="text-gold-300" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cream-200/75">
                  Instagram
                </span>
                <span className="text-sm font-medium text-cream-50">
                  {instagramHandle ?? "Follow us"}
                </span>
              </a>
            )}
            {settings.tiktok_url && (
              <a
                href={settings.tiktok_url}
                target="_blank"
                rel="noreferrer noopener"
                className={`group flex flex-col items-center justify-center gap-2 rounded-sm border border-white/12 bg-white/[0.04] px-5 py-6 transition-colors hover:border-gold-400/50 hover:bg-white/[0.08] ${focusRing}`}
              >
                <Music2 size={18} className="text-gold-300" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cream-200/75">
                  TikTok
                </span>
                <span className="text-sm font-medium text-cream-50">
                  {tiktokHandle ?? "Watch our clips"}
                </span>
              </a>
            )}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-6">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer noopener"
                className={`${btnGold} whitespace-nowrap shrink-0`}
              >
                <Phone size={15} /> Chat on WhatsApp
              </a>
            )}
            <Link
              to="/shop"
              className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b border-cream-100/35 pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-cream-100 transition-colors hover:border-gold-300 hover:text-gold-300 ${focusRing}`}
            >
              Shop the collection{" "}
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
