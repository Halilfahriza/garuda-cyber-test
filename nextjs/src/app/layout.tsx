import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Garuda Cyber Post App',
  description: 'Fullstack Technical Test - Laravel & Next.js',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" data-theme="corporate">
      <body className="min-h-screen bg-base-200 text-base-content">
        {children}
      </body>
    </html>
  );
}