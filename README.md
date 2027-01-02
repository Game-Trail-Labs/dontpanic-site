# Don't Panic Website

Landing page, privacy policy, terms of service, and support for the Don't Panic iOS app.

## Setup

### 1. Create a New GitHub Repository

```bash
cd dontpanic-site
git init
git add .
git commit -m "Initial commit - landing page, privacy, terms, support"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/dontpanic-site.git
git push -u origin main
```

### 2. Enable GitHub Pages

1. Go to your repository on GitHub
2. Click **Settings** → **Pages**
3. Under "Source," select **Deploy from a branch**
4. Select **main** branch and **/ (root)**
5. Click **Save**

Your site will be live at: `https://Game-Trail-Labs.github.io/dontpanic-site`

### 3. Add Custom Domain (Optional)

#### Configure GitHub
1. In Settings → Pages → Custom domain
2. Enter `dont-panic-app.com`
3. Check "Enforce HTTPS"

#### Configure DNS (at your registrar)
Add these DNS records:

**A Records** (for apex domain `dont-panic-app.com`):
```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

**CNAME Record** (for `www.dont-panic-app.com`):
```
Game-Trail-Labs.github.io
```

DNS changes can take up to 48 hours to propagate.

## Files

- `index.html` - Main landing page
- `privacy.html` - Privacy Policy
- `terms.html` - Terms of Service
- `support.html` - Support center with FAQ
- `style.css` - Shared styling
- `homepage.css` - Homepage-specific layout and responsive styles
- `feature-pages.css` - Feature landing page styles
- `watch.css` - CSS Apple Watch frames and coastal landscape treatment (homepage Watch section and final CTA, `/apple-watch/`)
- `feature-pages.js` - Shared navigation, article reading controls, and homepage screenshot selector
- Feature directories such as `panic-attack-app/` - Static, indexable feature landing pages
- `analytics.js` - Legacy first-party analytics cookie and obsolete preference cleanup only
- `assets/` - App Store listing crops and optimized captures from the app simulator
- `CNAME` - Custom domain configuration

The homepage App Store rating and review count are refreshed daily from
`https://itunes.apple.com/lookup?id=6759459982&country=us` by the
`Update App Store rating` GitHub Actions workflow, which runs
`scripts/update-app-store-rating.js`, commits `index.html` only when the
values change, and requests a Pages build. The script rewrites the
`app-store-rating` marker block in the `social-proof` section and the
`aggregateRating` JSON-LD together, and makes no changes if Apple's response
is missing or implausible. Run it locally with
`node scripts/update-app-store-rating.js`, or trigger the workflow manually.

All 17 public pages use the layout and design tokens in `style.css`. Keep the
static navigation and footer consistent across templates. The Latin variable
Plus Jakarta Sans font is self-hosted under the [SIL Open Font License](assets/plus-jakarta-sans-OFL.txt).
Use Apple's [official badge](https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg)
unchanged. For raw simulator images use the `device` picture frame with a
640px WebP source and original JPEG fallback. The homepage also offers
448px WebP variants for smaller displays. Listing images with existing
hardware frames must not receive a second bezel.
The website includes user-provided simulator screenshots catalogued as app
version 1.2. The supplied source identifies the 7-Day Panic Recovery Starter,
the 14-Day Sleep Anxiety Program, and the 30-Day CBT Foundation Course. Confirm
that these screens and feature claims match the exact production build before
launch. The v1.3 program titles and the 22/42/91 activity counts were checked
against the release worktree; the visible Guided Recovery images show matching
titles/counts. The original unreferenced `assets/cbt-lessons.jpg` shows an old
50-lesson interface and is not linked from any rendered page; do not reuse it
for v1.3. Replace it with authorized final-build imagery or remove it separately
if desired.

Apple Watch screenshots (46mm, 416×496) live unmodified in `assets/watch/` and
are framed by the CSS graphite case in `watch.css`; never resize, crop or edit
the screenshot files themselves. The coastal landscape is exported to
`assets/coastal/coastal-landscape-{800,1400,2172}.webp` (WebP quality 72,
Lanczos resize from the 2172×724 original) and always sits under a sapphire
overlay so text stays on a dark background.

For version 1.3, the owner-confirmed active library contains 11 guided audio
meditations (not 16). Version 1.3 copy also reflects 3 Guided Recovery programs
with 155 activities, 25 anxiety situations (Public Speaking free, 24 Premium),
52 CBT-inspired lessons, 10 breathing exercises, 19 grounding techniques, 5
Premium guided journal templates, 250 affirmations, 25 panic facts, 463 trivia
questions and 4 games. Match the final signed 1.3 build and screenshots before
public release; the older GitHub app main and 1.2 screenshots are not proof of
the final distribution binary.

