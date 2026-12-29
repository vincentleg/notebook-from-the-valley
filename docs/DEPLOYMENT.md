# Deployment

## Now

The official domain https://notebookfromthevalley.com is served by the Vercel project `notebook-from-the-valley` (Hobby). A push to `main` deploys it within a few minutes. `vercel deploy` makes a separate preview behind a Vercel login.

**Indexing, since December 29, 2026.** `PUBLIC_SITE_ENV=production` is set in Vercel for the Production scope only, so the domain says `index, follow`. Previews do not have the variable and say `noindex`; every `*.vercel.app` host also sends `X-Robots-Tag: noindex`. The address `notebook-from-the-valley.vercel.app` redirects to the domain, so that the site has one address. To close the site to search engines again, remove the variable and redeploy.

After a deployment that adds or changes pages, `node scripts/indexnow.mjs /new-page/` tells Bing and the other IndexNow engines.

The sections below describe the move from WordPress and are kept as a record.

## Before the switch

1. Approve About, the editorial policy and the open points in `EDITORIAL-CHANGES.md`.
2. Full backup from Hostinger, plus a WXR export. Keep both in `private/`.
3. Record the DNS zone in the Hostinger panel. Public records seen on 27 December 2026: A 77.37.50.45 and 193.58.105.211, two AAAA, nameservers `helios` and `aster.dns-parking.com`, `www` as a CNAME to Hostinger's CDN. **No MX and no TXT record: the domain has no e-mail service.** Confirm in the panel.
4. Lower the TTL of A, AAAA and `www` to 300 seconds a day ahead.
5. Verify the site in Google Search Console and export its current performance.
6. Check whether the Vercel plan fits: Hobby is for non-commercial use.

## Switch (only with Vincent's explicit approval)

1. Set `PUBLIC_SITE_ENV=production` for Production in Vercel, redeploy, and check that `/` says `index, follow`.
2. Add `notebookfromthevalley.com` and `www` to the project, `www` redirecting to the bare domain.
3. Change A and `www` to the values Vercel shows. Remove both AAAA records, or part of the visitors will keep reaching Hostinger.
4. Run the tests with `BASE_URL=https://notebookfromthevalley.com`.
5. Submit `/sitemap-index.xml` in Search Console.

## Going back

Restore the recorded A, AAAA and `www` values. With a 300-second TTL this takes minutes. Keep Hostinger active for at least 60 days.

## Watch

Days 1, 3, 7, 14, 30: 404s in Vercel, Search Console coverage, the 26 addresses, the feed, the certificate.

## Restoring the project

Clone, `nvm use`, `npm install`, `npm run build`. The repository holds everything the site needs. Only `private/` and `drafts/` exist nowhere else: back them up.
