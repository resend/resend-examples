import { sendAuthEmail } from '@/lib/email';
import { verifyNeonWebhook } from '@/lib/neon-webhook';

export async function POST(request: Request) {
  try {
    // Verify against the raw body: the signature covers these exact bytes.
    const rawBody = await request.text();
    const payload = await verifyNeonWebhook(rawBody, request.headers);

    // This example only sends email. A 4xx tells Neon not to retry.
    if (
      payload.event_type === 'send.otp' &&
      payload.event_data?.delivery_preference === 'sms'
    ) {
      return Response.json(
        { error: 'SMS codes are not supported' },
        { status: 400 },
      );
    }

    if (
      payload.event_type === 'send.otp' ||
      payload.event_type === 'send.magic_link'
    ) {
      await sendAuthEmail(payload);
    }

    return Response.json({ success: true });
  } catch (error) {
    const message = (error as Error).message;
    // Messages can include values from the request, so strip line breaks.
    console.error('Webhook error:', message.replace(/\n|\r/g, ''));
    return Response.json(
      { error: 'Webhook failed' },
      { status: message.includes('signature') ? 400 : 500 },
    );
  }
}