The website shows the owner-confirmed U.S. subscription prices of $6.99 monthly
and $49.99 billed annually, corroborated by the public U.S. App Store listing
on December 27, 2026. The annual price is approximately $4.17 per month and about
40% less than twelve monthly payments. Actual prices vary by storefront; the
app fetches localized prices through StoreKit. No subscription configuration
was modified. Reverify current pricing and billing intervals before any
future price or savings-claim changes.

### Website analytics disabled

Google Analytics and website analytics collection are disabled. The former
Google tag and click measurement are removed; there is no Google script
loader, network transport, event contract, tracking cookie, analytics choice,
or consent banner. The old script filename is retained and cache-busted only
to expire accessible legacy first-party Google Analytics cookies and remove
the obsolete local analytics preference, without touching unrelated browser
state. This cannot delete inaccessible cookies or previously collected data
at the provider. Old open tabs running the former site need to reload.

The existing App Store campaign links are unchanged; Search Console and
Apple's campaign reporting remain independent of website analytics. No
production GA4 property settings or historical data were changed.

Run the privacy cleanup, no-transmission and App Store rating tests with
`node --test tests/*.test.js`. Do not reintroduce website
analytics without separate owner approval, provider-policy and privacy review,
new code/security review and isolated validation.

## To Do Before Launch

- [ ] Match the App Store's shipped build number to a clean Release source/Archive; the public version is 1.2, while committed `HEAD` and the modified worktree differ.
- [x] Website U.S. pricing: owner confirmed $6.99 monthly and $49.99 billed yearly, corroborated by the public U.S. App Store listing December 27, 2026; prices vary by storefront. Reverify before future changes.
- [ ] Reconfirm the owner-supplied active v1.3 inventory and tier counts against the signed TestFlight and production build.
- [ ] Verify iPhone simulator and Apple Watch screenshots against the shipped build.
- [ ] Verify the shipped v1.3 opt-in private iCloud sync and multi-device deletion behavior (including offline pending/retry, older-version re-upload risk, and unsynchronized local copies). CloudKit Production schema is deployed and matches Development; runtime TestFlight validation is still required.
- [ ] Have qualified clinical reviewers assess health-related article and app copy; do not describe the content as medically reviewed without that review.
- [ ] Have the owner and qualified counsel review the v1.3 Privacy Policy and Terms, particularly optional sync/deletion, locally generated covers, optional feedback emails, legacy access, introductory trial eligibility and renewal. Confirm the effective date at publication.
- [ ] Verify the homepage App Store score and refresh the score and count in its JSON-LD.
- [x] Website analytics disabled; former GA4 tag/event removed. No GA4 property settings or historical data changed.
- [ ] Recheck public social account URLs and any links that require Search Console or App Store Connect access.

## Customization

### App Store Campaign Link
Preserve the campaign parameters on every download CTA:
`https://apps.apple.com/app/apple-store/id6759459982?pt=128463980&ct=website&mt=8`

Support contact used throughout the site: `support@dont-panic-app.com`.

### Update Screenshots
Replace the images in `assets/` with verified current app screenshots when they
become available, and update the accompanying alt text in `index.html`.

## Domain Recommendations

Good domains to check availability:
- dont-panic-app.com ✓
- dontpanic.app
- getdontpanic.com
- trydontpanic.com

Registrar recommendations:
- **Cloudflare** (~$9/year) - includes free CDN, SSL, email forwarding
- **Namecheap** (~$10/year) - budget friendly
- **Google Domains** (~$12/year) - simple UI

## Version 1.3 website release gate

This branch is preparation only. Do not merge or deploy until the distribution-signed
1.3 release is available, both intended Apple-managed 14-day introductory offers
are configured/available in the relevant storefronts and the actual entitlement,
legacy-access, cancellation, renewal and CloudKit deletion scenarios have passed
TestFlight/manual validation. Apple manages eligibility once per subscription group;
the offer is optional, availability/eligibility is not guaranteed, and the selected
subscription renews unless canceled. Product/storefront offers cannot be restricted
to an app version; coordinate timing with App Store Connect. Preserve free tools
indefinitely and existing complimentary access through its original expiration.

The legal pages are draft revisions for owner and legal review, effective with
version 1.3; update their effective/last-updated dates at publication if needed.
No account settings, Apple offers, App Store metadata, CloudKit or app code are
changed by this website branch. The live site remains on the current production
branch until separately approved.
