import {
  CircleUserRound,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Suspense, useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logos } from "../assets/asset";
import { focusRing } from "../lib/ui";
import { useAdminOrdersStore } from "../stores/useAdminOrdersStore";
import { useAuthStore } from "../stores/useAuthStore";
import BrandLoader from "./BrandLoader";

const navBase =
  "flex w-full items-center gap-3 rounded-full px-3 py-2.5 text-left text-sm whitespace-nowrap text-cream-200/80 transition-colors hover:bg-white/10 hover:text-cream-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400";

const navActive = "bg-white/10 font-semibold text-cream-50";

const EASE = [0.22, 0.61, 0.36, 1] as const;

function resolveAdminSection(pathname: string) {
  if (pathname === "/admin/products/new") return "New product";
  if (pathname.endsWith("/edit")) return "Edit product";
  if (pathname.startsWith("/admin/products/")) return "Product details";
  if (pathname.startsWith("/admin/products")) return "Products";
  if (pathname.startsWith("/admin/settings")) return "Settings";
  return "Dashboard";
}

// Shell for every /admin page: dedicated admin top navbar, sidebar on desktop, notched thumb navigation on mobile.
export default function AdminLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const email = useAuthStore((state) => state.session?.user.email);
  const signOut = useAuthStore((state) => state.signOut);
  const clearOrders = useAdminOrdersStore((state) => state.clear);

  const [accountOpen, setAccountOpen] = useState(false);

  // "Products" covers the list and the edit page, but not "Add product", which has its own link.
  const productsActive = pathname.startsWith("/admin/products") && pathname !== "/admin/products/new";
  const dashboardActive = pathname === "/admin" || pathname === "/admin/";
  const addProductActive = pathname === "/admin/products/new";
  const settingsActive = pathname.startsWith("/admin/settings");
  const currentSection = resolveAdminSection(pathname);

  useEffect(() => {
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!accountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAccountOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [accountOpen]);

  async function handleSignOut() {
    setAccountOpen(false);
    navigate("/", { replace: true });
    await signOut();
    clearOrders();
  }

  return (
    <>
      {/* Dedicated Admin Portal Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-navy-900/10 bg-cream-100/90 px-4 backdrop-blur-xl sm:px-[4%] lg:px-[5.4%]">
        <div className="mx-auto flex h-[66px] max-w-[1400px] items-center justify-between gap-4 sm:h-[74px]">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <Link
              to="/admin"
              className={`group flex shrink-0 items-center gap-2.5 ${focusRing}`}
              aria-label="Stylish Steps Admin Dashboard"
            >
              <img
                src={logos.SSC_logo}
                alt=""
                aria-hidden="true"
                className="h-9 w-[26px] shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-[29px]"
              />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-[16px] font-semibold tracking-[0.01em] text-navy-900 sm:text-[18px]">
                  Stylish Steps
                </span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.22em] text-gold-600 sm:text-[10px]">
                  Admin Portal
                </span>
              </span>
            </Link>

            <span aria-hidden="true" className="hidden h-6 w-px bg-navy-900/12 sm:inline-block" />

            <div className="hidden min-w-0 items-center gap-2 text-xs sm:flex">
              <span className="text-navy-900/50">Workspace</span>
              <span aria-hidden="true" className="text-navy-900/35">
                /
              </span>
              <span className="truncate font-semibold text-navy-900">{currentSection}</span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleSignOut}
              className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-navy-900/14 px-3.5 py-2 text-xs font-semibold tracking-[0.04em] text-navy-800 transition-colors hover:border-red-900/35 hover:bg-red-900/5 hover:text-red-900 ${focusRing}`}
              aria-label="Sign out"
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="min-h-[calc(100vh-74px)] px-5 pb-28 pt-5 sm:px-[4%] lg:px-[5.4%] lg:pb-20 lg:pt-7">
        <div className="mx-auto grid max-w-[1400px] items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10 lg:pt-2">
          {/* Desktop Admin Sidebar */}
          <aside className="hidden flex-col gap-6 rounded-sm bg-linear-to-b from-navy-950 via-navy-900 to-forest-900 p-[22px_18px] text-cream-100 shadow-[0_30px_60px_-45px_rgba(10,36,61,0.8)] lg:sticky lg:top-[102px] lg:flex">
            <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-cream-200/75">
              ADMIN SPACE
            </span>
            <nav className="flex flex-col gap-1" aria-label="Admin navigation">
              <NavLink
                to="/admin"
                end
                className={({ isActive }) => `${navBase} ${isActive ? navActive : ""}`}
              >
                <LayoutDashboard size={16} /> Dashboard
              </NavLink>
              {/* Orders temporarily commented out while order processing is paused
              <NavLink
                to="/admin/orders"
                end
                className={({ isActive }) => `${navBase} ${isActive ? navActive : ""}`}
              >
                <ClipboardList size={16} /> Orders
              </NavLink>
              */}
              <NavLink
                to="/admin/products"
                end
                className={({ isActive }) => `${navBase} ${isActive || productsActive ? navActive : ""}`}
              >
                <Package size={16} /> Products
              </NavLink>
              <NavLink
                to="/admin/products/new"
                className={({ isActive }) => `${navBase} ${isActive ? navActive : ""}`}
              >
                <Plus size={16} /> Add product
              </NavLink>
              <NavLink
                to="/admin/settings"
                className={({ isActive }) => `${navBase} ${isActive ? navActive : ""}`}
              >
                <Settings size={16} /> Settings
              </NavLink>
            </nav>
            <div className="flex flex-col gap-0.5 border-t border-white/10 pt-4">
              {email && (
                <small className="truncate px-3 pb-2 text-xs text-cream-200/65" title={email}>
                  {email}
                </small>
              )}
              <Link to="/" className={navBase}>
                <ExternalLink size={15} /> View storefront
              </Link>
              <button type="button" className={navBase} onClick={handleSignOut}>
                <LogOut size={15} /> Sign out
              </button>
            </div>
          </aside>

          <div className="min-w-0">
            <Suspense fallback={<BrandLoader variant="section" />}>
              <Outlet />
            </Suspense>
          </div>
        </div>

        {/* Mobile Admin Account Sheet */}
        <AnimatePresence>
          {accountOpen && (
            <>
              <motion.div
                aria-hidden="true"
                className="fixed inset-0 z-30 bg-navy-950/25 backdrop-blur-[1px] lg:hidden"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: EASE }}
                onClick={() => setAccountOpen(false)}
              />
              <motion.div
                role="dialog"
                aria-label="Admin account options"
                className="fixed bottom-[78px] right-4 z-40 w-[240px] rounded-xl border border-navy-900/12 bg-cream-100 p-2 text-navy-900 shadow-[0_24px_50px_-14px_rgba(6,19,34,0.3)] lg:hidden"
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ duration: 0.2, ease: EASE }}
              >
                {email && (
                  <div className="border-b border-navy-900/10 px-3 py-2.5">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-navy-900/50">
                      Signed in as
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-navy-900" title={email}>
                      {email}
                    </span>
                  </div>
                )}
                <div className="mt-1 flex flex-col gap-0.5">
                  <Link
                    to="/"
                    onClick={() => setAccountOpen(false)}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-navy-800 transition-colors hover:bg-cream-200/70 ${focusRing}`}
                  >
                    <ExternalLink size={16} className="text-gold-600" />
                    <span>View storefront</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm font-medium text-red-900/85 transition-colors hover:bg-red-900/8 ${focusRing}`}
                  >
                    <LogOut size={16} />
                    <span>Sign out</span>
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Mobile Notched Bottom Navigation Bar */}
        <nav
          aria-label="Mobile admin navigation"
          className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-[520px] pb-[env(safe-area-inset-bottom)] lg:hidden"
        >
          <div className="relative flex h-[60px] items-end drop-shadow-[0_-10px_24px_rgba(6,19,34,0.12)]">
            {/* Left Flank */}
            <div className="h-[60px] flex-1 rounded-tl-2xl border-t border-navy-900/8 bg-cream-100" />
            {/* Center Curved Notch */}
            <svg
              viewBox="0 0 104 60"
              fill="none"
              className="h-[60px] w-[104px] shrink-0"
              aria-hidden="true"
            >
              <path
                d="M0 0 H14 C24 0 27 8 31 18 C36 30 43 34 52 34 C61 34 68 30 73 18 C77 8 80 0 90 0 H104 V60 H0 Z"
                fill="#ffffff"
              />
              <path
                d="M0 0.5 H14 C24 0.5 27 8.5 31 18.5 C36 30.5 43 34.5 52 34.5 C61 34.5 68 30.5 73 18.5 C77 8.5 80 0.5 90 0.5 H104"
                stroke="rgba(11,31,58,0.08)"
                strokeWidth="1"
              />
            </svg>
            {/* Right Flank */}
            <div className="h-[60px] flex-1 rounded-tr-2xl border-t border-navy-900/8 bg-cream-100" />

            {/* Floating Center "+" Action Button (Add Product) */}
            <Link
              to="/admin/products/new"
              aria-label="Add product"
              title="Add product"
              className={`absolute -top-[22px] left-1/2 grid h-[52px] w-[52px] -translate-x-1/2 place-items-center rounded-full bg-navy-950 text-cream-50 shadow-[0_12px_26px_-6px_rgba(6,19,34,0.55)] transition-transform duration-200 active:scale-95 ${
                addProductActive ? "ring-2 ring-gold-400 ring-offset-2 ring-offset-cream-100" : "hover:bg-navy-900"
              } ${focusRing}`}
            >
              <Plus size={22} strokeWidth={2.25} />
            </Link>

            {/* 4 Navigation Destinations Flanking the Center Button */}
            <div className="absolute inset-0 grid grid-cols-[1fr_1fr_92px_1fr_1fr] items-center px-1">
              {/* Slot 1: Dashboard */}
              <Link
                to="/admin"
                aria-label="Dashboard"
                aria-current={dashboardActive ? "page" : undefined}
                className={`relative flex h-full min-h-[44px] min-w-[44px] flex-col items-center justify-center transition-colors ${
                  dashboardActive ? "text-gold-600" : "text-navy-700/45 hover:text-navy-900"
                } ${focusRing}`}
              >
                {dashboardActive && (
                  <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gold-500" />
                )}
                <Home size={21} strokeWidth={dashboardActive ? 2.15 : 1.75} />
                <span className="sr-only">Dashboard</span>
              </Link>

              {/* Slot 2: Products (Orders commented out for now) */}
              {/* <Link to="/admin/orders" ...>Orders</Link> */}
              <Link
                to="/admin/products"
                aria-label="Products"
                aria-current={productsActive ? "page" : undefined}
                className={`relative flex h-full min-h-[44px] min-w-[44px] flex-col items-center justify-center transition-colors ${
                  productsActive ? "text-gold-600" : "text-navy-700/45 hover:text-navy-900"
                } ${focusRing}`}
              >
                {productsActive && (
                  <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gold-500" />
                )}
                <Package size={21} strokeWidth={productsActive ? 2.15 : 1.75} />
                <span className="sr-only">Products</span>
              </Link>

              {/* Center Spacer under Floating + Button */}
              <div aria-hidden="true" />

              {/* Slot 3: Settings */}
              <Link
                to="/admin/settings"
                aria-label="Settings"
                aria-current={settingsActive ? "page" : undefined}
                className={`relative flex h-full min-h-[44px] min-w-[44px] flex-col items-center justify-center transition-colors ${
                  settingsActive ? "text-gold-600" : "text-navy-700/45 hover:text-navy-900"
                } ${focusRing}`}
              >
                {settingsActive && (
                  <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gold-500" />
                )}
                <svg
                  viewBox="0 0 24 24"
                  width={21}
                  height={21}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={settingsActive ? 2.15 : 1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M10.11 4.95 L10.30 2.35 L13.70 2.35 L13.89 4.95 L15.65 5.68 L17.62 3.97 L20.03 6.38 L18.32 8.35 L19.05 10.11 L21.65 10.30 L21.65 13.70 L19.05 13.89 L18.32 15.65 L20.03 17.62 L17.62 20.03 L15.65 18.32 L13.89 19.05 L13.70 21.65 L10.30 21.65 L10.11 19.05 L8.35 18.32 L6.38 20.03 L3.97 17.62 L5.68 15.65 L4.95 13.89 L2.35 13.70 L2.35 10.30 L4.95 10.11 L5.68 8.35 L3.97 6.38 L6.38 3.97 L8.35 5.68 Z" />
                  <circle cx="12" cy="12" r="3.4" />
                </svg>
                <span className="sr-only">Settings</span>
              </Link>

              {/* Slot 4: Account / Storefront / Sign out */}
              <button
                type="button"
                onClick={() => setAccountOpen((open) => !open)}
                aria-label="Admin account menu"
                aria-expanded={accountOpen}
                className={`relative flex h-full min-h-[44px] min-w-[44px] flex-col items-center justify-center transition-colors ${
                  accountOpen ? "text-gold-600" : "text-navy-700/45 hover:text-navy-900"
                } ${focusRing}`}
              >
                {accountOpen && (
                  <span aria-hidden="true" className="absolute top-0 h-[2.5px] w-7 rounded-full bg-gold-500" />
                )}
                <CircleUserRound size={21} strokeWidth={accountOpen ? 2.15 : 1.75} />
                <span className="sr-only">Account menu</span>
              </button>
            </div>
          </div>
        </nav>
      </main>
    </>
  );
}
