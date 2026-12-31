# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.6.0] - 2026-12-31

### Changed
- **Pinned Chats Are Staying**: The retirement announced in 2.4.0 and postponed in 2.5.0 is cancelled. `PINNING_SUNSET` and the legacy-user gate (`pinningAvailability.ts`) are gone, so the board, the Pin/Unpin menu items and `Alt+P` have no end date ([#42](https://github.com/AuxionCore/PinFlux/issues/42), [#43](https://github.com/AuxionCore/PinFlux/pull/43))
  - Stored pins were never deleted: anyone cut off by the date built into 2.4.0 (2027-01-01) or 2.5.0 (2027-03-01) gets them back on update

### Fixed
- **No Pinning On New Installs**: Fresh installs of 2.4.0 and 2.5.0 had no pinned chats, and their tutorial skipped the feature; both are back for everyone ([#42](https://github.com/AuxionCore/PinFlux/issues/42))

### Removed
- **Retirement Notice**: The popup notice, the background code that opened the popup for it, and the 6 locale keys only they and the no-pinning tutorial used (en, ja, ko; 93 keys each) ([#43](https://github.com/AuxionCore/PinFlux/pull/43))

## [2.5.0] - 2026-12-10

### Fixed
- **Bookmarks Menu Missing From The Header**: ChatGPT dropped `data-app-shell-header-obstacle` from the titlebar's action group, so the bookmarks button never mounted ([#32](https://github.com/AuxionCore/PinFlux/issues/32), [#35](https://github.com/AuxionCore/PinFlux/pull/35))
  - The group is now found as the `.ms-auto.gap-toolbar-action` child of `[data-app-shell-main-titlebar]`, falling back to the first rendered `button.conversation-header-control` that sits inside one. The chat-title button carries that class too, so the first match alone isn't enough. The obstacle selector and the 2025 selectors stay as fallbacks
  - `initBookmarksMenu` no longer stops just because the button exists somewhere: a button mounted by a loose legacy selector before the header rendered is moved into the real header. Before, it showed up only on some reloads
  - The button copies Share's classes minus `aspect-square` / `!px-0`, plus `px-3`, so the label has padding
- **Every Section's Bookmark Button On Hover**: `group-hover` matches any `.group` ancestor, and ChatGPT's turn container is one, so hovering a reply revealed every section's button. A rule in `themeStyles.ts` now reveals only the button whose own section wrapper is hovered ([#33](https://github.com/AuxionCore/PinFlux/issues/33), [#36](https://github.com/AuxionCore/PinFlux/pull/36))
- **Sunset Date In The Wrong Language**: The notice formatted the date in the browser's UI language rather than the language of the message; it now uses the new `pinningDateLocale` key ([#38](https://github.com/AuxionCore/PinFlux/issues/38))

### Changed
- **Pinning Sunset Moved To 2027-03-01**: `PINNING_SUNSET` was 2027-01-01. The popup notice now says that only the pinned-chats feature ends, and that bookmarks and the rest of PinFlux keep working (en, ja, ko; 99 keys each) ([#38](https://github.com/AuxionCore/PinFlux/issues/38), [#39](https://github.com/AuxionCore/PinFlux/pull/39))

### Added
- **Sunset Notice After The Update**: On update, an existing pinning user gets the popup notice queued once per device (`storage.local`). The background calls `openPopup()`, which rejects without a focused window, so it retries on `runtime.onStartup` and `windows.onFocusChanged`; seeing the notice clears the queue. On Firefox (MV2) the popup only opens on a user action, so the notice waits until the user opens it ([#38](https://github.com/AuxionCore/PinFlux/issues/38))

### Enhanced
- **Flat Bookmarks Dropdown**: One surface with no header gradient, no grey cards under bookmarks and no grey icon tiles; a faint `color-mix` wash of the text colour on hover, and transparent inputs ([#34](https://github.com/AuxionCore/PinFlux/issues/34), [#37](https://github.com/AuxionCore/PinFlux/pull/37))

## [2.4.0] - 2026-10-17

### Fixed
- **Pinned Chats And Bookmarks Missing After ChatGPT's Oct 2026 Redesign**: ChatGPT replaced its app shell and every DOM anchor PinFlux relied on disappeared, so both features vanished silently ([#22](https://github.com/AuxionCore/PinFlux/issues/22))
  - Profile ID: ChatGPT stopped writing the `cache/user-*` localStorage key, so `getProfileId()` polled forever; it now reads `precise_location_identity` / `codex.browser.appThemes.v1`, falling back to `/api/auth/session`, and returns the same ID so existing data still matches ([#21](https://github.com/AuxionCore/PinFlux/issues/21))
  - New anchors for turns (`[data-turn-key]`), replies (`[data-markdown-text-style="assistant-message"]`), streaming (`[data-talvt-turn-state]`), the titlebar, the sidebar and the row/titlebar menus; every 2025 selector is kept as a fallback
  - Polls that waited forever (profile ID, sidebar) now log a `console.warn` instead of failing silently
- **Pinned Board Disappearing / Pin Crash**: React re-renders of the new sidebar dropped the board and pinning threw on `null.prepend`; the board now restores itself, and pinning/unpinning work while it is unmounted
- **Duplicate Pinned Chats**: Overlapping board renders (e.g. returning from settings) appended every pin twice; renders now read storage first and swap the list atomically
- **Bookmarks Menu Not Mounting**: The menu bailed out when `#page-header` was missing and only tried once; it now waits for the titlebar, re-mounts after header re-renders, and shows only inside a conversation
- **Deleting A Chat Unpinned Everything**: Deleting the current chat from the header menu removed every pinned chat instead of just that one
- **ChatGPT Menus Removed On Escape**: The drag-and-drop Escape handler deleted every `[role="menu"]` on the page, including ChatGPT's own React menus; it now only closes PinFlux's menu, and ChatGPT menus are closed via Escape instead of being removed
- **Stacked Listeners**: Bookmarks menu listeners and the pinned-chats setup were re-registered on every navigation (one "remove bookmark" click ran several times); both are now set up once per page
- **Tutorial Starting Twice**: Auto-start and the popup's start message were handled in two places

### Added
- **Legacy Bookmark Migration**: Bookmarks saved under the old `conversation-turn-N-<section>` IDs are re-keyed to the message-UUID format (`msg-<id>-<section>`) as their turns render, keeping the original as `legacyId`; the mapping (`fallback-turn-k` → `conversation-turn-2k+2`) was verified against real saved bookmarks
- **Theme Variables**: `themeStyles.ts` builds PinFlux's `--pf-*` colors on ChatGPT's 2026 theme tokens, so injected UI follows light/dark and custom accent themes
- **i18n**: New strings in en, ja and ko (98 keys each)

### Enhanced
- **Theme Detection**: `isDarkMode` is now a live check of `html[data-theme]` / `html.dark` instead of a constant read once at load; the dropdown, dialogs, rename input, bookmark button and notifications no longer rely on `dark:` utilities the 2026 stylesheet ignores
- **Native Look**: Menu items copy the classes of a live native item, and the bookmarks button copies the native toolbar button; sidebar classes come from `sidebarTheme.ts`, one set per ChatGPT generation
- **Menu Labels**: "Pin to PinFlux" / "Unpin from PinFlux", distinct from ChatGPT's own "Pin"
- **Toolchain**: WXT 0.20.6 → 0.21.4 with `vite` and `typescript` as explicit dev dependencies; stricter generated tsconfig (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`); `npm audit` is clean ([#19](https://github.com/AuxionCore/PinFlux/issues/19))

### Deprecated
- **PinFlux Pinned Chats**: Retired in favor of ChatGPT's native pinning ([#23](https://github.com/AuxionCore/PinFlux/issues/23))
  - New installs of 2.4.0+ no longer get pinning, and the tutorial skips it
  - Existing users (updated from <2.4.0, or with a pin list in `storage.sync`) keep it until **2027-01-01**, when `PINNING_SUNSET` hides all pinning UI automatically
  - The popup shows existing users a retirement notice with their pins as links to re-pin natively; pin data is never deleted

### Known Issues
- Dragging a native sidebar chat into the board doesn't work in the 2026 UI (ChatGPT sets `draggable="false"` on its links)
- No delete-chat menu anchor exists in the 2026 UI, so a deleted chat's pin stays until it is unpinned

## [2.3.1] - 2026-10-07

### Fixed
- **Wide Code Blocks Stretching The Conversation**: A response containing a wide code block expanded the whole conversation layout instead of scrolling inside its own block
  - The bookmark content wrapper is a `flex-1` item, which by default refuses to shrink below its content width; added `min-w-0` so it can shrink within the flex row
- **Bookmarks Added To Non-Assistant Turns**: Bookmark discovery now prefers `[data-message-author-role="assistant"] .markdown.prose`, so only ChatGPT replies get bookmark sections
  - Falls back to the unscoped `.markdown.prose` selector if that attribute ever disappears, so a ChatGPT DOM change can't remove bookmarks entirely

Thanks to [@gwindlord](https://github.com/gwindlord) for reporting and fixing both issues in [#8](https://github.com/AuxionCore/PinFlux/pull/8).

## [2.3.0] - 2026-09-10

### Fixed
- **Bookmark Icons Missing After ChatGPT UI Redesign**: ChatGPT redesigned its conversation DOM and bookmark icons no longer appeared next to sections
  - Updated selectors to support the new `<section data-testid="conversation-turn-...">` structure while keeping `<article>` as a fallback
  - Section IDs are still derived from the conversation turn so existing bookmarks keep working
  - Added deduplication guards for ChatGPT's virtualized list (turns unmount/remount on scroll)
- **Bookmark Edit/Delete Buttons Disappearing**: Bookmark names containing `<` characters (e.g. `/apps/<domain>`) broke the item HTML and hid the edit/remove buttons
  - Bookmark names are now HTML-escaped before being rendered into the dropdown

### Enhanced
- **Bookmarks Dropdown Redesign**: Redesigned the bookmarks menu with a clean monochrome style matching ChatGPT's black-and-white interface
  - Card-style bookmark items with a bookmark icon and hover highlight
  - Improved search field, empty states, and action buttons
  - Full dark mode support matching ChatGPT's dark theme

## [2.2.4] - 2026-02-02

### Fixed
- **Bookmarks Dropdown Layout**: Improved bookmarks dropdown handling to prevent layout issues
  - Enhanced dropdown visibility and positioning logic
  - Fixed edge cases where dropdown could cause layout shifts
  - Improved overall stability of bookmarks menu

## [2.2.3] - 2026-01-08

### Fixed
- **Pin Button Duplicates**: Fixed issue where pin/unpin buttons were displayed multiple times in chat options menu
  - Added logic to remove existing pin/unpin buttons before adding new ones
  - Prevents duplicate buttons when reopening chat options menu
  - Improved button initialization and cleanup

## [2.2.2] - 2025-12-28

### Fixed
- **Bookmarks Dropdown Display**: Fixed critical bug where bookmarks dropdown was displayed in a very small area and not opening correctly
  - Changed dropdown positioning from `absolute` to `fixed` for proper modal-like behavior
  - Implemented dynamic positioning calculation that adjusts based on button location
  - Dropdown now intelligently positions below or above button based on available viewport space
  - Added automatic repositioning on scroll and window resize events
  - Enhanced shadow and z-index (9999) for better visibility and layering
  - Ensured dropdown stays within viewport boundaries with 8px margins
  - Added ESC key support for closing the dropdown

## [2.2.2-firefox] - 2025-11-29

### Added
- **Firefox Add-ons Support**: PinFlux is now officially available on Firefox Add-ons store
- **Dual Browser Installation**: Website now features separate install buttons for both Chrome Web Store and Firefox Add-ons

### Enhanced
- **Website Design**: Updated gradient colors to prettier purple tones (#6366f1, #8b5cf6, #a855f7) matching the PinFlux logo
- **Browser Icons**: Added Chrome and Firefox SVG icons to installation buttons for better visual clarity
- **Cross-Browser Description**: Updated meta descriptions to reflect support for both Chrome and Firefox browsers

### Fixed
- **Firefox Manifest Validation**: Resolved Firefox Add-ons validation errors
  - Added proper `gecko.id` (pinflux@auxioncore.com) for Firefox extension identification
  - Implemented `data_collection_permissions` with `required: ["none"]` declaration
  - All Firefox Add-ons validation tests now pass successfully

## [2.2.1] - 2025-11-29

### Enhanced
- **Tutorial Icon**: Replaced trash icon with book icon for better tutorial representation
- **Tutorial Button Logic**: Tutorial "Start Tutorial" button now only appears on ChatGPT website when no pinned chats exist

### Fixed
- **Bookmark Indicator Colors**: Changed to white border with white fill when bookmarks exist, white border without fill when empty
- **PinFlux Board Header**: Removed gray hover background on "PinFlux Board" header to match native ChatGPT list behavior
- **Website Statistics**: Updated to show 4.3★ rating and 3,000+ active users

### Removed
- **Console Logs**: Removed all console.log statements from codebase (233 statements) while preserving console.error and console.warn

## [2.2.0] - 2025-11-19

### Added
- **Interactive Tutorial System**: Comprehensive step-by-step tutorial guiding users through all extension features
  - Pin chats tutorial with three methods: sidebar menu, drag & drop, and keyboard shortcuts
  - Bookmarks tutorial demonstrating message saving and organization
  - Tutorial tooltips with navigation (Next, Previous, Skip, Finish)
  - Smart tutorial state management and auto-start for new users
  - Tutorial cleanup system preventing observer conflicts
- **Drag & Drop Reordering**: Ability to reorder pinned chats within the pinned chats panel
  - Visual drag feedback with custom draggable display
  - Smooth reordering animations
  - Persistent order saving
- **Localization Expansion**: Added full support for Japanese and Korean languages
  - Complete tutorial translations for ja and ko locales
  - All UI strings translated including buttons, tooltips, and messages
- **Projects Feature Support**: Full compatibility with ChatGPT's new "Projects" feature
  - Pin chats functionality works seamlessly in project conversations
  - Bookmarks system fully functional within project chats
- **Collapsible Pinned Panel**: Added expand/collapse functionality for pinned chats panel
  - Consistent with ChatGPT's native sidebar behavior
  - State persistence across sessions
- **Bookmark Indicator**: Visual indicator on bookmarks menu button when bookmarks exist
  - Subtle blue dot notification
  - Real-time updates when adding/removing bookmarks

### Enhanced
- **Tutorial Experience**: 
  - Fixed unpin instructions to correctly reference three-dot menu instead of X button
  - Global step counter showing progress across all features (e.g., 11/15)
  - Automatic progression between tutorial features
  - Debounced unpin detection to prevent false triggers
  - Observer cleanup between steps preventing interference
- **Notification Management**: Tutorial-aware notifications that don't interfere with tutorial flow
- **UI Consistency**: Updated pinned chats panel styling to match ChatGPT's latest design changes
  - Improved spacing and alignment
  - Better visual integration with sidebar

### Fixed
- Tutorial system observer lifecycle management
  - Observers now properly cleaned up between steps
  - Menu observer scoped to correct tutorial step
  - Drag guide cleanup in unpin step
- Tutorial notification conflicts resolved with sessionStorage flags
- Removed duplicate drag_drop tutorial feature
- Improved pinned chats display positioning outside of main chat panel
- Enhanced drag-and-drop visual feedback and reliability

## [2.1.0] - 2025-08-05

### Added
- **Bookmarks System**: Complete bookmarks functionality for saving and organizing important messages
  - Search functionality in bookmarks menu with dynamic filtering
  - Inline editing with save/cancel options for bookmark names
  - Floating input modal for adding and updating bookmark names
  - Navigation menu with toggle functionality
  - Remove bookmark button component
- **Pin Shortcuts**: Pin current chat functionality with keyboard command integration
- **Options Page**: Customizable settings page with shortcut links
- **Storage Management**: Enhanced storage capacity management with bookmark key removal logic
- **UI Improvements**: 
  - Dynamic scrollbar visibility for chat list container
  - Enhanced pin/unpin button styles with hover effects
  - Improved input styling and positioning for rename functionality
  - Updated rename icon size and SVG paths for better clarity

### Enhanced
- **Performance**: Increased DELETE_BATCH_SIZE for improved bookmark key removal efficiency
- **Article Processing**: Enhanced with throttled observer and state management
- **Drag & Drop**: Improved draggable display height matching during drag operations
- **Bookmark Management**: Better initialization with existing button checks and improved error handling
- **Code Quality**: Updated comments across multiple files for better maintainability

### Fixed
- Enhanced button focus visibility and hover styles
- Improved error handling and prevention of repeated bookmark initialization
- Better bookmark button handling with improved container checks
- Updated Chrome store URLs for feedback and rate us links
- Standardized quotation marks in CSS for consistency

## [2.0.2] - 2025-05-26

### Fixed
- Refactored tooltip and notification functions for consistency
- Added feature survey notification messages for user feedback
- Improved onInstalled listener with better error handling

## [2.0.1] - 2025-05-25

### Fixed
- Simplified onInstalled listener and improved error handling in pin command
- Updated Chrome store URLs for feedback and rate us links
- Updated localization strings for clarity and consistency
- Added tooltip functionality for pin shortcut notifications

## [2.0.0] - 2025-05-25

### Added
- **Rename Feature**: Added ability to rename pinned conversations
- **WXT Framework**: Integrated WXT Extension Framework for better development experience
- **Improved Styling**: Enhanced PinFlux board style and UI components

### Fixed
- Fixed issue with PinFlux functionality due to ChatGPT UI changes

## [1.1.4] - 2025-05-17

### Fixed
- Adjusted pin/unpin button styles to match ChatGPT's new design system
- Removed registration of duplicate click events for better performance
- Improved functionality for removing pinned conversations when original chat is deleted
- Added unicodeBidi style to chat title for improved text rendering

## [1.1.3] - 2025-04-29

### Fixed
- Fixed issue with displacement of pinned chats in the side menu

## [1.1.2] - 2025-04-22

### Fixed
- Fixed issue with displacement of pinned chats in the side menu

## [1.1.1] - 2025-04-20

### Fixed
- Fixed issue with displacement of pinned chats in the side menu
- Fixed issue when PinFlux board was shown even when profile ID was not found
- Changed the title of pinned chats to "PinFlux" in the side menu for better branding

## [1.1.0] - 2025-04-08

### Added
- **Drag & Drop**: Added drag and drop functionality for organizing pinned chats
- **Original Chat Search**: Added option to search for original chat from pinned version

### Fixed
- Fixed issue with pin chats storage savings for better data persistence

## [1.0.0] - 2025-03-19

### Added
- **Initial Release**: Added core feature to pin chats in the ChatGPT side menu
