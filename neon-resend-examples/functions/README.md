# Neon Functions + Resend Examples

Send email with [Resend](https://resend.com) from a [Neon Function](https://neon.com/docs/compute/functions/overview). This example is based on Neon's [`resend-email`](https://github.com/neondatabase/examples/tree/main/registry/resend-email) function template.

## Prerequisites

- Node.js 22+ and pnpm
- A Neon project in a [region that supports Functions](https://neon.com/docs/compute/functions/overview)
- The Neon CLI 9.2.0 or later (`npm install -g neon@latest`)
- A [Resend API key](https://resend.com/api-keys) and a [verified domain](https://resend.com/domains)

## Scaffold

This folder already contains the template's files. To add the same function to your own project, run Neon's template command from your project directory:

```bash
neon login
neon link
neon functions new resend-email
```

It writes `functions/resendemail/index.ts`, declares the function in `neon.ts`, and adds the environment variables to `.env.example`.

To run this folder as-is instead:

```bash
pnpm install
neon login
neon link
```

## Setup

`neon link` writes your branch's Neon variables to `.env.local`. Add the Resend values to the same file without replacing them:

```bash
cat >> .env.local <<'EOF'
RESEND_API_KEY=re_xxxxxxxxx
RESEND_FROM="Acme <hello@yourdomain.com>"
EOF
echo "RESEND_FUNCTION_TOKEN=$(openssl rand -hex 32)" >> .env.local
```

See `.env.example` for every variable. `RESEND_FUNCTION_TOKEN` must be at least 32 characters. Neon Function URLs are public, so every `POST /send` request must send it as `Authorization: Bearer <token>`.

## Run Locally

```bash
pnpm dev
```

`neon dev` serves the function at `http://localhost:8787` and loads `.env.local`.

```bash
export RESEND_FUNCTION_TOKEN=<token from .env.local>

curl -s http://localhost:8787/send \
  -H "authorization: Bearer $RESEND_FUNCTION_TOKEN" \
  -H 'content-type: application/json' \
  -d '{
    "to": "you@example.com",
    "subject": "Hello from Neon",
    "text": "This was sent by a Neon Function."
  }'
```

```json
{ "id": "4ef9a417-02e9-4d39-ad75-9611e0fcc33c" }
```

## Deploy

```bash
neon deploy --env .env.local
neon functions get resendemail
```

`neon functions get` prints the function's public URL. Send an email with it:

```bash
curl -s <url>/send \
  -H "authorization: Bearer $RESEND_FUNCTION_TOKEN" \
  -H 'content-type: application/json' \
  -d '{
    "to": "you@example.com",
    "subject": "Hello from Neon",
    "html": "<p>This was sent by a Neon Function.</p>",
    "replyTo": "support@yourdomain.com"
  }'
```

## API Endpoints

- `GET /` - Function name and route list
- `POST /send` - Send an email (`{ "to": "...", "subject": "...", "html": "...", "text": "...", "replyTo": "..." }`)
- `POST /scheduled` - Send a scheduled email (Function Triggers only)

`to` is a string or an array of up to 50 addresses. Send `html`, `text`, or both. `replyTo` is optional.

| Status | Meaning |
| ------ | ------- |
| `200`  | Sent. The body has the Resend email `id` |
| `400`  | Invalid body (bad `to`, `subject`, `html`/`text`, or `replyTo`) |
| `401`  | Missing or wrong Bearer token |
| `413`  | Body over 500,000 bytes |
| `502`  | Resend rejected the email or was unreachable |
| `503`  | `RESEND_API_KEY`, `RESEND_FROM`, or a 32+ character `RESEND_FUNCTION_TOKEN` is missing |

## Optional: Send on a Schedule

A [scheduled Function Trigger](https://neon.com/docs/compute/functions/triggers/schedule) calls the function on a cron schedule. Trigger calls arrive without credentials, so they go to `/scheduled` instead of `/send`. That route only accepts requests with the `X-Neon-Trigger-Invocation-Id` header, which only Neon can set, and sends a fixed email to `RESEND_SCHEDULE_TO`. It uses the invocation ID as the Resend idempotency key, so a redelivered trigger doesn't send twice.

Add the recipient to `.env.local`:

```bash
echo "RESEND_SCHEDULE_TO=you@example.com" >> .env.local
```

Then declare the trigger in `neon.ts` and deploy again. The cron expression is in UTC; this one runs at 09:00 on weekdays:

```ts
export default defineConfig({
  // ...
  triggers: {
    'weekday-email': {
      type: 'schedule',
      function: 'resendemail',
      functionPath: '/scheduled',
      cron: '0 9 * * 1-5',
    },
  },
});
```

```bash
neon deploy --env .env.local
```

Or create it with the CLI:

```bash
neon triggers create --function-slug resendemail --name weekday-email --cron '0 9 * * 1-5' --function-path /scheduled
```

To test the route locally, replay a trigger call against `neon dev`:

```bash
curl -s -X POST http://localhost:8787/scheduled \
  -H 'content-type: application/json' \
  -H 'X-Neon-Trigger-Invocation-Id: local-1' \
  -d '{"version":1,"invocation_id":"local-1","trigger":{"type":"schedule","id":"trigger-local","name":"local-schedule"},"data":{"scheduled_at":"2026-12-14T09:00:00Z"},"previous_attempts":[],"previous_attempts_omitted":0}'
```

## Resources

- [Resend Node.js SDK](https://resend.com/docs/send-with-nodejs)
- [Resend API Reference](https://resend.com/docs/api-reference/emails/send-email)
- [Neon `resend-email` template](https://github.com/neondatabase/examples/tree/main/registry/resend-email)
- [Neon Functions](https://neon.com/docs/compute/functions/overview)
- [Use function templates](https://neon.com/docs/compute/functions/templates)
- [Schedule a function](https://neon.com/docs/compute/functions/triggers/schedule)

## Contributing

See something that could be improved? We welcome contributions! [Open an issue](https://github.com/resend/resend-examples/issues) to report a bug or suggest an improvement, or [submit a pull request](https://github.com/resend/resend-examples/pulls) with your changes.
