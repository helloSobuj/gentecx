import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Gentecx — Transforming Brands Into Digital Growth Stories",
    template: "%s | Gentecx",
  },
  description:
    "Gentecx is a digital marketing agency helping businesses grow through strategy, creative branding, technology and performance marketing.",
  openGraph: {
    siteName: "Gentecx",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/*
          Fonts are loaded via a classic <link> tag rather than next/font/google.
          next/font self-hosts by fetching from fonts.googleapis.com at BUILD
          time, which fails in network-restricted build environments (e.g. some
          CI/sandbox setups). This <link> approach fetches at runtime in the
          browser instead and works everywhere. If your build environment has
          open internet access, swapping to next/font/google is a reasonable
          upgrade (it avoids the third-party runtime request and slightly
          improves performance) -- see the commented-out alternative in
          SETUP.md.
        */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- this is the App Router root layout, not pages/_document */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
