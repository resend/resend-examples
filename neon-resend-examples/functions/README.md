# Neon Functions + Resend Examples

Send email with [Resend](https://resend.com) from a [Neon Function](https://neon.com/docs/compute/functions/overview). This is Neon's [`resend-email`](https://github.com/neondatabase/examples/tree/main/registry/resend-email) function template.

## Setup

You need the [Neon CLI](https://neon.com/docs/cli/install), a Neon project, and a Resend [API key](https://resend.com/api-keys) with a [verified domain](https://resend.com/domains).

To add the function to your own project instead of using this folder:

```bash
neon functions new resend-email
npm install @neon/config @neon/env
npm install resend
```

To use this folder:

```bash
npm install
neon link
cp .env.example .env.local
```

Edit `.env.local` with your Resend values. The function doesn't use the Neon variables `neon link` may have written there. The token must be at least 32 characters; generate one with `openssl rand -hex 32`.

```bash
RESEND_API_KEY=re_your_api_key
RESEND_FROM="Acme <hello@mail.example.com>"
RESEND_FUNCTION_TOKEN=your_random_token
```

## Deploy

```bash
neon deploy --env .env.local
neon functions get resendemail
```

`neon functions get` prints the function URL. Send an email:

```bash
curl -s https://<function-url>/send \
  -H "Authorization: Bearer your_random_token" \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "delivered@resend.dev",
    "subject": "Hello from Neon",
    "text": "This was sent by a Neon Function."
  }'
```

To run it locally first, use `neon dev` and send the same request to `http://localhost:8787/send`.

## API Endpoints

- `POST /send` - Send an email (`{ "to": "...", "subject": "...", "html": "...", "text": "...", "replyTo": "..." }`)

Send `Authorization: Bearer <RESEND_FUNCTION_TOKEN>`, because Neon Function URLs are public. The body takes `html`, `text`, or both. `to` can be one address or up to 50, and `replyTo` is optional. The function returns the Resend email `id`.

## Resources

- [Send email with Resend (Neon docs)](https://neon.com/docs/guides/resend)
- [Neon `resend-email` template](https://github.com/neondatabase/examples/tree/main/registry/resend-email)
- [Resend Node.js SDK](https://resend.com/docs/send-with-nodejs)

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
