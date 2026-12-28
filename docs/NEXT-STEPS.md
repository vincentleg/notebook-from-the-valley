# Next steps

State on December 28, 2026: 82 articles, 77 photographic covers and 5 contour plates. The photographic edition is ready on this computer and has not been published.

## Waiting for Vincent

1. **Validation of the covers**, from the before and after page, then the push. A push to `main` is public at once.
2. **Indexing.** The whole site still says `noindex`. Search engines will list nothing until `PUBLIC_SITE_ENV=production` is set.
3. **His own photographs.** Several covers show the right place on another day, and their captions say so (OpenAI evening, World Cup, Spartan races, Thanksgiving, Disney museum). A picture of his would be better than any archive.

## Still open

1. **Small masters.** A few archive photographs have no larger original. They are used inside articles, never across the full screen.
2. **Real devices.** Safari was tested through WebKit on a computer, not on an iPhone.
3. **External links.** About twenty sites refuse automated checks; open those by hand.
4. **Front page weight.** The HTML holds five maps and weighs 77 KB compressed. Moving the lower maps out of the page would help slow phones.

## After the corrections of December 28, evening

- Open the contact form: two variables in Vercel, see `CONTACT.md`. After the deployment, check that `/api/contact/` answers.
- Points for the author to confirm: end of `EDITORIAL-CHANGES.md`.
