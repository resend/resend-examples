import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Neon Managed Better Auth + Resend',
  description: 'Send Managed Better Auth emails with Resend and React Email.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif' }}>{children}</body>
    </html>
  );
}
