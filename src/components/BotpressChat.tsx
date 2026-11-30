import { useEffect, useRef } from 'react'
import { useUIStore } from '../stores/useUIStore'

const BOTPRESS_INJECT_SRC = 'https://cdn.botpress.cloud/webchat/v5.0/inject.js'
const BOTPRESS_CONFIG_SRC = 'https://files.bpcontent.cloud/2026/11/26/09/20261126093309-SYROPWPZ.js'
const INJECT_SCRIPT_ID = 'ssc-botpress-inject'
const CONFIG_SCRIPT_ID = 'ssc-botpress-config'
const HIDE_CLASS = 'ssc-hide-botpress'

declare global {
  interface Window {
    botpress?: {
      open?: () => void
      close?: () => void
      on?: (event: string, cb: () => void) => void
    }
  }
}

type BotpressChatProps = {
  isAdmin: boolean
}

export default function BotpressChat({ isAdmin }: BotpressChatProps) {
  const cartOpen = useUIStore((state) => state.cartOpen)
  const mobileMenu = useUIStore((state) => state.mobileMenu)
  const shouldHide = isAdmin || cartOpen || mobileMenu
  const shouldHideRef = useRef(shouldHide)
  shouldHideRef.current = shouldHide

  // Keep the root class synced immediately so Botpress stays hidden on Admin routes
  // and whenever the shopping bag or mobile navigation drawer opens.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle(HIDE_CLASS, shouldHide)

    if (shouldHide) {
      try {
        window.botpress?.close?.()
      } catch {
        // Ignore if the webchat runtime is still initializing.
      }
    }

    return () => {
      if (window.location.pathname.startsWith('/admin')) {
        root.classList.add(HIDE_CLASS)
        try {
          window.botpress?.close?.()
        } catch {
          // Ignore if widget is not yet interactive.
        }
      } else {
        root.classList.remove(HIDE_CLASS)
      }
    }
  }, [shouldHide])

  // Load Botpress sequentially only once the user visits a storefront route.
  useEffect(() => {
    if (isAdmin || typeof document === 'undefined') return

    const appendConfigScript = () => {
      if (document.getElementById(CONFIG_SCRIPT_ID)) return
      const configScript = document.createElement('script')
      configScript.id = CONFIG_SCRIPT_ID
      configScript.src = BOTPRESS_CONFIG_SRC
      configScript.defer = true
      configScript.onload = () => {
        if (!shouldHideRef.current) return
        try {
          window.botpress?.close?.()
        } catch {
          // Ignore if widget is not yet interactive.
        }
      }
      configScript.onerror = () => {
        // Fail silently if external chat scripts are blocked or offline.
      }
      document.body.appendChild(configScript)
    }

    const existingInject = document.getElementById(INJECT_SCRIPT_ID) as HTMLScriptElement | null
    if (existingInject) {
      if (window.botpress) {
        appendConfigScript()
      } else {
        existingInject.addEventListener('load', appendConfigScript, { once: true })
      }
      return
    }

    const injectScript = document.createElement('script')
    injectScript.id = INJECT_SCRIPT_ID
    injectScript.src = BOTPRESS_INJECT_SRC
    injectScript.async = true
    injectScript.addEventListener('load', appendConfigScript, { once: true })
    injectScript.onerror = () => {
      // Fail silently if external chat scripts are blocked or offline.
    }
    document.body.appendChild(injectScript)
  }, [isAdmin])

  return null
}
