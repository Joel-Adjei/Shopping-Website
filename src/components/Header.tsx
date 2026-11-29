import { CircleUserRound, Menu, Moon, Search, ShoppingBag, Sun, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { selectCartCount, useCartStore } from "../stores/useCartStore";
import { useAuthStore } from "../stores/useAuthStore";
import { useShopFilterStore } from "../stores/useShopFilterStore";
import { useThemeStore } from "../stores/useThemeStore";
import { useUIStore } from "../stores/useUIStore";
import { logos } from "../assets/asset";
import { focusRing, iconButton } from "../lib/ui";

const navLinks = [
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const EASE = [0.22, 0.61, 0.36, 1] as const;

export default function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const navigatingFromSearchRef = useRef(false);

  const cartCount = useCartStore(selectCartCount);
  const mobileMenu = useUIStore((state) => state.mobileMenu);
  const searchOpen = useUIStore((state) => state.searchOpen);
  const toggleMobileMenu = useUIStore((state) => state.toggleMobileMenu);
  const closeMobileMenu = useUIStore((state) => state.closeMobileMenu);
  const setSearchOpen = useUIStore((state) => state.setSearchOpen);
  const openCart = useUIStore((state) => state.openCart);
  const search = useShopFilterStore((state) => state.search);
  const setSearch = useShopFilterStore((state) => state.setSearch);
  const resetFilters = useShopFilterStore((state) => state.reset);
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const session = useAuthStore((state) => state.session);
  const isAdmin = pathname.startsWith("/admin");

  // Close the search bar and mobile drawer whenever the user navigates to a new page,
  // unless the navigation was triggered automatically by typing in the search bar.
  useEffect(() => {
    closeMobileMenu();
    if (navigatingFromSearchRef.current) {
      navigatingFromSearchRef.current = false;
      return;
    }
    setSearchOpen(false);
  }, [pathname, closeMobileMenu, setSearchOpen]);

  // Lock page scroll and allow Escape to dismiss the mobile navigation drawer.
  useEffect(() => {
    if (!mobileMenu) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenu, closeMobileMenu]);

  // Search results live on the shop page, so typing from anywhere else takes you there.
  const onSearch = (value: string) => {
    if (pathname !== "/shop") {
      navigatingFromSearchRef.current = true;
      resetFilters();
      navigate("/shop");
    }
    setSearch(value);
  };

  return (
    <>
      <motion.header
        className="sticky top-0 z-30 grid h-[72px] grid-cols-[36px_1fr_auto] items-center gap-2 border-b border-navy-900/10 bg-cream-100/85 px-4 backdrop-blur-xl sm:h-[78px] sm:px-[4%] md:grid-cols-[1fr_auto_1fr] md:gap-6 lg:h-[86px] lg:px-[5.4%]"
        initial={reduceMotion ? false : { opacity: 0, y: -18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
      >
        <button
          type="button"
          className={`${iconButton} md:hidden`}
          aria-label="Open menu"
          aria-expanded={mobileMenu}
          onClick={() => {
            if (!mobileMenu && searchOpen) setSearchOpen(false);
            toggleMobileMenu();
          }}
        >
          {mobileMenu ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link
          to="/"
          onClick={() => setSearchOpen(false)}
          className="group flex w-max items-center gap-2 justify-self-center md:col-start-1 md:justify-self-start md:gap-3"
          aria-label="Stylish Steps Collection home"
        >
          <img
            src={logos.SSC_logo}
            alt=""
            className="h-9 w-[26px] shrink-0 object-contain transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 sm:h-[41px] sm:w-[30px] lg:h-[46px] lg:w-[34px]"
            aria-hidden="true"
          />
          <span className="flex flex-col gap-1 leading-none">
            <span className="font-serif text-[16px] font-semibold tracking-[0.01em] text-navy-900 transition-colors group-hover:text-forest-700 sm:text-[18px] lg:text-[20px]">
              Stylish Steps
            </span>
            <span className="bg-linear-to-r from-gold-600 via-gold-500 to-forest-600 bg-clip-text text-[9px] font-semibold uppercase tracking-[0.24em] text-transparent sm:text-[10px] lg:text-[11px] lg:tracking-[0.28em]">
              Collection
            </span>
          </span>
        </Link>

        <nav
          className="hidden justify-center gap-5 md:col-start-2 md:flex lg:gap-8"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setSearchOpen(false)}
              className={({ isActive }) =>
                `group relative py-1.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors lg:tracking-[0.16em] ${
                  isActive ? "text-navy-900" : "text-navy-800/75 hover:text-forest-700"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}
                  <span
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-linear-to-r from-gold-500 via-gold-400 to-forest-600 transition-transform duration-300 ${
                      isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-self-end gap-0.5 md:col-start-3 md:gap-2.5">
          <motion.button
            type="button"
            className={iconButton}
            aria-label="Search products"
            aria-expanded={searchOpen}
            onClick={() => {
              closeMobileMenu();
              setSearchOpen(!searchOpen);
            }}
            whileTap={{ scale: 0.9 }}
          >
            <Search size={19} />
          </motion.button>
          {!isAdmin && (
            <motion.button
              type="button"
              className={iconButton}
              aria-label={theme === "noir" ? "Switch to light mode" : "Switch to premium night mode"}
              aria-pressed={theme === "noir"}
              title={theme === "noir" ? "Light mode" : "Premium night mode"}
              onClick={toggleTheme}
              whileTap={{ scale: 0.9 }}
            >
              {theme === "noir" ? <Sun size={19} /> : <Moon size={19} />}
            </motion.button>
          )}
          {session && (
            <motion.button
              type="button"
              className={`${iconButton} hidden sm:grid`}
              aria-label="Admin dashboard"
              onClick={() => {
                setSearchOpen(false);
                navigate("/admin");
              }}
              whileTap={{ scale: 0.9 }}
            >
              <CircleUserRound size={19} />
            </motion.button>
          )}
          <motion.button
            type="button"
            className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-navy-900 transition-colors hover:bg-cream-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500 sm:gap-2 sm:px-2.5"
            onClick={openCart}
            aria-label={`Open shopping bag, ${cartCount} items`}
            whileTap={{ scale: 0.96 }}
          >
            <ShoppingBag size={19} />
            <span className="hidden text-xs font-medium uppercase tracking-[0.14em] sm:inline">Bag</span>
            <motion.span
              key={cartCount}
              className="grid h-[20px] min-w-[20px] place-items-center rounded-full bg-linear-to-br from-forest-700 to-navy-900 px-1 text-[11px] font-semibold text-cream-50 sm:h-[22px] sm:min-w-[22px]"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
            >
              {cartCount}
            </motion.span>
          </motion.button>
        </div>
      </motion.header>

      <AnimatePresence>
        {mobileMenu && (
          <>
            <motion.div
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-navy-950/45 backdrop-blur-[2px] md:hidden"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: EASE }}
              onClick={closeMobileMenu}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              className="fixed inset-y-0 left-0 z-50 flex h-dvh w-[70%] flex-col justify-between border-r border-navy-900/12 bg-cream-100 px-5 pb-6 pt-5 shadow-[24px_0_60px_-20px_rgba(6,19,34,0.45)] md:hidden"
              initial={reduceMotion ? false : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: EASE }}
            >
              <div>
                <div className="flex items-center justify-between border-b border-navy-900/10 pb-4">
                  <Link
                    to="/"
                    onClick={() => {
                      setSearchOpen(false);
                      closeMobileMenu();
                    }}
                    className={`flex items-center gap-2.5 ${focusRing}`}
                  >
                    <img
                      src={logos.SSC_logo}
                      alt=""
                      aria-hidden="true"
                      className="h-9 w-[26px] shrink-0 object-contain"
                    />
                    <span className="flex flex-col leading-none">
                      <span className="font-serif text-[16px] font-semibold text-navy-900">
                        Stylish Steps
                      </span>
                      <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-600">
                        Collection
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={closeMobileMenu}
                    aria-label="Close menu"
                    className={`${iconButton} h-9 w-9`}
                  >
                    <X size={20} />
                  </button>
                </div>

                <nav className="mt-4 flex flex-col divide-y divide-navy-900/8" aria-label="Mobile navigation links">
                  {navLinks.map((link, index) => (
                    <motion.div
                      key={link.to}
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + index * 0.05, duration: 0.28, ease: EASE }}
                    >
                      <NavLink
                        to={link.to}
                        onClick={() => {
                          setSearchOpen(false);
                          closeMobileMenu();
                        }}
                        className={({ isActive }) =>
                          `flex items-center justify-between py-4 text-sm font-semibold uppercase tracking-[0.16em] transition-colors ${focusRing} ${
                            isActive
                              ? "text-forest-700"
                              : "text-navy-900/80 hover:text-forest-700"
                          }`
                        }
                      >
                        <span>{link.label}</span>
                      </NavLink>
                    </motion.div>
                  ))}

                  {session && (
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.24, duration: 0.28, ease: EASE }}
                    >
                      <NavLink
                        to="/admin"
                        onClick={() => {
                          setSearchOpen(false);
                          closeMobileMenu();
                        }}
                        className={({ isActive }) =>
                          `flex items-center justify-between py-4 text-sm font-semibold uppercase tracking-[0.16em] transition-colors ${focusRing} ${
                            isActive
                              ? "text-forest-700"
                              : "text-navy-900/80 hover:text-forest-700"
                          }`
                        }
                      >
                        <span>Admin</span>
                        <CircleUserRound size={16} className="text-gold-600" />
                      </NavLink>
                    </motion.div>
                  )}
                </nav>
              </div>

              <div className="flex flex-col gap-3 border-t border-navy-900/10 pt-4">
                {!isAdmin && (
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className={`flex items-center justify-between rounded-sm border border-navy-900/12 bg-cream-50/70 px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-navy-900 transition-colors hover:border-gold-500/50 ${focusRing}`}
                  >
                    <span>{theme === "noir" ? "Light mode" : "Night mode"}</span>
                    {theme === "noir" ? <Sun size={16} className="text-gold-600" /> : <Moon size={16} className="text-gold-600" />}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    closeMobileMenu();
                    openCart();
                  }}
                  className={`ssc-primary flex items-center justify-between rounded-sm bg-linear-to-r from-forest-800 via-forest-700 to-navy-900 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-cream-50 ${focusRing}`}
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingBag size={15} /> Shopping Bag
                  </span>
                  <span className="tabular-nums">{cartCount}</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="sticky top-[72px] z-20 flex items-center gap-3 overflow-hidden border-b border-navy-900/10 bg-cream-200/95 px-5 text-navy-900 backdrop-blur-xl sm:top-[78px] lg:top-[86px] lg:px-[5.4%]"
            initial={reduceMotion ? false : { opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
            animate={{ opacity: 1, height: "auto", paddingTop: 14, paddingBottom: 14 }}
            exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <Search size={18} className="shrink-0 text-gold-600" />
            <input
              autoFocus
              placeholder="Search the collection…"
              className="min-w-0 flex-1 bg-transparent text-[15px] text-navy-900 outline-none placeholder:text-navy-900/50"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
            />
            <button
              type="button"
              className={`${iconButton} h-8 w-8`}
              onClick={() => {
                setSearch("");
                setSearchOpen(false);
              }}
              aria-label="Close search"
            >
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
