import { useCallback, useEffect, useRef } from 'react'
import { useThemeStore, type ThemeMode } from '../stores/useThemeStore'
import { useUIStore } from '../stores/useUIStore'

const BOTPRESS_INJECT_SRC = 'https://cdn.botpress.cloud/webchat/v5.0/inject.js'
const BOTPRESS_CONFIG_SRC = 'https://files.bpcontent.cloud/2026/11/26/09/20261126093309-SYROPWPZ.js'
const INJECT_SCRIPT_ID = 'ssc-botpress-inject'
const CONFIG_SCRIPT_ID = 'ssc-botpress-config'
const THEME_STYLE_ID = 'ssc-botpress-theme'
const HIDE_CLASS = 'ssc-hide-botpress'

declare global {
  interface Window {
    botpress?: {
      open?: () => void
      close?: () => void
      on?: (event: string, cb: () => void) => (() => void) | void
      setConfiguration?: (config: Record<string, unknown>) => void
    }
  }
}

function buildBotpressShadowCss(theme: ThemeMode): string {
  const isNoir = theme === 'noir'

  if (isNoir) {
    return `
      :host, .bpReset {
        font-family: "DM Sans", ui-sans-serif, system-ui, sans-serif !important;
        --bpPrimary-50: #faf6ee;
        --bpPrimary-100: #332615;
        --bpPrimary-500: #b6894a;
        --bpPrimary-600: #c8a25a;
        --bpPrimary-700: #dec088;
        --bpGray-1: #0d2038;
        --bpGray-25: #0d2038;
        --bpGray-50: #061322;
        --bpGray-100: #0f2642;
        --bpGray-200: #163254;
        --bpGray-300: #1d3e6e;
        --bpGray-400: #b5a182;
        --bpGray-500: #cfbea3;
        --bpGray-600: #cfbea3;
        --bpGray-700: #e5dac6;
        --bpGray-800: #f3ecdf;
        --bpGray-900: #faf6ee;
        --message-bg: #c8a25a;
        --message-bg-hover: #dec088;
        --message-text: #061322;
        --send-button-bg: #c8a25a;
        --send-button-bg-hover: #dec088;
        --send-button-text: #061322;
        --button-bg: #b6894a;
        --button-bg-hover: #dec088;
        --button-text: #061322;
        --fab-bg: linear-gradient(100deg, #8b5a2b 0%, #b6894a 46%, #dec088 100%);
        --fab-bg-hover: linear-gradient(100deg, #c8a25a 0%, #dec088 55%, #efe0bf 100%);
        --fab-icon: #061322;
        --header-bg: #0d2038;
        --header-bg-hover: rgba(243, 236, 223, 0.12);
        --header-title: #faf6ee;
        --header-description: #cfbea3;
        --header-avatar-bg: #163254;
        --header-avatar-text: #dec088;
        --scrollbar: #29518a;
        --scrollbar-hover: #b6894a;
      }
      .bpFabContainer {
        background: linear-gradient(100deg, #8b5a2b 0%, #b6894a 46%, #dec088 100%) !important;
        border: 1.5px solid rgba(222, 192, 136, 0.65) !important;
        box-shadow: 0 16px 36px -10px rgba(182, 137, 74, 0.52) !important;
      }
      .bpFabContainer:hover {
        background: linear-gradient(100deg, #c8a25a 0%, #dec088 55%, #efe0bf 100%) !important;
      }
      .bpFabIcon {
        background-color: #061322 !important;
      }
      .bpWebchat {
        box-shadow: 0 24px 56px -12px rgba(2, 7, 15, 0.72) !important;
      }
      .bpContainer {
        background: #061322 !important;
        border: 1px solid rgba(200, 162, 90, 0.28) !important;
      }
      .bpHeaderContainer {
        background-color: #0d2038 !important;
        border-bottom: 1px solid rgba(200, 162, 90, 0.28) !important;
      }
      .bpHeaderContentTitle,
      .bpWelcomeHeroHeading,
      .bpMessageListMarqueeTitle {
        font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif !important;
        color: #faf6ee !important;
      }
      .bpHeaderContentDescription {
        color: #cfbea3 !important;
      }
      .bpHeaderContentAvatarFallback {
        background-color: #163254 !important;
        color: #dec088 !important;
        border: 1px solid rgba(200, 162, 90, 0.45) !important;
      }
      .bpHeaderContentActionsIcons {
        color: #f3ecdf !important;
      }
      .bpHeaderContentActionsIcons:hover {
        background-color: rgba(243, 236, 223, 0.12) !important;
      }
      .bpHeaderMenu {
        background-color: #0d2038 !important;
        border-color: #163254 !important;
      }
      .bpHeaderMenuItem {
        color: #f3ecdf !important;
      }
      .bpHeaderMenuItem:hover {
        background-color: #163254 !important;
      }
      .bpMessageBlocksBubble[data-direction="incoming"] {
        background-color: #0f2642 !important;
        color: #f3ecdf !important;
        border: 1px solid rgba(243, 236, 223, 0.1) !important;
      }
      .bpMessageBlocksBubble[data-direction="outgoing"] {
        background: linear-gradient(105deg, #b6894a 0%, #dec088 100%) !important;
        color: #061322 !important;
        font-weight: 500;
      }
      .bpMessageAvatarFallback {
        background-color: #163254 !important;
        color: #dec088 !important;
        border: 1px solid rgba(200, 162, 90, 0.4) !important;
      }
      .bpMessageDeliveryStatusLabel,
      .bpComposerFooter,
      .bpWelcomeHeroSubtitle,
      .bpMessageListMarqueeDescription {
        color: #cfbea3 !important;
      }
      .bpComposerContainer {
        background: #0d2038 !important;
        border-color: #163254 !important;
        color: #faf6ee !important;
      }
      .bpComposerContainer:hover {
        border-color: rgba(200, 162, 90, 0.45) !important;
      }
      .bpComposerContainer:focus-within {
        border-color: #c8a25a !important;
        box-shadow: 0 0 0 3px rgba(200, 162, 90, 0.2) !important;
      }
      .bpComposerInput {
        color: #faf6ee !important;
      }
      .bpComposerInput::placeholder {
        color: #b5a182 !important;
      }
      .bpComposerUploadButton,
      .bpComposerEmojiButton,
      .bpComposerVoiceButton {
        color: #cfbea3 !important;
      }
      .bpComposerContainer[data-disabled="false"] .bpComposerUploadButton:hover,
      .bpComposerContainer[data-disabled="false"] .bpComposerEmojiButton:hover,
      .bpComposerVoiceButton:hover {
        color: #faf6ee !important;
        background: #163254 !important;
      }
      .bpComposerSendButton {
        background-color: #c8a25a !important;
        color: #061322 !important;
      }
      .bpComposerContainer[data-disabled="false"] .bpComposerSendButton:hover {
        background-color: #dec088 !important;
      }
      .bpMainCard {
        background: linear-gradient(100deg, #8b5a2b 0%, #b6894a 46%, #dec088 100%) !important;
        color: #061322 !important;
      }
      .bpMainCardTitle,
      .bpMainCardSubtitle {
        color: #061322 !important;
      }
      .bpTypingIndicatorContainer {
        background-color: #0f2642 !important;
      }
      .bpTypingIndicatorContainer:before,
      .bpTypingIndicatorContainer:after,
      .bpTypingIndicatorLoader {
        background-color: #dec088 !important;
      }
      .bpConversationHistoryHeader {
        background-color: rgba(13, 32, 56, 0.92) !important;
        color: #faf6ee !important;
      }
      .bpMessageBlocksBubble a {
        color: #dec088 !important;
      }
      .bpMessageBlocksBubbleFeedbackIcon[data-selected="true"] {
        color: #dec088 !important;
      }
    `
  }

  return `
    :host, .bpReset {
      font-family: "DM Sans", ui-sans-serif, system-ui, sans-serif !important;
      --bpPrimary-50: #faf7f2;
      --bpPrimary-100: #f7efe0;
      --bpPrimary-500: #115331;
      --bpPrimary-600: #115331;
      --bpPrimary-700: #0d4226;
      --bpGray-1: #ffffff;
      --bpGray-25: #fdfbf7;
      --bpGray-50: #faf7f2;
      --bpGray-100: #f3ede3;
      --bpGray-200: #eae1d3;
      --bpGray-300: #dfd3c0;
      --bpGray-400: #8f8576;
      --bpGray-500: #5c574f;
      --bpGray-600: #293b52;
      --bpGray-700: #142d52;
      --bpGray-800: #0b1f3a;
      --bpGray-900: #0b1f3a;
      --message-bg: #115331;
      --message-bg-hover: #0d4226;
      --message-text: #faf7f2;
      --send-button-bg: #115331;
      --send-button-bg-hover: #0d4226;
      --send-button-text: #faf7f2;
      --button-bg: #115331;
      --button-bg-hover: #0d4226;
      --button-text: #faf7f2;
      --fab-bg: linear-gradient(135deg, #115331 0%, #0a2e1b 100%);
      --fab-bg-hover: linear-gradient(135deg, #196b41 0%, #0d4226 100%);
      --fab-icon: #faf7f2;
      --header-bg: #0b1f3a;
      --header-bg-hover: rgba(255, 255, 255, 0.12);
      --header-title: #faf7f2;
      --header-description: #dec088;
      --header-avatar-bg: #142d52;
      --header-avatar-text: #dec088;
      --scrollbar: #c8bba6;
      --scrollbar-hover: #b6894a;
    }
    .bpFabContainer {
      background: linear-gradient(135deg, #115331 0%, #0a2e1b 100%) !important;
      border: 1.5px solid rgba(182, 137, 74, 0.55) !important;
      box-shadow: 0 12px 28px -6px rgba(11, 31, 58, 0.36) !important;
    }
    .bpFabContainer:hover {
      background: linear-gradient(135deg, #196b41 0%, #0d4226 100%) !important;
      border-color: #c8a25a !important;
    }
    .bpFabIcon {
      background-color: #faf7f2 !important;
    }
    .bpWebchat {
      box-shadow: 0 22px 50px -14px rgba(6, 19, 34, 0.28) !important;
    }
    .bpContainer {
      background: #faf7f2 !important;
      border: 1px solid rgba(11, 31, 58, 0.12) !important;
    }
    .bpHeaderContainer {
      background-color: #0b1f3a !important;
      border-bottom: 1px solid rgba(182, 137, 74, 0.38) !important;
    }
    .bpHeaderContentTitle {
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif !important;
      color: #faf7f2 !important;
    }
    .bpHeaderContentDescription {
      color: #dec088 !important;
    }
    .bpHeaderContentAvatarFallback {
      background-color: #142d52 !important;
      color: #dec088 !important;
      border: 1px solid rgba(222, 192, 136, 0.42) !important;
    }
    .bpHeaderContentActionsIcons {
      color: #faf7f2 !important;
    }
    .bpHeaderContentActionsIcons:hover {
      background-color: rgba(255, 255, 255, 0.12) !important;
    }
    .bpHeaderMenu {
      background-color: #ffffff !important;
      border-color: #dfd3c0 !important;
    }
    .bpHeaderMenuItem {
      color: #0b1f3a !important;
    }
    .bpHeaderMenuItem:hover {
      background-color: #eae1d3 !important;
    }
    .bpMessageBlocksBubble[data-direction="incoming"] {
      background-color: #eae1d3 !important;
      color: #0b1f3a !important;
      border: 1px solid rgba(11, 31, 58, 0.08) !important;
    }
    .bpMessageBlocksBubble[data-direction="outgoing"] {
      background-color: #115331 !important;
      color: #faf7f2 !important;
    }
    .bpMessageAvatarFallback {
      background-color: #0b1f3a !important;
      color: #dec088 !important;
      border: 1px solid rgba(182, 137, 74, 0.42) !important;
    }
    .bpMessageDeliveryStatusLabel,
    .bpComposerFooter {
      color: rgba(11, 31, 58, 0.55) !important;
    }
    .bpWelcomeHeroHeading,
    .bpMessageListMarqueeTitle {
      font-family: "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif !important;
      color: #0b1f3a !important;
    }
    .bpWelcomeHeroSubtitle,
    .bpMessageListMarqueeDescription {
      color: rgba(11, 31, 58, 0.68) !important;
    }
    .bpComposerContainer {
      background: #ffffff !important;
      border-color: #dfd3c0 !important;
      color: #0b1f3a !important;
    }
    .bpComposerContainer:hover {
      border-color: #b6894a !important;
    }
    .bpComposerContainer:focus-within {
      border-color: #b6894a !important;
      box-shadow: 0 1px 2px rgba(6, 19, 34, 0.06), 0 0 0 3px rgba(182, 137, 74, 0.16) !important;
    }
    .bpComposerInput {
      color: #0b1f3a !important;
    }
    .bpComposerInput::placeholder {
      color: rgba(11, 31, 58, 0.45) !important;
    }
    .bpComposerUploadButton,
    .bpComposerEmojiButton,
    .bpComposerVoiceButton {
      color: #142d52 !important;
    }
    .bpComposerContainer[data-disabled="false"] .bpComposerUploadButton:hover,
    .bpComposerContainer[data-disabled="false"] .bpComposerEmojiButton:hover,
    .bpComposerVoiceButton:hover {
      color: #115331 !important;
      background: #eae1d3 !important;
    }
    .bpComposerSendButton {
      background-color: #115331 !important;
      color: #faf7f2 !important;
    }
    .bpComposerContainer[data-disabled="false"] .bpComposerSendButton:hover {
      background-color: #0d4226 !important;
    }
    .bpMainCard {
      background: linear-gradient(135deg, #115331 0%, #0d4226 100%) !important;
      color: #faf7f2 !important;
      border: 1px solid rgba(182, 137, 74, 0.35) !important;
    }
    .bpTypingIndicatorContainer {
      background-color: #eae1d3 !important;
    }
    .bpTypingIndicatorContainer:before,
    .bpTypingIndicatorContainer:after,
    .bpTypingIndicatorLoader {
      background-color: #0b1f3a !important;
    }
    .bpConversationHistoryHeader {
      background-color: rgba(250, 247, 242, 0.92) !important;
      color: #0b1f3a !important;
    }
    .bpMessageBlocksBubble a {
      color: #115331 !important;
    }
    .bpMessageBlocksBubbleFeedbackIcon[data-selected="true"] {
      color: #115331 !important;
    }
  `
}

