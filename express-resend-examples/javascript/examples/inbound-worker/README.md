# Check attachment sizes after an inbound webhook

[An `email.received` event](https://resend.com/docs/webhooks/emails/received) identifies the email. To check whether its attachments exceed 1 MiB in total, you need the [attachment list](https://resend.com/docs/api-reference/emails/list-received-email-attachments). Fetching several pages can hold up a webhook response.

This example verifies the request in Express and saves just `{ emailId }` under the verified `svix-id`. A separate Node process counts bytes. It never downloads an attachment or saves a download URL. A [retry](https://resend.com/docs/dashboard/webhooks/retries-and-replays) with the same ID and input finds the same job.

## Try a lost reply

From `express-resend-examples/javascript`, use Bash or Zsh, Node 24.24+ on 24.x or 26.15.1+ on 26.x and npm 11. Setup downloads a local SQLite worker CLI into the npm cache. The trial starts **after** verification with a synthetic event and two sample pages. It uses no server, account or API key.

```bash
demo=$(mktemp -d "$HOME/inbound.XXXXXX") &&
  cp examples/inbound-worker/{budget,receive,trial}.mjs "$demo/" &&
  cd "$demo" &&
  npx --workspaces=false --ignore-scripts --yes @primitivesystemsdev/first-worker@0.54.0 --init --from './budget.mjs#sample' &&
  node first-job/worker.mjs check-module &&
  pwd
```

Stop on setup errors. Keep the printed directory. Save one event, discard the write response and confirm the saved request by ID and exact input bytes.

```bash
node trial.mjs save && node trial.mjs read
```

Expect `pending`. If the process exits without a reply, run only `node trial.mjs read` in the same directory. An unknown or conflicting result means stop and inspect that queue. A read never submits work.

Run this once for a pending receipt. Skip it if the read already says `succeeded`.

```bash
node first-job/worker.mjs work-next --id msg_example123
```

After success, simulate redelivery and a conflicting email ID for the same delivery.

```bash
node trial.mjs check
```

Expect two attachments totaling **1,048,577 bytes**, one byte over the limit. The redelivery leaves the completed receipt intact. The conflict leaves it unchanged.

## Adapt this to an Express app

Use a fresh, private directory with the app dependencies installed. Copy `budget.mjs` and `receive.mjs` there. Keep one queue per account and environment on persistent storage shared by the app and worker on one host. The queue has no tenant isolation. Keep it outside source control.

Replace the sample lookup with a worker entry like this in `budget.mjs`. Supply your own worker-side client. The worker starts with an empty environment, so load your configuration inside the worker. Keep credentials out of the job input.

```js
import { getResendClient } from "./your-worker-config.mjs";

export async function check({ emailId }) {
  const resend = await getResendClient();
  return budget(emailId, (options) => resend.emails.receiving.attachments.list(options));
}
```

Initialize this directory with the same setup command using `--from './budget.mjs#check'`. Run `check-module` before registering the endpoint. In your Express app, register the route **before** any JSON parser.

```js
import { registerInbound } from "./receive.mjs";

await registerInbound(app, process.env.RESEND_WEBHOOK_SECRET);
app.use(express.json());
```

Point the `email.received` webhook at `POST /inbound`. [Verify the raw request](https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests) before parsing. For a received email, HTTP 200 confirms the save. HTTP 409 signals a conflicting save. HTTP 503 means the app could not confirm the save. If the reply was lost, the app checks once before responding.

Run `node first-job/worker.mjs serve` separately. If a lookup fails, inspect the pending job and check API access before restarting. A worker may repeat reads after a crash. Keep this check free of side effects.

## Read one delivery without replaying it

`trial.mjs` only checks the sample. Run this beside `first-job/` on the worker host. For another delivery, replace `msg_example123` with the verified webhook’s `svix-id` and the UUID with its `data.email_id`.

```bash
printf '%s' '{"emailId":"11111111-1111-4111-8111-111111111111"}' |
  node first-job/worker.mjs result-checked msg_example123
```

Keep the JSON exactly as saved, with no trailing newline. Expect the saved count, byte total and `overLimit` flag. If pending, read again later. On a mismatch, check the original event and queue before doing anything else.
