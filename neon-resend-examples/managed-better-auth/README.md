# Neon Managed Better Auth + Resend Examples

Send [Neon Managed Better Auth](https://neon.com/docs/auth/overview) emails with [Resend](https://resend.com) and [React Email](https://react.email) from a Next.js webhook.

When you subscribe to the `send.otp` and `send.magic_link` webhook events, Managed Better Auth skips its default emails and calls this webhook instead. The webhook verifies the signature and sends the code or link with Resend.

## Setup

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your Resend API key, sender, and Neon Auth URL
```

Send from a subdomain such as `mail.example.com`, [verified in Resend](https://resend.com/domains), so auth email doesn't affect your root domain's reputation.

## Run

```bash
npm run dev
ngrok http 3000
```

Managed Better Auth only calls public HTTPS URLs, so use a tunnel such as ngrok locally.

In the [Neon Console](https://console.neon.tech), go to **Settings** > **Better Auth** > **Webhooks**, set the URL to `https://<your-app>/api/webhooks/neon`, and subscribe to `send.otp` and `send.magic_link`. Sign in with an email code or magic link, or reset a password, and the email arrives from Resend.

## API Endpoints

- `POST /api/webhooks/neon` - Receive `send.otp` and `send.magic_link` events and send the email

## Simpler alternative: Custom SMTP

To send Neon's default emails from your own domain without a webhook, set Resend as the SMTP provider:

```bash
neon neon-auth config email-provider update --type standard --host smtp.resend.com --port 465 --username resend --password "$RESEND_API_KEY" --sender-email auth@mail.example.com --sender-name "Acme"
```

Or in the Neon Console under **Settings** > **Better Auth**, choose **Custom SMTP provider**: host `smtp.resend.com`, port `465`, username `resend`, and your Resend API key as the password.

## Resources

- [Customizing Managed Better Auth with webhooks (Next.js)](https://neon.com/guides/neon-auth-webhooks-nextjs)
- [Customize emails](https://neon.com/docs/auth/guides/customize-emails)
- [Send email with Resend (Neon docs)](https://neon.com/docs/guides/resend)

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
