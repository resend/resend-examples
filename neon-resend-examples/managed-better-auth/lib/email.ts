import type { ReactElement } from 'react';
import { Resend } from 'resend';
import {
  MagicLinkEmail,
  ResetPasswordEmail,
  SignInCodeEmail,
  VerifyEmail,
} from '@/emails/auth-emails';

const appName = 'My App';

// One email per event type and code or link type.
const EMAILS: Record<
  string,
  { subject: string; render: (value: string) => ReactElement }
> = {
  'send.otp:sign-in': {
    subject: `Your ${appName} sign-in code`,
    render: (code) => SignInCodeEmail({ appName, code }),
  },
  'send.otp:email-verification': {
    subject: `Verify your ${appName} email`,
    render: (code) => VerifyEmail({ appName, code }),
  },
  'send.otp:forget-password': {
    subject: `Reset your ${appName} password`,
    render: (code) => ResetPasswordEmail({ appName, code }),
  },
  'send.magic_link:sign-in': {
    subject: `Sign in to ${appName}`,
    render: (url) => MagicLinkEmail({ appName, url }),
  },
  'send.magic_link:email-verification': {
    subject: `Verify your ${appName} email`,
    render: (url) => VerifyEmail({ appName, url }),
  },
  'send.magic_link:forget-password': {
    subject: `Reset your ${appName} password`,
    render: (url) => ResetPasswordEmail({ appName, url }),
  },
};

type AuthEmailEvent = {
  event_id: string;
  event_type: string;
  user: { email: string };
  event_data: {
    otp_code?: string;
    otp_type?: string;
    link_url?: string;
    link_type?: string;
  };
};

export async function sendAuthEmail({
  event_id,
  event_type,
  user,
  event_data,
}: AuthEmailEvent) {
  const isOtp = event_type === 'send.otp';
  const type = `${event_type}:${isOtp ? event_data.otp_type : event_data.link_type}`;
  const value = isOtp ? event_data.otp_code : event_data.link_url;
  const email = EMAILS[type];
  // Neon skips its default email for this event, so fail instead of dropping it.
  if (!email || !value) {
    throw new Error(`No Resend email for ${type}`);
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send(
    {
      from: process.env.EMAIL_FROM as string,
      to: user.email,
      subject: email.subject,
      react: email.render(value),
    },
    // Neon retries a failed delivery with the same event_id.
    { idempotencyKey: `neon-auth/${event_id}` },
  );
  // Resend returns errors instead of throwing them.
  if (error) {
    throw new Error(`Resend: ${error.message}`);
  }
}
