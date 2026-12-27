import * as queue from "./first-job/client.mjs";

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

// Called only after verification, or directly with synthetic data in the trial.
export async function accept(id, event, jobs = queue) {
  if (event?.type !== "email.received") return 200;
  const emailId = event.data?.email_id;
  if (typeof id !== "string" || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id) ||
      typeof emailId !== "string" || !uuid.test(emailId)) return 400;

  const input = Buffer.from(JSON.stringify({ emailId }));
  const opts = { timeoutMs: 1500 };
  let reply = await jobs.requestJobChecked(id, input, opts);
  if (!reply.ok && reply.outcome === "unknown") {
    // The write may have committed. Check the same ID and bytes once.
    reply = await jobs.readJobStatusChecked(id, input, opts);
  }
  return reply.ok ? 200 : reply.outcome === "conflict" ? 409 : 503;
}

// Register before express.json(). No parser or verifier is needed in the offline trial.
export async function registerInbound(app, secret) {
  if (!secret?.trim()) throw new Error("Missing webhook secret");
  const { default: express } = await import("express");
  const { Webhook } = await import("svix");
  const verifier = new Webhook(secret);
  app.post("/inbound", express.raw({ type: "application/json", inflate: false }), async (req, res) => {
    if (!Buffer.isBuffer(req.body)) return res.sendStatus(400);
    const id = req.get("svix-id");
    const signature = req.get("svix-signature");
    const timestamp = req.get("svix-timestamp");
    if (!id || !signature || !timestamp) return res.sendStatus(400);
    let event;
    try {
      await verifier.verify(req.body, {
        "svix-id": id,
        "svix-signature": signature,
        "svix-timestamp": timestamp,
      });
      event = JSON.parse(req.body.toString("utf8"));
    } catch {
      return res.sendStatus(400);
    }
    res.sendStatus(await accept(id, event));
  });
}
