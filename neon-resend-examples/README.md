# Neon + Resend Examples

Examples of sending email with [Resend](https://resend.com) from [Neon](https://neon.com).

- [`functions`](./functions/) - A Neon Function that sends email with Resend
- [`managed-better-auth`](./managed-better-auth/) - A Next.js webhook that sends Neon Managed Better Auth emails with React Email

## Setup

Each folder is its own package. See its README for setup:

```bash
cd functions            # or managed-better-auth
npm install
```

The sender variable is `RESEND_FROM` in `functions` and `EMAIL_FROM` in `managed-better-auth`, matching the Neon template and guide each example follows.

## API Endpoints

- `functions`: `POST /send` - Send an email
- `managed-better-auth`: `POST /api/webhooks/neon` - Send Managed Better Auth emails

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
