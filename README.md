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
- `feature-pages.js` - Shared navigation, article reading controls, and homepage screenshot selector
- Feature directories such as `panic-attack-app/` - Static, indexable feature landing pages
- `analytics.js` - Website privacy preferences and disabled minimal event contract
- `assets/` - App Store listing crops and optimized captures from the app simulator
- `CNAME` - Custom domain configuration

The homepage App Store rating is a manually maintained US snapshot. Check
`https://itunes.apple.com/lookup?id=6759459982&country=us`, then update the
score and decorative stars in the `social-proof` section of `index.html`.
Keep the verified score and count in the same file's `aggregateRating`
JSON-LD up to date. The homepage strip omits the count and verification date.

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
launch. No Apple Watch screenshot was supplied; the Watch section uses
original abstract artwork rather than a fabricated device capture.

The checked-out iOS Release source contains 11 active guided meditation
sessions and five additional sessions marked pending/not exposed in the UI.
The site therefore describes a guided meditation library without publishing a
count. Resolve this against the exact App Store build before claiming the
provided inventory count of 16. The source worktree is modified and its
version/build identity has not been matched to the published binary.

The website shows the owner-confirmed U.S. subscription prices of $6.99 monthly
and $49.99 billed annually, corroborated by the public U.S. App Store listing
on December 27, 2026. The annual price is approximately $4.17 per month and about
40% less than twelve monthly payments. Actual prices vary by storefront; the
app fetches localized prices through StoreKit. No subscription configuration
was modified. Reverify current pricing and billing intervals before any
future price or savings-claim changes.

### Website analytics release hold

This website review branch disables Google Analytics entirely. The privacy
preferences component stores only an analytics Accept/Decline choice on-device.
No Google tag or transport is included; existing first-party GA cookies are
expired where accessible. A hard-coded release gate is false and the transport
is absent, so neither acceptance nor a URL parameter can turn measurement on.
The candidate download-event contract is the single fixed
`app_store_download_click` name, with no fields or identifiers. It has no
production sender. Existing App Store campaign links are unchanged, and
Search Console and Apple's campaign reporting can continue independently.

Before any activation, review Google policies for health-sensitive services,
the site's consent obligations, enhanced measurement and automatic events,
Google Signals, ad-personalization/data sharing, retention, and any unavoidable
provider metadata. Do not enable Google Analytics just because the visitor
chooses Accept. Any new transport needs a separate code review, isolated
network tests, an accurate privacy notice, and a new consent schema/version
so the old acceptance cannot authorize different collection.
Test the isolated controller with `node --test tests/website-privacy.test.js`.

## To Do Before Launch

- [ ] Match the App Store's shipped build number to a clean Release source/Archive; the public version is 1.2, while committed `HEAD` and the modified worktree differ.
- [x] Website U.S. pricing: owner confirmed $6.99 monthly and $49.99 billed yearly, corroborated by the public U.S. App Store listing December 27, 2026; prices vary by storefront. Reverify before future changes.
- [ ] Resolve the 11 active versus 16 claimed guided meditation count against the shipped binary.
- [ ] Verify simulator screenshots against the shipped build and provide a genuine Apple Watch screenshot if one is desired.
- [ ] Verify the shipped app's CloudKit sync and delete-data behavior; the currently reviewed deletion action does not guarantee removal of existing CloudKit records.
- [ ] Have qualified clinical reviewers assess health-related article and app copy; do not describe the content as medically reviewed without that review.
- [ ] Have qualified counsel review the Privacy Policy and Terms, especially deletion disclosures, analytics/consent, jurisdictional rights, and subscription language.
- [ ] Verify the homepage App Store score and refresh the score and count in its JSON-LD.
- [ ] Review GA4 consent, retention, enhanced measurement, and outbound-click event behavior in the live property.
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
