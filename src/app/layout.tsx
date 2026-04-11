import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import AppLayout from '@/components/layout/AppLayout';

export const metadata: Metadata = {
  title: 'ExportMitra — AI-Driven Export Compliance Platform',
  description: 'Simplify export compliance, integrate with CAs, and gain AI-driven insights for your export business.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* pdfmake loaded globally so window.pdfMake is available everywhere — mirrors demo's index.html */}
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/pdfmake.min.js" strategy="beforeInteractive" />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.2.10/vfs_fonts.min.js" strategy="beforeInteractive" />
        <AppLayout>{children}</AppLayout>
      </body>
    </html>
  );
}
