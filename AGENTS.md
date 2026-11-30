# AGENTS.md

## What this is
Multi-user port of a single-file offline app ("ReY Events Manager"). The UI must stay visually and functionally identical to the original. The original file is kept at `.netlify/assets/6ac297f24a9bad50a9301c49/ReYEvents-Manager.html` for reference.

## Layout
- `index.html`: HTML shell and all CSS (copied from the original, plus a few extra styles under `/* online accounts / admin */`).
- `public/app.js`: the whole app, a classic (non-module) IIFE using ES5-style code and string-built HTML. Inline `onclick` handlers call functions exported on `window` at the bottom of the file. Keep that style.
- `public/vendor/xlsx.full.min.js`: SheetJS for the Excel export/import.
- `public/__forms.html`: static skeleton so Netlify detects the `admin-requests` form.
- `src/auth.ts`: the only bundled module. It exposes `window.ReyAuth` (Identity email-link callbacks, session hydrate/refresh, sign-out). `app.js` waits for the `reyauth-ready` event.
- `netlify/functions/`: `auth` (signup/login/logout/recover/help), `me`, `data` (workspace GET/PUT), `account` (change password), `admin` (users + requests).
- `lib/server.ts`: shared server helpers (`getSession`, `ensureProfile`, `ADMIN_EMAIL`).
- `public/pw-toggle.js`: adds Show/Hide buttons to every password field (watches the DOM, since screens are string-built).
- `public/theme.js`: appearance = mode (Auto/Light/Dark → `data-theme="light|dark"`) + colour (`data-accent`: purple, emerald, ocean, saffron, rose, graphite, or `custom` = any colour from the picker; theme.js works out readable `--primary`/`--primary-soft`/`--primary-ink` shades for light and dark and sets them inline), set from **Quick actions → Appearance**. Kept on the device and saved with the account in `DB.settings.ui` (not while an admin is viewing someone else's workspace). Older pastel theme choices are mapped to light + nearest colour.
- **Frame (same pattern as the Vithai app):** side menu `#side` (grouped nav built by `renderSideNav`, this-month card `renderSideMonth`, user + sign out). On ≥1024px it's a rail that collapses to icons (`.collapsed`, remembered in localStorage) and the bottom tab bar is hidden; below that it's a drawer (`.nav-open`) and the tab bar stays. Top bar: Menu, title (tap → Home), search, ⚡ Quick actions (`openQuickActions`, `.tools-open`), health pill, avatar. `openSheet` closes the drawers. Safe-area insets are applied to the top bar, side menu, panel, sheets and auth screen.
- **Admin all-users backup:** `GET /api/admin/backup` returns `{kind:'djevents-all-users-backup', users:[{profile, workspace:{version, updatedAt, data}}], helpRequests}`. The client offers it as .json (complete) or .xlsx (readable summary). Restoring a .json all-users file restores the account whose workspace is open.
- `public/manifest.webmanifest`, `public/icons/`, `public/sw.js`: installable app (Add to Home Screen) and offline viewing. The service worker never caches `/api/*` or `/.netlify/*`.
- `db/schema.ts`: Drizzle schema. Migrations go in `netlify/database/migrations/`.

## Key decisions
- **Expenses** live in `DB.expenses` ({id, type, amount, date, bookingId|null, note}); types in `DB.settings.expenseTypes`. Profit = active-booking revenue − all expenses; per-event profit subtracts only that booking's expenses.
- **Inquiry → booking is driven by money.** A booking record only counts as a booking (`isLiveBooking`: not cancelled and `paidSoFarAll(b) > 0`) once a payment is recorded. Converting with no advance saves a "quote" (booking record with no payments) and the inquiry stays in Inquiries. Deleting every payment sends it back. `syncInquiryStatus`/`afterPaymentChange` keep `inquiry.status` ('converted' = booked) in step; `migrateData` runs it on load. Revenue, health, payback, conflicts and profit all use `liveBookings()`.
- **Money per booking:** `bookingNet(b)` = totalAmount − `discounts[]`; `balanceDue` uses it. Costs come only from Expenses (`bookingCosts(b)`). Resources carry no money (a money in/out option was tried and removed at the owner's request; `migrateData` strips `flow`/`amount`/`allocCharges`). All lists sort by event date ascending (`byDateAsc`, `byEventDateAsc`; expenses by their event's date).
- **Allocation** is multi-select: `equipmentResourceIds[]`, `transportResourceIds[]`, `extraResourceIds[]`, plus free text in `allocCustom.{equipment,transport,other}` for "Other". The old single `equipmentResourceId`/`transportResourceId` are migrated away.
- **Client name from contacts:** `clientNameFieldHtml`/`wireContactPicker` (inquiry form `f…`, booking edit `be…`) add a "From contacts" button only where the Contact Picker API exists (Chrome on Android); it fills name, phone, alternate phone and email, all still editable. On iPhone (no picker in Safari) a hint points to the keyboard's AutoFill → Contacts.
- **Refresh:** only `.view` scrolls (the page doesn't), so the browser's pull-to-refresh can't fire and installed iPhone apps have none. `wirePullToRefresh` adds it on every `.view` (indicator `#ptr`); `refreshNow()` flushes pending saves, reloads the workspace and redraws. Also in Quick actions, and run quietly when the app comes back to the foreground after 60s+.
- **Locations:** `LOCATION_LIST` (from the owner's Location_List.xlsx) drives the type-ahead picker (`locationPickerHtml`/`wireLocationPicker`/`readLocationPicker`); records store `location`, `area` and `partyHall`. "Other" = free text for both.
- **Payments** carry `isAdvance`; `b.advanceAmount/advanceDate` are derived from the advance payment.
- **Calendar**: `DB.settings.calendar` {method: google | google-classic | ics, account, timezone, defaultDurationHrs}. Booking times are wall-clock in that timezone and converted to UTC (`zonedTimeToDate`) for links/.ics. All add-to-calendar buttons go through `calButton`/`openCalendarEvent`.
- **One JSON document per user** (`workspaces.data`) holds the same `DB` object the original app kept in localStorage. `saveData()` keeps its old name and call sites but now debounces a PUT to `/api/data`. Writes carry `version`. On a mismatch the server returns 409 with the latest copy, and the client swaps it in.
- **Login is by username or email.** The server maps username → email and calls Identity `login()`, which sets the `nf_jwt` cookie. Functions read it with `getUser()`.
- **Admin** = profile with `role='admin'`. It is assigned automatically to the email in `ADMIN_EMAIL` (default `dj.events.mgr.1980@gmail.com`). Email confirmation must stay ON in Identity settings so nobody else can claim that address.
- **Approval:** new profiles start as `pending`. `/api/data` rejects anyone who isn't `active` (admins are exempt).
- Admins open another user's workspace via `/api/data?user=<id>`. The client tracks this in `VIEW_USER` and shows a banner.
- The original "Export full app (.html)" feature was removed because an offline copy doesn't work with server-side accounts.

## Deploys are manual
Every commit pushed to GitHub must include `[skip netlify]` in its message so Netlify doesn't build automatically (to save build credits). The owner deploys manually from Netlify → Deploys → Trigger deploy. Link this repo to the EXISTING dj-events Netlify project (it holds the Identity users and Netlify Database); never create a new project from it.
