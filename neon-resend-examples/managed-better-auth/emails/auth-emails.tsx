import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from 'react-email';

type AuthEmailProps = {
  appName: string;
  preview: string;
  heading: string;
  intro: string;
  code?: string;
  url?: string;
  buttonText?: string;
};

function AuthEmail({
  appName,
  preview,
  heading,
  intro,
  code,
  url,
  buttonText,
}: AuthEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body
        style={{
          backgroundColor: '#f4f4f5',
          fontFamily: 'Helvetica, Arial, sans-serif',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 8,
            margin: '40px auto',
            maxWidth: 480,
            padding: 32,
          }}
        >
          <Text style={{ color: '#71717a', fontSize: 14, margin: 0 }}>
            {appName}
          </Text>
          <Heading as="h1" style={{ fontSize: 22, margin: '16px 0' }}>
            {heading}
          </Heading>
          <Text style={{ fontSize: 16, lineHeight: '24px' }}>{intro}</Text>
          {code && (
            <Section
              style={{
                backgroundColor: '#f4f4f5',
                borderRadius: 8,
                padding: 16,
                textAlign: 'center',
              }}
            >
              <Text
                style={{
                  fontSize: 32,
                  fontWeight: 700,
                  letterSpacing: 6,
                  margin: 0,
                }}
              >
                {code}
              </Text>
            </Section>
          )}
          {url && (
            <Button
              href={url}
              style={{
                backgroundColor: '#111827',
                borderRadius: 8,
                color: '#ffffff',
                padding: '12px 20px',
              }}
            >
              {buttonText}
            </Button>
          )}
          <Text style={{ color: '#71717a', fontSize: 14, marginTop: 24 }}>
            If you didn&apos;t request this email, you can ignore it.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

type EmailProps = { appName: string; code?: string; url?: string };

export function SignInCodeEmail({ appName, code }: EmailProps) {
  return (
    <AuthEmail
      appName={appName}
      preview={`Your ${appName} sign-in code`}
      heading="Your sign-in code"
      intro="Enter this code to sign in."
      code={code}
    />
  );
}

export function MagicLinkEmail({ appName, url }: EmailProps) {
  return (
    <AuthEmail
      appName={appName}
      preview={`Sign in to ${appName}`}
      heading={`Sign in to ${appName}`}
      intro="Click the button to sign in."
      url={url}
      buttonText="Sign in"
    />
  );
}

export function VerifyEmail({ appName, code, url }: EmailProps) {
  return (
    <AuthEmail
      appName={appName}
      preview={`Verify your ${appName} email`}
      heading="Verify your email"
      intro={
        code
          ? 'Enter this code to verify your email address.'
          : 'Click the button to verify your email address.'
      }
      code={code}
      url={url}
      buttonText="Verify email"
    />
  );
}

export function ResetPasswordEmail({ appName, code, url }: EmailProps) {
  return (
    <AuthEmail
      appName={appName}
      preview={`Reset your ${appName} password`}
      heading="Reset your password"
      intro={
        code
          ? 'Enter this code to reset your password.'
          : 'Click the button to choose a new password.'
      }
      code={code}
      url={url}
      buttonText="Reset password"
    />
  );
}
