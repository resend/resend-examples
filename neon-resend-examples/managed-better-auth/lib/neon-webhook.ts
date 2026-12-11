/**
 * Neon Managed Better Auth webhook verification
 *
 * Webhooks are signed with Ed25519 as a detached JWS (`header..signature`).
 * The signed payload is `timestamp + "." + base64url(rawBody)`, base64url
 * encoded again, so verify against the raw body before parsing it.
 *
 * @see https://neon.com/docs/auth/guides/webhooks#signature-verification
 */

import crypto from 'node:crypto';

const MAX_AGE_MS = 5 * 60 * 1000;
const KEY_REFRESH_MS = 30 * 1000;

type SigningKey = crypto.JsonWebKey & { kid: string };

export type NeonAuthEvent = {
  event_id: string;
  event_type: string;
  timestamp: string;
  user: { id?: string; email: string; name?: string | null };
  event_data: {
    otp_code?: string;
    otp_type?: string;
    delivery_preference?: string;
    link_type?: string;
    link_url?: string;
    expires_at?: string;
  };
};

export class WebhookVerificationError extends Error {}

let signingKeys: SigningKey[] = [];
let keysFetchedAt = 0;

async function getSigningKey(kid: string): Promise<crypto.KeyObject> {
  let jwk = signingKeys.find((key) => key.kid === kid);

  // Refresh the cached JWKS when Neon rotates to a key we haven't seen.
  if (!jwk && Date.now() - keysFetchedAt > KEY_REFRESH_MS) {
    const res = await fetch(
      `${process.env.NEON_AUTH_BASE_URL}/.well-known/jwks.json`,
    );
    if (!res.ok) {
      throw new Error(`Could not fetch the JWKS (${res.status})`);
    }
    const { keys } = (await res.json()) as { keys: SigningKey[] };
    signingKeys = keys;
    keysFetchedAt = Date.now();
    jwk = signingKeys.find((key) => key.kid === kid);
  }

  if (!jwk) {
    throw new WebhookVerificationError(`Key ${kid} not found in JWKS`);
  }
  return crypto.createPublicKey({ key: jwk, format: 'jwk' });
}

export async function verifyNeonWebhook(
  rawBody: string,
  headers: Headers,
): Promise<NeonAuthEvent> {
  const signature = headers.get('neon-better-auth-signature');
  const kid = headers.get('neon-better-auth-signature-kid');
  const timestamp = headers.get('neon-better-auth-timestamp');

  if (!signature || !kid || !timestamp) {
    throw new WebhookVerificationError('Missing Neon-Better-Auth-* headers');
  }

  const ageMs = Date.now() - Number(timestamp);
  if (!Number.isFinite(ageMs) || ageMs > MAX_AGE_MS) {
    throw new WebhookVerificationError('Webhook timestamp too old');
  }

  const [headerB64, emptyPayload, signatureB64] = signature.split('.');
  if (emptyPayload !== '' || !signatureB64) {
    throw new WebhookVerificationError('Expected detached JWS format');
  }

  const payloadB64 = Buffer.from(rawBody, 'utf8').toString('base64url');
  const signaturePayloadB64 = Buffer.from(
    `${timestamp}.${payloadB64}`,
    'utf8',
  ).toString('base64url');
  const signingInput = `${headerB64}.${signaturePayloadB64}`;

  const isValid = crypto.verify(
    null,
    Buffer.from(signingInput),
    await getSigningKey(kid),
    Buffer.from(signatureB64, 'base64url'),
  );
  if (!isValid) {
    throw new WebhookVerificationError('Invalid webhook signature');
  }

  return JSON.parse(rawBody) as NeonAuthEvent;
}
