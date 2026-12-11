# Neon + Resend Examples

Examples of sending email with [Resend](https://resend.com) from [Neon](https://neon.com).

| Folder                                         | What it shows                                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`functions`](./functions/)                     | A Neon Function that sends email with Resend, based on Neon's `resend-email` template          |
| [`managed-better-auth`](./managed-better-auth/) | A Next.js webhook that sends Neon Managed Better Auth emails with Resend and React Email       |

## Setup

Each folder is its own package with its own `.env.example`:

```bash
cd managed-better-auth
cp .env.example .env
pnpm install
```

The Functions example keeps its variables in `.env.local`, which `neon link` creates. Add the Resend values from `.env.example` to it:

```bash
cd functions
pnpm install
neon link
```

## Functions

```bash
cd functions
pnpm dev                       # neon dev
neon deploy --env .env.local
neon functions get resendemail
```

- `POST /send` - Send an email (`{ "to": "...", "subject": "...", "html": "...", "text": "...", "replyTo": "..." }`, Bearer token required)
- `POST /scheduled` - Send a scheduled email (Function Triggers only)

See [`functions/README.md`](./functions/README.md).

## Managed Better Auth

```bash
cd managed-better-auth
pnpm dev
pnpm email:dev
```

- `POST /api/auth-webhook` - Receive `send.otp` and `send.magic_link` webhook events

See [`managed-better-auth/README.md`](./managed-better-auth/README.md).

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
