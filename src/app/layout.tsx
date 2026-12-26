import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'GridironPulse — NFL Analytics Platform',
  description:
    'Modern NFL play-by-play efficiency, player tracking derivatives, matchup intelligence, and fantasy & prop analytics.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <Navbar />
        <main className="mx-auto w-full max-w-[1600px] px-3 py-4 sm:px-6 sm:py-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
