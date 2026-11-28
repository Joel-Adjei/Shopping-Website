import { motion, useReducedMotion } from "framer-motion";
import { useId } from "react";
import { logos } from "../assets/asset";

type BrandLoaderVariant = "fullscreen" | "section" | "inline";

type BrandLoaderProps = {
  variant?: BrandLoaderVariant;
  label?: string;
  subtitle?: string;
};

const EASE = [0.22, 0.61, 0.36, 1] as const;

export default function BrandLoader({
  variant = "section",
  label = "",
  subtitle = "STYLISH STEPS COLLECTION",
}: BrandLoaderProps) {
  const reduceMotion = useReducedMotion();
  const gradientId = useId();

  const isInline = variant === "inline";
  const ringSize = isInline ? 68 : variant === "fullscreen" ? 120 : 96;
  const medallionInset = isInline ? "inset-2.5" : variant === "fullscreen" ? "inset-4" : "inset-3.5";

  const content = (
    <div
      className={`flex flex-col items-center justify-center text-center ${
        isInline ? "gap-3 py-6" : "gap-5 px-6 py-10"
      }`}
      role="status"
      aria-live="polite"
      aria-label={label || "Loading"}
    >
      {/* Orbital Crest Medallion */}
      <div
        className="relative grid place-items-center"
        style={{ width: ringSize, height: ringSize }}
      >
        {/* Soft pulsing gold-forest ambient glow */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(200,162,90,0.28)_0%,rgba(17,83,49,0.10)_52%,transparent_75%)] blur-md"
          animate={
            reduceMotion
              ? undefined
              : { scale: [0.94, 1.08, 0.94], opacity: [0.65, 1, 0.65] }
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Primary rotating gradient SVG ring */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="absolute inset-0 h-full w-full"
          animate={reduceMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8b5a2b" />
              <stop offset="48%" stopColor="#dec088" />
              <stop offset="100%" stopColor="#115331" />
            </linearGradient>
          </defs>
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke="rgba(182, 137, 74, 0.18)"
            strokeWidth="1.5"
          />
          <circle
            cx="60"
            cy="60"
            r="56"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="110 242"
          />
        </motion.svg>

        {/* Counter-rotating hairline ring with twin diamond stars matching the SSC crest */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="absolute inset-0 h-full w-full"
          animate={reduceMotion ? undefined : { rotate: -360 }}
          transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
        >
          <circle
            cx="60"
            cy="60"
            r="49"
            fill="none"
            stroke="rgba(182, 137, 74, 0.3)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          {/* Left & Right 4-point crest stars */}
          <path d="M11 56 L12.6 59 L15.6 60 L12.6 61 L11 64 L9.4 61 L6.4 60 L9.4 59 Z" fill="#b6894a" />
          <path d="M109 56 L110.6 59 L113.6 60 L110.6 61 L109 64 L107.4 61 L104.4 60 L107.4 59 Z" fill="#115331" />
        </motion.svg>

        {/* Inner ivory medallion holding the shop logo crisp in both light & noir modes */}
        <motion.div
          className={`absolute ${medallionInset} flex items-center justify-center overflow-hidden rounded-full border border-gold-500/35 bg-[#faf7f2] shadow-[0_14px_34px_-16px_rgba(11,31,58,0.45)]`}
          animate={
            reduceMotion
              ? undefined
              : { scale: [1, 1.03, 1] }
          }
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src={logos.SSC_logo}
            alt="Stylish Steps Collection logo"
            className="block h-[78%] w-[78%] object-contain"
          />
          {!reduceMotion && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-full w-2/3 -skew-x-12 bg-linear-to-r from-transparent via-white/55 to-transparent"
              animate={{ left: ["-100%", "160%"] }}
              transition={{ duration: 2.1, repeat: Infinity, repeatDelay: 0.7, ease: EASE }}
            />
          )}
        </motion.div>
      </div>

      {/* Editorial caption */}
      <div className="flex flex-col items-center gap-1.5">
        {!isInline && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600">
            {subtitle}
          </span>
        )}
        {label && (
          <p
            className={
              variant === "fullscreen"
                ? "font-serif text-lg font-medium tracking-[-0.01em] text-navy-900 sm:text-xl"
                : "text-sm font-medium text-navy-900/75"
            }
          >
            {label}
          </p>
        )}

        {/* Gold-to-forest gliding progress hairline */}
        {!isInline && (
          <div className="mt-1 h-[2px] w-32 overflow-hidden rounded-full bg-navy-900/10">
            <motion.div
              className="h-full w-1/2 rounded-full bg-linear-to-r from-gold-600 via-gold-400 to-forest-600"
              animate={
                reduceMotion
                  ? { x: "50%" }
                  : { x: ["-100%", "200%"] }
              }
              transition={{ duration: 1.45, repeat: Infinity, ease: EASE }}
            />
          </div>
        )}
      </div>
    </div>
  );

  if (variant === "fullscreen") {
    return (
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-cream-100 text-navy-900"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE } }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(182,137,74,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(17,83,49,0.10),transparent_55%)]"
        />
        <div className="relative">{content}</div>
      </motion.div>
    );
  }

  if (variant === "section") {
    return (
      <div className="flex min-h-[55vh] w-full items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
}