function injectShadowTheme(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const css = buildBotpressShadowCss(theme)
  const hosts = document.querySelectorAll('.bpChatContainer, .bpChatContainer *')

  hosts.forEach((host) => {
    const shadow = (host as HTMLElement).shadowRoot
    if (!shadow) return
    let styleEl = shadow.getElementById(THEME_STYLE_ID) as HTMLStyleElement | null
    if (!styleEl) {
      styleEl = document.createElement('style')
      styleEl.id = THEME_STYLE_ID
      shadow.appendChild(styleEl)
    }
    if (styleEl.textContent !== css) {
      styleEl.textContent = css
    }
  })
}

type BotpressChatProps = {
  isAdmin: boolean
}

export default function BotpressChat({ isAdmin }: BotpressChatProps) {
  const cartOpen = useUIStore((state) => state.cartOpen)
  const mobileMenu = useUIStore((state) => state.mobileMenu)
  const theme = useThemeStore((state) => state.theme)
  const shouldHide = isAdmin || cartOpen || mobileMenu
  const shouldHideRef = useRef(shouldHide)
  shouldHideRef.current = shouldHide
  const themeRef = useRef(theme)
  themeRef.current = theme

  const applyBotpressTheme = useCallback((mode: ThemeMode) => {
    try {
      window.botpress?.setConfiguration?.({
        color: mode === 'noir' ? '#b6894a' : '#115331',
        themeMode: mode === 'noir' ? 'dark' : 'light',
        headerVariant: 'solid',
      })
    } catch {
      // Ignore if Botpress configuration store is not yet ready.
    }
    injectShadowTheme(mode)
  }, [])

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

  // Sync Stylish Steps brand colors into Botpress whenever the storefront theme changes
  // and keep newly mounted Shadow DOM portals styled via MutationObserver.
  useEffect(() => {
    if (isAdmin || typeof document === 'undefined') return

    applyBotpressTheme(theme)

    const observer = new MutationObserver(() => {
      injectShadowTheme(themeRef.current)
    })
    observer.observe(document.body, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
    }
  }, [isAdmin, theme, applyBotpressTheme])

  // Load Botpress sequentially only once the user visits a storefront route.
  useEffect(() => {
    if (isAdmin || typeof document === 'undefined') return

    let unsubscribeInit: (() => void) | void
    let unsubscribeReady: (() => void) | void

    const bindLifecycleListeners = () => {
      try {
        unsubscribeInit = window.botpress?.on?.('webchat:initialized', () => {
          applyBotpressTheme(themeRef.current)
          if (shouldHideRef.current) {
            window.botpress?.close?.()
          }
        })
        unsubscribeReady = window.botpress?.on?.('webchat:ready', () => {
          injectShadowTheme(themeRef.current)
        })
      } catch {
        // Ignore if event API is unavailable.
      }
    }

    const cleanupListeners = () => {
      if (typeof unsubscribeInit === 'function') unsubscribeInit()
      if (typeof unsubscribeReady === 'function') unsubscribeReady()
    }

    const appendConfigScript = () => {
      bindLifecycleListeners()
      if (document.getElementById(CONFIG_SCRIPT_ID)) {
        applyBotpressTheme(themeRef.current)
        return
      }
      const configScript = document.createElement('script')
      configScript.id = CONFIG_SCRIPT_ID
      configScript.src = BOTPRESS_CONFIG_SRC
      configScript.defer = true
      configScript.onload = () => {
        applyBotpressTheme(themeRef.current)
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
      return cleanupListeners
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

    return cleanupListeners
  }, [isAdmin, applyBotpressTheme])

  return null
}
