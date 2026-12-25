# Deployment

The site is hosted on GitHub Pages. `.github/workflows/deploy.yml` tests, builds, and publishes it.

## Workflow

| Event | Test and build | Deploy |
| --- | :---: | :---: |
| Pull request | Yes | No |
| Push to `main` | Yes | Yes |
| Manual run | Yes | Yes |

The **test** job runs `npm ci`, the unit tests, and `npm run build` on Node 24. The **deploy** job starts only if that passes. It builds again with the Pages URL and the repository variables, adds `.nojekyll`, and publishes `dist/`.

A new commit cancels an older run for the same pull request. Runs on `main` are not cancelled while in progress.

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions**.

> The deploy job lists the build steps itself instead of calling `npm run build`, because it passes `--base-href`. If you change the build in `package.json`, change the workflow too.

## Domain and base path

The live site is [computer-science.site](https://computer-science.site).

For a project site, use the base path selected by GitHub Pages. For the custom domain, configure the Pages domain and DNS correctly. The workflow reads the Pages URL, sets the matching base href, and generates canonical URLs and the sitemap. `scripts/site-origin.mjs` changes an `http://` Pages URL to `https://`, so search engines only see secure URLs.

| Variable | Set by | Effect |
| --- | --- | --- |
| `SITE_ORIGIN` | Workflow, from the Pages settings | Origin for canonical URLs, the sitemap, and `robots.txt` |
| `BASE_HREF` | Workflow, from the Pages settings | Passed to `ng build --base-href` |

The `CNAME` file at the repository root gives the scripts a default origin when `SITE_ORIGIN` is not set, as in a local build. It is not copied into `dist/`, so set the custom domain in the Pages settings.

## Optional analytics and advertising

Analytics and advertising are disabled by default. The site does not load the configured analytics or AdSense scripts until a visitor chooses to allow optional services. Configure only genuine IDs from accounts you control, using GitHub **Settings → Secrets and variables → Actions → Variables**:

| Variable | Value |
| --- | --- |
| `GA_MEASUREMENT_ID` | Google Analytics web stream ID, such as `G-...` |
| `ADSENSE_PUBLISHER_ID` | The publisher ID supplied by your AdSense account, in `ca-pub-0000000000000000` format |
| `ADSENSE_IN_ARTICLE_SLOT` | The numeric in-article ad-unit ID generated in the approved AdSense account |
| `ADSENSE_LESSON_END_SLOT` | Ad-unit ID shown after a lesson, above the previous and next links |
| `ADSENSE_SECTION_END_SLOT` | Ad-unit ID shown under a subject's lesson list |
| `GOOGLE_SITE_VERIFICATION` | The `content` code from the Search Console HTML tag |
| `BING_SITE_VERIFICATION` | The `content` code from the Bing Webmaster Tools HTML tag |
| `SUPPORT_URL` | A live public HTTPS creator-support or donation page |
| `DIGITAL_PRODUCTS_URL` | A live HTTPS storefront for original downloadable materials |
| `NEWSLETTER_URL` | A live HTTPS signup page with an appropriate privacy notice |

The values are public browser configuration, not secrets. Do not put API keys, private payment tokens, or email-provider secrets in browser code or these public build variables.

`scripts/configure-site.mjs` checks each value's format and treats an invalid value as empty. Its log line `site integrations: …` shows what was enabled. Run the workflow again after changing a variable, because values are fixed at build time.

### AdSense activation sequence

1. Improve the content and navigation, and apply for AdSense in the account that owns the site.
2. After the account supplies a genuine publisher ID, configure `ADSENSE_PUBLISHER_ID`. The build adds Google's publisher verification meta tag to `dist/index.html` and writes the matching authorized seller line to `dist/ads.txt`.
3. After approval, create ad units and configure one or more of the `ADSENSE_*_SLOT` variables. Each placement stays empty until its own ID is set. Ads remain disabled unless both publisher and slot IDs are valid and the visitor allows optional services.
4. Inspect `https://computer-science.site/ads.txt` and the homepage source after deploying. The build audit checks that the generated seller record and verification tag match the configured publisher ID.
5. Complete Google's current privacy and consent requirements before enabling advertising for the regions you serve.

Never use a placeholder publisher ID or ad-unit ID. Leave the variables empty until the real account values exist. The site cannot request AdSense approval, configure account-side settings, or guarantee acceptance automatically.

### Consent requirements

The site's built-in banner is a basic first-party choice control. It is not a Google-certified CMP and does not create IAB TCF signals. Google requires a certified CMP integrated with the TCF when serving personalized ads to visitors in the EEA, UK, and Switzerland. Review Google's [publisher CMP requirements](https://support.google.com/adsense/answer/13554116). Do not treat passing the build as AdSense approval or legal compliance.

## Reader support and sponsorships

The `/support` page explains reader support, the kinds of educational sponsorships considered, and how to contact the maintainer. No donation flow or paid sponsorship inventory is represented as active until a real destination or campaign is configured.

- **Reader support:** configure `SUPPORT_URL` only after an account and destination are active.
- **Sponsorship inquiry:** the page links to email. There are no invented visitor, reach, or impression claims. Use actual privacy-respecting analytics and current Search Console data when preparing a media kit.
- **Sponsored work:** label paid placements near the content, preserve editorial independence, and do not sell favourable technical conclusions.
- **Digital products and newsletter:** set the URLs only after the storefront or signup page is live.

Use the [sponsorship media kit](sponsorship-media-kit.md) as an internal template. Fill in verified figures before sending it to any prospective sponsor. See the [monetization plan](monetization-plan.md) for the wider roadmap and policy checklist.

## Before and after a deploy

Run the full unit tests and build before merging. A green build validates the generated site structure. It does not validate the live domain's DNS, AdSense approval, CMP certification, audience metrics, payment links, or the sponsorship sales process.

After a deploy, open the home page, one topic page directly by URL, `/sitemap.xml`, `/llms.txt`, and `/robots.txt`.
