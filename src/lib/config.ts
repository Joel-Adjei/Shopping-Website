export const MAX_CUSTOMIZATION_LENGTH = 40

// International format, digits only (e.g. 233244000000). Checkout opens a wa.me chat with
// this number so the shopper can send the order details to the store.
export const WHATSAPP_ADMIN_NUMBER = (import.meta.env.VITE_WHATSAPP_ADMIN_NUMBER ?? '').replace(/\D/g, '')
