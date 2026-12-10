import {
  isPinningAvailable,
  isPinningNoticePending,
  markLegacyUserOnUpdate,
  markPinningNoticeShown,
  queuePinningNoticeOnUpdate,
} from '@/components/utils/pinningAvailability'

/**
 * Opens the popup if the pinning sunset notice is queued (#38). openPopup
 * rejects when no browser window is focused, which is common for updates
 * applied in the background, so the flag stays set and this runs again on
 * startup and whenever a window gains focus. Firefox (MV2) only opens the
 * popup on a user action; there the notice waits for the user to open it.
 */
async function openPendingPinningNotice(): Promise<void> {
  try {
    if (!(await isPinningNoticePending())) return
    const action = browser.action ?? browser.browserAction
    await action.openPopup()
    await markPinningNoticeShown()
  } catch {
    // No focused window yet: retried on the next focus change
  }
}

/**
 * Background script for the PinFlux extension
 * Handles extension installation/update events, message passing, and keyboard commands
 */
export default defineBackground({
  type: 'module',
  main() {
    // Handle extension installation and updates
    browser.runtime.onInstalled.addListener(async details => {
      // Existing users keep pinned chats until the sunset (#23)
      await markLegacyUserOnUpdate(details)
      // ...and are told when, once, right after the update (#38)
      await queuePinningNoticeOnUpdate(details)
      await openPendingPinningNotice()

      // Show shortcuts notification after updating from version 2.0.0
      if (details.reason === 'update' && details.previousVersion === '2.0.0') {
        browser.storage.sync.set({ showShortcutsNotification: true })
        browser.action.openPopup()
      }

      // Show feature survey notification after updating from version 2.0.1
      if (details.reason === 'update') {
        const showFeatureSurveyNotification = await browser.storage.sync.get(
          'showFeatureSurveyNotification'
        )
        if (!showFeatureSurveyNotification) {
          browser.action.openPopup()
        }

        browser.storage.sync.set({ showFeatureSurveyNotification: true })
      }
    })

    browser.runtime.onStartup.addListener(openPendingPinningNotice)
    browser.windows.onFocusChanged.addListener(windowId => {
      if (windowId !== browser.windows.WINDOW_ID_NONE) {
        openPendingPinningNotice()
      }
    })

    // Handle messages from content scripts and popup
    browser.runtime.onMessage.addListener(message => {
      if (message.action === 'openTab') {
        return browser.tabs.create({ url: message.url })
      }
    })

    // Handle keyboard shortcuts
    browser.commands.onCommand.addListener(async command => {
      if (command === 'pin-current-chat') {
        if (!(await isPinningAvailable())) return

        const [tab] = await browser.tabs.query({
          active: true,
          currentWindow: true,
        })

        // Only pin if we're on a ChatGPT conversation page (regular or project chat)
        if (!tab || !tab.id || !tab.url) return
        if (tab.url.includes('chatgpt.com/c') || tab.url.includes('chatgpt.com/g/g-p-')) {
          browser.tabs.sendMessage(tab.id, { action: 'pin-current-chat' })
        }
      }
    })
  },
})
