# Neon Managed Better Auth + Resend Examples

Send [Neon Managed Better Auth](https://neon.com/docs/auth/overview) emails with [Resend](https://resend.com) and [React Email](https://react.email), using a Next.js 16 webhook handler.

When you subscribe to the `send.otp` and `send.magic_link` webhook events, Managed Better Auth stops sending its built-in emails and calls your webhook instead. This app verifies the webhook signature and sends the code or link with your own templates.

## Prerequisites

- Node.js 22+ (LTS) and pnpm
- A Neon project with Managed Better Auth enabled
- A [Resend API key](https://resend.com/api-keys) and a [verified domain](https://resend.com/domains)

## Setup

```bash
pnpm install
cp .env.example .env
# Edit .env with your Resend API key, sender, and Neon Auth URL
```

| Variable             | Description                                                                                  |
| -------------------- | -------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`     | Your Resend API key                                                                          |
| `EMAIL_FROM`         | Sender on your verified domain, e.g. `Acme <no-reply@auth.example.com>`                      |
| `NEON_AUTH_BASE_URL` | Auth URL from the Neon Console (**Settings** > **Better Auth** > **Project Info**), used to fetch the JWKS |

### Use a sending subdomain

Send auth emails from a subdomain such as `auth.example.com` instead of your root domain. It keeps the reputation of sign-in emails separate from your other email. Add `auth.example.com` as a domain in [Resend](https://resend.com/domains), add its DNS records, and set `EMAIL_FROM` to an address on it.

## Run

```bash
pnpm dev
```

Managed Better Auth only delivers webhooks to public HTTPS URLs, so expose the app with a tunnel when testing locally:

```bash
ngrok http 3000
```

Preview the email templates:

```bash
pnpm email:dev
```

## Subscribe to the webhook events

In the [Neon Console](https://console.neon.tech), go to **Settings** > **Better Auth** > **Webhooks**:

1. Enable webhook delivery.
2. Set the **Webhook URL** to `https://<your-app>/api/auth-webhook` (your ngrok URL when testing locally).
3. Select the `send.otp` and `send.magic_link` events.
4. Save.

Or use the Neon CLI:

```bash
neon neon-auth config webhook update --enabled \
  --url https://<your-app>/api/auth-webhook \
  --enabled-events send.otp send.magic_link
```

Then sign in with an email code or magic link, or request a password reset, from your app. The email arrives from your Resend domain.

## API Endpoints

- `POST /api/auth-webhook` - Receive Managed Better Auth webhook events

The handler verifies the Ed25519 signature on the raw body before parsing it, rejects timestamps older than 5 minutes, and sends one of these templates:

| Event             | Type                                                | Template                   |
| ----------------- | --------------------------------------------------- | -------------------------- |
| `send.otp`        | `sign-in`, `email-verification`, `forget-password`  | `emails/sign-in-code.tsx`  |
| `send.magic_link` | `sign-in`                                           | `emails/magic-link.tsx`    |
| `send.magic_link` | `email-verification`                                | `emails/verification.tsx`  |
| `send.magic_link` | `forget-password`                                   | `emails/password-reset.tsx`|

It uses the webhook's `event_id` as the Resend idempotency key, so Neon's retries don't send duplicates. Other events return `200` and are ignored. An invalid signature returns `401`, and a failed send returns `502` so Neon retries.

## Simpler alternative: Custom SMTP

If you only need emails to come from your own domain and don't need custom templates, skip the webhook and point Managed Better Auth at Resend's SMTP server. Neon keeps sending its default templates, through Resend.

In the Neon Console, go to **Settings** > **Better Auth**, select **Custom SMTP provider**, and enter:

| Field        | Value                                   |
| ------------ | --------------------------------------- |
| Host         | `smtp.resend.com`                       |
| Port         | `465`                                   |
| Username     | `resend`                                |
| Password     | Your Resend API key                     |
| Sender email | An address on your verified domain, e.g. `no-reply@auth.example.com` |
| Sender name  | Your app name                           |

## Resources

- [Customizing Managed Better Auth with Webhooks (Next.js)](https://neon.com/guides/neon-auth-webhooks-nextjs)
- [Customize emails](https://neon.com/docs/auth/guides/customize-emails)
- [Managed Better Auth webhooks reference](https://neon.com/docs/auth/guides/webhooks)
- [Resend SMTP](https://resend.com/docs/send-with-smtp)
- [React Email](https://react.email)

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
