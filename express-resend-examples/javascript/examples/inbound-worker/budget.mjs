// The webhook has attachment metadata, but not the sizes. Never download a file.
export async function budget(emailId, list) {
  const seen = new Set();
  let bytes = 0;
  let after;
  for (;;) {
    const { data: page, error } = await list({ emailId, after });
    if (error || !Array.isArray(page?.data) || typeof page.has_more !== "boolean") {
      throw new Error("Could not list attachments");
    }
    for (const { id, size } of page.data) {
      if (!id || typeof id !== "string" || seen.has(id) ||
          !Number.isSafeInteger(size) || size < 0 || !Number.isSafeInteger(bytes + size)) {
        throw new Error("Invalid attachment page");
      }
      seen.add(id);
      bytes += size;
    }
    if (!page.has_more) return { count: seen.size, bytes, overLimit: bytes > 1048576 };
    if (!page.data.length) throw new Error("Missing page cursor");
    after = page.data.at(-1).id;
  }
}

// Two pages shaped like Resend's list response. No key or network.
export function sample({ emailId }) {
  if (emailId !== "11111111-1111-4111-8111-111111111111") throw new Error("Unknown sample");
  return budget(emailId, async ({ after }) => {
    if (after === undefined) return { data: { has_more: true, data: [{ id: "a", size: 1048576 }] } };
    if (after === "a") return { data: { has_more: false, data: [{ id: "b", size: 1 }] } };
    throw new Error("Unexpected cursor");
  });
}
