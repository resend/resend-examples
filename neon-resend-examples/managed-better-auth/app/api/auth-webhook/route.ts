/**
 * Neon Managed Better Auth Webhook Handler
 *
 * Receives `send.otp` and `send.magic_link` events and sends the code or
 * link with Resend and React Email. Once you subscribe to these events,
 * Neon skips its built-in email, so this handler must deliver them.
 *
 * @see https://neon.com/docs/auth/guides/webhooks
 */

import type { ReactElement } from 'react';
import { Resend } from 'resend';
import { MagicLinkEmail } from '@/emails/magic-link';
import { PasswordResetEmail } from '@/emails/password-reset';
import { SignInCodeEmail } from '@/emails/sign-in-code';
import { VerificationEmail } from '@/emails/verification';
import {
  type NeonAuthEvent,
  verifyNeonWebhook,
  WebhookVerificationError,
} from '@/lib/neon-webhook';

const OTP_TITLES: Record<string, string> = {
  'sign-in': 'Your sign-in code',
  'email-verification': 'Verify your email',
  'forget-password': 'Reset your password',
};

let resend: Resend | undefined;

function error(message: string, status: number) {
  // Messages can include values from the request, so strip line breaks.
  console.error(`[auth-webhook] ${status}: ${message.replace(/[\r\n]/g, ' ')}`);
  return Response.json({ error: message }, { status });
}

// Measured from the event's own timestamp so retries render the same email.
function formatExpiry(event: NeonAuthEvent): string | undefined {
  const ms =
    Date.parse(event.event_data.expires_at ?? '') - Date.parse(event.timestamp);
  if (!Number.isFinite(ms) || ms <= 0) {
    return undefined;
  }
  const minutes = Math.round(ms / 60_000);
  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  }
  const hours = Math.round(minutes / 60);
  return `${hours} hour${hours === 1 ? '' : 's'}`;
}

function buildEmail(
  event: NeonAuthEvent,
): { subject: string; react: ReactElement } | string {
  const { event_type, event_data } = event;
  const expiresIn = formatExpiry(event);

  if (event_type === 'send.otp') {
    if (event_data.delivery_preference === 'sms') {
      return 'SMS codes are not sent by this handler';
    }
    const title = OTP_TITLES[event_data.otp_type ?? ''];
    if (!title || !event_data.otp_code) {
      return `Unsupported otp_type: ${event_data.otp_type}`;
    }
    return {
      subject: title,
      react: SignInCodeEmail({ code: event_data.otp_code, title, expiresIn }),
    };
  }

  const url = event_data.link_url;
  if (!url) {
    return 'The send.magic_link event has no link_url';
  }
  switch (event_data.link_type) {
    case 'sign-in':
      return {
        subject: 'Your sign-in link',
        react: MagicLinkEmail({ url, expiresIn }),
      };
    case 'email-verification':
      return {
        subject: 'Verify your email address',
        react: VerificationEmail({ verificationUrl: url, expiresIn }),
      };
    case 'forget-password':
      return {
        subject: 'Reset your password',
        react: PasswordResetEmail({ resetUrl: url, expiresIn }),
      };
    default:
      return `Unsupported link_type: ${event_data.link_type}`;
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from || !process.env.NEON_AUTH_BASE_URL) {
    return error('Set RESEND_API_KEY, EMAIL_FROM, and NEON_AUTH_BASE_URL', 503);
  }

  // Read the raw body: the signature covers these exact bytes.
  const rawBody = await request.text();

  let event: NeonAuthEvent;
  try {
    event = await verifyNeonWebhook(rawBody, request.headers);
  } catch (err) {
    if (err instanceof WebhookVerificationError) {
      return error(err.message, 401);
    }
    return error((err as Error).message, 502);
  }

  if (
    event.event_type !== 'send.otp' &&
    event.event_type !== 'send.magic_link'
  ) {
    return Response.json({ ignored: event.event_type });
  }

  const email = buildEmail(event);
  if (typeof email === 'string') {
    return error(email, 422);
  }

  resend ??= new Resend(apiKey);
  const { data, error: sendError } = await resend.emails.send(
    {
      from,
      to: event.user.email,
      subject: email.subject,
      react: email.react,
    },
    // Neon retries failed deliveries with the same event_id.
    { idempotencyKey: `neon-auth/${event.event_id}` },
  );

  if (sendError) {
    return error(`Resend rejected the email: ${sendError.message}`, 502);
  }

  return Response.json({ id: data?.id });
}
