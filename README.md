# Tilawatify

A five-page, responsive promotional website built with React, TypeScript, Vite, Tailwind CSS, Motion, and React Router.

## Development

- `npm install`
- `npm run dev`
- `npm run build`
- `npx tsc --noEmit`

## Browser Checks

With the Vite development server running on port 5173:

`npx playwright test tests/site.spec.ts --timeout=90000 --reporter=line`

The sixteen checks cover all five routes, direct APK links, responsive layouts, reciter filtering and saved voices, accessible modal controls, feature demos, the Pro plan flow (hidden until requested, discount code, buyer-only unlock), free-tier seek locking, live download counter behaviour including its offline fallback, installation information, real audio playback, network-error handling, and reduced-motion support.

## Download counter

Every Download button counts clicks into a single permanent, link-independent counter key (`abacus.jasoncameron.dev/get|hit/tilawatify-app/website-downloads`), so the total survives APK URL changes and browser sessions. A `localStorage` mirror keeps the number alive and keeps counting this device if the endpoint is unreachable; the displayed value is the max of the two. The number shown is real and starts at zero — seed it on the service only through real user clicks.

## Tilawatify Pro

The Pro page keeps the plan offer hidden until the visitor taps **View Pro Plan** (nothing about the offer or codes renders before that). The plan view shows **500 per month** with **audio downloads included**, a working redeem input, and the public 10% off code `Tilawatify10` (applies immediately, persists, and re-prices the plan to 450 per month). Buyer-only redeem codes unlock Pro on the device instantly (seeking, scrub, rewind, the `PRO` badge on navbar). Unlock and discount state persist in `localStorage` under `tilawatify:pro`. The buyer-only code is never rendered, hinted at, or prefilled anywhere in the UI; it exists only inside the application logic.

Free listeners cannot seek or scrub the player — attempting it opens an upgrade prompt quoting the monthly plan. Pro entitlement lives in the Android app under Profile → Tilawatify Pro.

## Assets

- The exact mosque-and-wave logo, atmospheric app artwork, and original Mishary portrait were extracted from the official Tilawatify v1.0.0 APK. The unmodified logo is preserved at `public/images/tilawatify-logo.png`; its transparent-background derivative is used on the website. Other reciter portraits are from their verified Assabile profiles and are self-hosted in `public/images/reciters`.
- The attached home-screen reference was visible in the brief, but its original image file was not available in the project. `public/images/tilawatify-home.png` is a static reconstruction from that reference using the app's original artwork. Replace that file with the original screenshot to meet the exact-image requirement without changing any code. The editable reference is `public/images/tilawatify-home.svg`.
- Fonts are self-hosted in `public/fonts`.
- Web recitation previews use the documented MP3Quran.net CDN. They need an internet connection and begin only after the visitor presses play.
- Android 7.0+ compatibility and the file checksum were checked against the published APK. Every download CTA uses the exact v1.0.0 GitHub release URL supplied in the brief.

## Deployment

Deploy the `dist` directory to a static host. Configure the host to serve `index.html` for application routes such as `/features`, `/reciters`, `/pro`, and `/download`. A Netlify-compatible fallback is included in `public/_redirects`.

The Hifz, offline, playlist, and theme controls on the Features page are explicitly labeled website demos. Pro codes are redeemed inside the Android app, not on the website. Saved reciter preferences stay in the visitor's browser.
