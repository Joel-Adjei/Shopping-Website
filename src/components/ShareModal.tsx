import { Check, Copy, Mail, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { focusRing } from "../lib/ui";
import { useThemeStore } from "../stores/useThemeStore";
import { useUIStore } from "../stores/useUIStore";

type ShareModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  shareText: string;
  url: string;
};

const EASE = [0.22, 0.61, 0.36, 1] as const;

async function writeClipboard(text: string) {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "absolute";
  helper.style.left = "-9999px";
  document.body.appendChild(helper);
  helper.select();
  document.execCommand("copy");
  document.body.removeChild(helper);
}

export default function ShareModal({ open, onClose, title, shareText, url }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const showToast = useUIStore((state) => state.showToast);
  const theme = useThemeStore((state) => state.theme);
  const isNoir = theme === "noir";
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  async function handleCopy(customTitle = "Link copied", customMsg = "Product link copied to your clipboard.") {
    try {
      await writeClipboard(url);
      setCopied(true);
      showToast(customTitle, customMsg);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast("Could not copy link", "Select and copy the URL from the box below.");
    }
  }

  const platforms = [
    {
      name: "Twitter",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`,
      bg: isNoir ? "border border-[#1DA1F2]/25 bg-[#1DA1F2]/15 text-[#38bdf8]" : "bg-sky-50 text-[#1DA1F2]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M22.46 6c-.77.35-1.6.58-2.46.69.88-.53 1.56-1.37 1.88-2.38-.83.5-1.75.85-2.72 1.05C18.37 4.5 17.26 4 16 4c-2.35 0-4.27 1.92-4.27 4.29 0 .34.04.67.11.98C8.28 9.09 5.11 7.38 3 4.79c-.37.63-.58 1.37-.58 2.15 0 1.49.75 2.81 1.91 3.56-.71 0-1.37-.2-1.95-.5v.03c0 2.08 1.48 3.82 3.44 4.21a4.22 4.22 0 0 1-1.93.07 4.28 4.28 0 0 0 4 2.98 8.521 8.521 0 0 1-5.33 1.84c-.34 0-.68-.02-1.02-.06C3.44 20.29 5.7 21 8.12 21 16 21 20.33 14.46 20.33 8.79c0-.19 0-.37-.01-.56.84-.6 1.56-1.36 2.14-2.23Z" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      bg: isNoir ? "border border-[#1877F2]/25 bg-[#1877F2]/15 text-[#60a5fa]" : "bg-blue-50 text-[#1877F2]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z" />
        </svg>
      ),
    },
    {
      name: "Reddit",
      href: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      bg: isNoir ? "border border-[#FF4500]/25 bg-[#FF4500]/15 text-[#fb7141]" : "bg-orange-50 text-[#FF4500]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.71 11.41a1.75 1.75 0 0 1-.57 1.3c0 .06.01.13.01.2 0 2.59-2.3 4.69-5.15 4.69s-5.15-2.1-5.15-4.69c0-.07.01-.14.01-.2a1.77 1.77 0 0 1-.57-1.3 1.79 1.79 0 0 1 2.97-1.35 7.45 7.45 0 0 1 2.4-.52l.5-2.36a.38.38 0 0 1 .45-.29l1.64.35a1.26 1.26 0 1 1-.16.74l-1.3-.27-.41 1.94a7.45 7.45 0 0 1 2.38.52 1.79 1.79 0 0 1 2.96 1.34ZM9.75 13.5a1 1 0 1 0 1 1 1 1 0 0 0-1-1Zm4.5 0a1 1 0 1 0 1 1 1 1 0 0 0-1-1Zm-4.02 3.24a.37.37 0 0 0 .52 0 3.22 3.22 0 0 0 2.5 0 .37.37 0 1 0-.47-.57 2.48 2.48 0 0 1-1.56 0 .37.37 0 0 0-.52.05.37.37 0 0 0 .53.52Z" />
        </svg>
      ),
    },
    {
      name: "Discord",
      href: "https://discord.com/app",
      copyFirst: true,
      bg: isNoir ? "border border-[#5865F2]/25 bg-[#5865F2]/15 text-[#818cf8]" : "bg-indigo-50 text-[#5865F2]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.01.06.02.09.01 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z" />
        </svg>
      ),
    },
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${url}`)}`,
      bg: isNoir ? "border border-[#25D366]/25 bg-[#25D366]/15 text-[#4ade80]" : "bg-emerald-50 text-[#25D366]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12.04 2a9.9 9.9 0 0 0-8.45 15.08L2 22l5.08-1.56A9.93 9.93 0 1 0 12.04 2Zm0 18.08a8.18 8.18 0 0 1-4.17-1.14l-.3-.18-3.01.92.94-2.94-.2-.31a8.2 8.2 0 1 1 6.74 3.65Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.22-.08-.39-.12-.55.12s-.64.8-.78.97c-.14.16-.29.18-.53.06a6.72 6.72 0 0 1-3.32-2.9c-.25-.43.25-.4.71-1.33.08-.17.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.91.91 0 0 0-.66.31 2.77 2.77 0 0 0-.86 2.06c0 1.22.89 2.4 1.01 2.56.12.17 1.74 2.66 4.22 3.73 1.56.67 2.17.73 2.95.61.48-.07 1.46-.6 1.67-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.29Z" />
        </svg>
      ),
    },
    {
      name: "Messenger",
      href: `https://www.messenger.com/`,
      copyFirst: true,
      bg: isNoir ? "border border-[#0084FF]/25 bg-[#0084FF]/15 text-[#60a5fa]" : "bg-sky-50 text-[#0084FF]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M12 2C6.36 2 2 6.13 2 11.7c0 2.91 1.19 5.44 3.14 7.17.16.14.26.35.27.57l.05 1.78a.8.8 0 0 0 1.12.71l1.98-.88c.17-.08.36-.09.54-.04.9.25 1.87.38 2.9.38 5.64 0 10-4.13 10-9.7C22 6.13 17.64 2 12 2Zm5.98 7.45-2.93 4.65a1.5 1.5 0 0 1-2.17.4l-2.33-1.75a.6.6 0 0 0-.72 0l-3.15 2.39c-.42.32-.97-.19-.69-.64l2.93-4.65a1.5 1.5 0 0 1 2.17-.4l2.33 1.75a.6.6 0 0 0 .72 0l3.15-2.39c.42-.32.97.19.69.64Z" />
        </svg>
      ),
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(shareText)}`,
      bg: isNoir ? "border border-[#229ED9]/25 bg-[#229ED9]/15 text-[#38bdf8]" : "bg-cyan-50 text-[#229ED9]",
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
          <path d="M21.94 4.67a1.25 1.25 0 0 0-1.32-.22L2.88 11.42a1.15 1.15 0 0 0 .08 2.16l4.47 1.44 1.72 5.4a1.1 1.1 0 0 0 1.85.44l2.58-2.61 4.86 3.57a1.25 1.25 0 0 0 1.96-.76l2.63-15.1a1.25 1.25 0 0 0-1.09-1.29Zm-5.18 3.74-7.18 6.46a.5.5 0 0 0-.15.27l-.34 2.37-.9-2.85 8.33-6.51c.24-.19.51.07.24.26Z" />
        </svg>
      ),
    },
    {
      name: "Mail",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${shareText}\n\n${url}`)}`,
      bg: isNoir ? "border border-[#EA4335]/25 bg-[#EA4335]/15 text-[#f87171]" : "bg-rose-50 text-[#EA4335]",
      icon: <Mail size={20} strokeWidth={1.9} aria-hidden="true" />,
    },
  ];

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Share ${title}`}
          data-theme={theme}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: EASE }}
          onClick={onClose}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-[2px] ${
            isNoir ? "bg-[#030c17]/75" : "bg-navy-950/45"
          }`}
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[420px] rounded-2xl border p-6 ${
              isNoir
                ? "border-[#c8a25a]/25 bg-[#0d2038] text-[#f3ecdf] shadow-[0_32px_70px_-18px_rgba(2,7,15,0.8)]"
                : "border-navy-900/10 bg-white text-navy-900 shadow-[0_32px_70px_-18px_rgba(6,19,34,0.38)]"
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <h2 className={`font-serif text-xl font-bold ${isNoir ? "text-[#faf6ee]" : "text-navy-900"}`}>
                Share
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share dialog"
                className={`grid h-9 w-9 place-items-center rounded-full transition-colors ${focusRing} ${
                  isNoir
                    ? "bg-[#163254] text-[#cfbea3] hover:bg-[#1d3e6e] hover:text-[#faf6ee]"
                    : "bg-slate-100 text-navy-900/70 hover:bg-slate-200 hover:text-navy-900"
                }`}
              >
                <X size={17} />
              </button>
            </div>

            {/* 4 x 2 Social Media Handles Grid */}
            <div className="mt-6 grid grid-cols-4 gap-x-2 gap-y-5">
              {platforms.map((platform) => {
                const isExternalHttp = platform.href.startsWith("http");
                return (
                  <a
                    key={platform.name}
                    href={platform.href}
                    target={isExternalHttp ? "_blank" : undefined}
                    rel={isExternalHttp ? "noopener noreferrer" : undefined}
                    onClick={() => {
                      if (platform.copyFirst) {
                        void handleCopy(
                          "Link copied",
                          `Product link copied — paste it in ${platform.name}.`,
                        );
                      }
                    }}
                    className={`group flex flex-col items-center gap-2 rounded-lg py-1 text-center ${focusRing}`}
                  >
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-full transition-transform duration-200 group-hover:scale-105 ${platform.bg}`}
                    >
                      {platform.icon}
                    </span>
                    <span
                      className={`text-xs font-medium transition-colors ${
                        isNoir ? "text-[#cfbea3] group-hover:text-[#faf6ee]" : "text-navy-900/75"
                      }`}
                    >
                      {platform.name}
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Page Link Box */}
            <div className="mt-6">
              <span
                className={`mb-2 block text-xs font-semibold ${
                  isNoir ? "text-[#e5dac6]" : "text-navy-900/80"
                }`}
              >
                Page Link
              </span>
              <div
                className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 ${
                  isNoir ? "border-[#29518a]/50 bg-[#061322]" : "border-slate-200/80 bg-slate-100/90"
                }`}
              >
                <span
                  className={`min-w-0 flex-1 select-all truncate text-xs sm:text-[13px] ${
                    isNoir ? "text-[#cfbea3]" : "text-navy-900/70"
                  }`}
                >
                  {url}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  aria-label="Copy page link"
                  title="Copy link"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors ${focusRing} ${
                    isNoir ? "hover:bg-[#163254]" : "hover:bg-white"
                  } ${
                    copied
                      ? isNoir
                        ? "text-[#4ba976]"
                        : "text-emerald-600"
                      : isNoir
                        ? "text-[#cfbea3] hover:text-[#dec088]"
                        : "text-navy-900/75 hover:text-navy-900"
                  }`}
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
