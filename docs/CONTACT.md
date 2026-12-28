# Contact form

`/contact/` is a static page. `api/contact.mjs` is a Vercel function that relays one message by email and stores nothing. No package was added.

## State

**Closed until two variables exist in the Vercel project.** The portfolio has no form and no mail service, so there was nothing to reuse. While closed, the page says so, offers to copy the message for LinkedIn, and never announces a sending.

## Opening it, free of charge

1. Create a free Resend account with the address that must receive the messages. Free plan, read on December 28, 2026: 100 emails a day.
2. Create an API key limited to sending.
3. In Vercel, project settings, environment variables, Production: `RESEND_API_KEY` (marked sensitive) and `CONTACT_TO`, the address of that same account. Redeploy.
4. Send one message from the page and check that it arrives, spam folder included.

Without a verified domain Resend sends from `onboarding@resend.dev`, and only to the account's own address. That is all this form needs, and DNS stays untouched. `CONTACT_FROM` is for later.

## What protects it

- The key and the inbox live in the environment. No answer, page or log contains them.
- The server checks every field again. Subject and names lose their line breaks, so no header can be injected. Text only.
- A hidden field, a signed token that is valid from 3 seconds to 6 hours, the same origin, 32 KB at most, five links at most.
- Three messages per visitor in ten minutes and forty per instance. These counts live in memory, so they are best effort; the provider's daily limit is the ceiling.
- `sent: true` is returned only if the provider gives back a message id. Otherwise the text stays in the form.

Tests: `tests/unit/contact.test.mjs`, `tests/e2e/profile.spec.ts`. Locally, `npm run preview` runs the same function.
