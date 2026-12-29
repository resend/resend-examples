import assert from "node:assert/strict";
import * as queue from "./first-job/client.mjs";
import { accept } from "./receive.mjs";

const id = "msg_example123";
const emailId = "11111111-1111-4111-8111-111111111111";
const event = { type: "email.received", data: { email_id: emailId } };
const input = Buffer.from(JSON.stringify({ emailId }));
const read = () => queue.readJobStatusChecked(id, input);

if (process.argv.length > 3) {
  throw new Error("This trial only uses msg_example123. Read other deliveries with result-checked.");
}

switch (process.argv[2]) {
  case "save": {
    // Discard the response after saving. A second write would fail this test.
    const calls = [];
    const status = await accept(id, event, {
      async requestJobChecked(...args) {
        calls.push("save");
        assert.equal((await queue.requestJobChecked(...args)).ok, true);
        return { ok: false, outcome: "unknown" };
      },
      readJobStatusChecked(...args) {
        calls.push("read");
        return queue.readJobStatusChecked(...args);
      },
    });
    assert.deepEqual(calls, ["save", "read"]);
    assert.equal(status, 200);
    assert.equal((await read()).receipt.status, "pending");
    console.log("Saved once. Recovered pending receipt.");
    break;
  }
  case "read": {
    const reply = await read();
    console.log(reply.ok ? reply.receipt.status : reply.outcome);
    if (!reply.ok) process.exitCode = 1;
    break;
  }
  case "check": {
    const { receipt } = await read();
    assert.equal(receipt?.status, "succeeded");
    assert.equal(await accept(id, event), 200);
    const other = { ...event, data: { email_id: "22222222-2222-4222-8222-222222222222" } };
    assert.equal(await accept(id, other), 409);
    assert.deepEqual((await read()).receipt, receipt);
    const result = await queue.readJobResult(receipt);
    assert.deepEqual(result.value, { count: 2, bytes: 1048577, overLimit: true });
    console.log(result.value);
    break;
  }
  default:
    throw new Error("Choose save, read or check");
}
