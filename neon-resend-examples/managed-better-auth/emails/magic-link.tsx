/**
 * Magic Link Email Template
 *
 * Sent for Managed Better Auth `send.magic_link` events
 * with `link_type: "sign-in"`.
 */

import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Tailwind,
  Text,
} from '@react-email/components';

interface MagicLinkEmailProps {
  /** URL that signs the user in */
  url: string;
  /** How long until the link expires */
  expiresIn?: string;
}

export function MagicLinkEmail({
  url,
  expiresIn = '15 minutes',
}: MagicLinkEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Your sign-in link</Preview>

      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto py-12 px-4 max-w-xl">
            <Text className="text-2xl font-bold text-black">Acme</Text>

            <Heading className="text-2xl font-bold text-gray-900 mt-8">
              Sign in to Acme
            </Heading>

            <Text className="text-base text-gray-700 leading-6">
              Click the button below to sign in. No password needed.
            </Text>

            <Button
              href={url}
              className="bg-black text-white px-6 py-3 rounded-md font-medium mt-4 inline-block box-border"
            >
              Sign In
            </Button>

            <Text className="text-sm text-gray-500 mt-4">
              This link will expire in {expiresIn}.
            </Text>

            <Hr className="border-gray-200 my-8" />

            <Text className="text-sm text-gray-500">
              If you didn&apos;t request this link, you can safely ignore this
              email.
            </Text>

            {/* Fallback link for email clients that don't support buttons */}
            <Text className="text-xs text-gray-400 mt-4">
              If the button doesn&apos;t work, copy and paste this URL into your
              browser:
            </Text>
            <Text className="text-xs text-gray-400 break-all">{url}</Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

MagicLinkEmail.PreviewProps = {
  url: 'https://example.com/auth/magic-link/verify?token=abc123xyz',
  expiresIn: '15 minutes',
} satisfies MagicLinkEmailProps;

export default MagicLinkEmail;
