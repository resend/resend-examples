/**
 * Neon Managed Better Auth + Resend
 *
 * The app's only job is the webhook at /api/auth-webhook.
 * This page explains how to connect it in the Neon Console.
 */

export default function HomePage() {
  return (
    <main style={{ maxWidth: 640, margin: '0 auto', padding: '48px 16px' }}>
      <h1>Neon Managed Better Auth + Resend</h1>
      <p>
        This app receives Managed Better Auth webhooks and sends sign-in codes,
        magic links, verification emails, and password reset emails with Resend.
      </p>

      <h2>Webhook endpoint</h2>
      <pre>POST /api/auth-webhook</pre>

      <h2>Connect it</h2>
      <ol>
        <li>
          Expose this app on a public HTTPS URL (for example, with ngrok).
        </li>
        <li>
          In the Neon Console, open <strong>Settings</strong> &gt;{' '}
          <strong>Better Auth</strong> &gt; <strong>Webhooks</strong>.
        </li>
        <li>
          Set the webhook URL to{' '}
          <code>https://your-app.com/api/auth-webhook</code> and subscribe to{' '}
          <code>send.otp</code> and <code>send.magic_link</code>.
        </li>
      </ol>
    </main>
  );
}
