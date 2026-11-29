import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { lineKey, selectCartCount, selectSubtotal, useCartStore } from '../stores/useCartStore'
import { useStoreSettingsStore } from '../stores/useStoreSettingsStore'
import { useUIStore } from '../stores/useUIStore'
import { btnPrimary, eyebrow } from '../lib/ui'
import { money } from '../util/export'

export default function CartDrawer() {
  const navigate = useNavigate()
  const open = useUIStore((state) => state.cartOpen)
  const closeCart = useUIStore((state) => state.closeCart)

  const lines = useCartStore((state) => state.lines)
  const cartCount = useCartStore(selectCartCount)
  const subtotal = useCartStore(selectSubtotal)
  const changeQuantity = useCartStore((state) => state.changeQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const standardDeliveryFee = useStoreSettingsStore((state) => state.settings.standard_delivery_fee)
  const freeDeliveryThreshold = useStoreSettingsStore((state) => state.settings.free_delivery_threshold)
  const alwaysFreeDelivery = standardDeliveryFee === 0 || freeDeliveryThreshold === 0

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end overflow-hidden bg-[#030c17]/70 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeCart()
          }}
        >
          <motion.aside
            className="flex h-full w-full max-w-[480px] flex-col bg-cream-50 px-5 pb-5 pt-6 shadow-[-24px_0_60px_rgba(7,26,46,0.18)] sm:px-7 sm:pt-7"
            aria-label="Shopping bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
          >
        <div className="flex items-start justify-between border-b border-navy-900/10 pb-5">
          <div>
            <span className={eyebrow}>YOUR SELECTION</span>
            <h2 className="mt-2 font-serif text-[31px] font-semibold tracking-[-0.03em] text-navy-900">
              Your bag <span className="font-sans text-sm text-navy-900/60">({cartCount})</span>
            </h2>
          </div>
          <button
            className="grid h-9 w-9 place-items-center rounded-full text-navy-800 transition-colors hover:bg-cream-200 hover:text-forest-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
            aria-label="Close bag"
            onClick={closeCart}
          >
            <X size={20} />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-8 text-center">
            <span className="mb-5 grid h-16 w-16 place-items-center rounded-full bg-linear-to-br from-cream-200 to-gold-100 text-forest-600">
              <ShoppingBag size={30} strokeWidth={1.2} />
            </span>
            <h3 className="max-w-[260px] font-serif text-[25px] font-semibold leading-snug text-navy-900">
              A little room for something good.
            </h3>
            <p className="mb-6 mt-2.5 max-w-[280px] text-sm leading-relaxed text-navy-900/65">
              Your bag is waiting for its first considered piece.
            </p>
            <button
              className={btnPrimary}
              onClick={() => {
                closeCart()
                navigate('/shop')
              }}
            >
              Explore the collection <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2.5 border-b border-navy-900/10 py-5 text-xs text-navy-900/75">
              <span>
                {alwaysFreeDelivery
                  ? 'Complimentary delivery on every order'
                  : `Complimentary delivery over ${money(freeDeliveryThreshold).replace('.00', '')}`}
              </span>
              <div className="h-1 overflow-hidden rounded-full bg-navy-900/10">
                <span
                  className="block h-full rounded-full bg-linear-to-r from-forest-700 via-forest-500 to-gold-500 transition-[width] duration-200"
                  style={{
                    width: `${alwaysFreeDelivery ? 100 : Math.min(100, (subtotal / freeDeliveryThreshold) * 100)}%`,
                  }}
                />
              </div>
              <small className="text-xs text-navy-900/60">
                {alwaysFreeDelivery || subtotal >= freeDeliveryThreshold
                  ? 'Your delivery is on us.'
                  : `${money(freeDeliveryThreshold - subtotal)} away from complimentary delivery · standard fee ${money(standardDeliveryFee)}`}
              </small>
            </div>

            <div className="flex-1 overflow-y-auto">
              {lines.map((line) => {
                const key = lineKey(line)
                return (
                  <div className="grid grid-cols-[78px_1fr_24px] gap-3.5 border-b border-navy-900/10 py-4 sm:grid-cols-[85px_1fr_25px]" key={key}>
                    <img
                      className="h-[100px] w-[78px] bg-cream-300 object-cover sm:h-[108px] sm:w-[85px]"
                      src={line.product.image_url || ''}
                      alt=""
                    />
                    <div className="flex flex-col items-start gap-1.5">
                      <h3 className="my-0.5 text-sm font-medium text-navy-900">{line.product.name}</h3>
                      <span className="text-xs text-navy-900/65">
                        {line.color} · {line.size}
                      </span>
                      {line.customization && (
                        <span className="text-xs leading-snug text-gold-700">
                          Personalised · “{line.customization}”
                        </span>
                      )}
                      <strong className="mt-0.5 text-sm font-semibold text-navy-900">{money(line.product.price * line.quantity)}</strong>
                      <div className="mt-1 inline-flex items-center gap-3 rounded-full border border-navy-900/10 bg-cream-50/50 px-2.5 py-0.5">
                        <button className="grid place-items-center p-0.5 text-navy-800 transition-colors hover:text-forest-700" onClick={() => changeQuantity(key, -1)} aria-label="Decrease quantity">
                          <Minus size={13} />
                        </button>
                        <span className="text-xs font-medium text-navy-900">{line.quantity}</span>
                        <button className="grid place-items-center p-0.5 text-navy-800 transition-colors hover:text-forest-700" onClick={() => changeQuantity(key, 1)} aria-label="Increase quantity">
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                    <button
                      className="self-start text-navy-900/45 transition-colors hover:text-red-900/80"
                      aria-label="Remove item"
                      onClick={() => removeItem(key)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )
              })}
            </div>

            <div className="mt-4 rounded-sm border border-gold-500/20 bg-linear-to-br from-cream-200 via-cream-100 to-gold-100/60 p-4">
              <div className="flex justify-between text-[15px] text-navy-900">
                <span>Subtotal</span>
                <strong className="font-semibold">{money(subtotal)}</strong>
              </div>
              <small className="mb-4 mt-2.5 block text-xs leading-relaxed text-navy-900/65">
                Delivery and any applicable fees are calculated at checkout.
              </small>
              <button
                className={`${btnPrimary} w-full justify-between`}
                onClick={() => {
                  closeCart()
                  navigate('/checkout')
                }}
              >
                Continue to checkout <ArrowRight size={16} />
              </button>
              <span className="mt-3.5 flex items-center justify-center gap-1.5 text-xs text-navy-900/60">
                <ShieldCheck size={14} /> Secure checkout
              </span>
            </div>
          </>
        )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
