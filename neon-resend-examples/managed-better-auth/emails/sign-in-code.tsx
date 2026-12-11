/**
 * Sign-in Code Email Template
 *
 * Sent for Managed Better Auth `send.otp` events.
 * Contains a one-time code and expiration notice.
 */

import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Tailwind,
  Text,
} from '@react-email/components';

interface SignInCodeEmailProps {
  /** The one-time code */
  code: string;
  /** Heading and preview text (e.g., "Your sign-in code") */
  title?: string;
  /** How long until the code expires (e.g., "15 minutes") */
  expiresIn?: string;
}

export function SignInCodeEmail({
  code,
  title = 'Your sign-in code',
  expiresIn = '15 minutes',
}: SignInCodeEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{title}</Preview>

      <Tailwind>
        <Body className="bg-white font-sans">
          <Container className="mx-auto py-12 px-4 max-w-xl">
            <Text className="text-2xl font-bold text-black">Acme</Text>

            <Heading className="text-2xl font-bold text-gray-900 mt-8">
              {title}
            </Heading>

            <Text className="text-base text-gray-700 leading-6">
              Enter this code to continue:
            </Text>

            <Text className="text-3xl font-bold tracking-widest text-center bg-gray-100 rounded-md py-4 my-4">
              {code}
            </Text>

            <Text className="text-sm text-gray-500 mt-4">
              This code will expire in {expiresIn}.
            </Text>

            <Hr className="border-gray-200 my-8" />

            <Text className="text-sm text-gray-500">
              If you didn&apos;t request this code, you can safely ignore this
              email.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
}

SignInCodeEmail.PreviewProps = {
  code: '123456',
  title: 'Your sign-in code',
  expiresIn: '15 minutes',
} satisfies SignInCodeEmailProps;

export default SignInCodeEmail;
