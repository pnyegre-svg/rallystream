import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:9002"),
  title: {
    default: "RallyStream",
    template: "%s · RallyStream",
  },
  description:
    "The ultimate platform for the entire rally lifecycle: discover, register, timekeeping, live results, archives, marketplace, and fan community.",
  openGraph: {
    type: "website",
    siteName: "RallyStream",
    title: "RallyStream",
    description:
      "The ultimate platform for the entire rally lifecycle: discover, register, timekeeping, live results, archives, marketplace, and fan community.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RallyStream",
    description:
      "Discover, register, timekeeping, live results, archives, marketplace, and fan community — all in one place.",
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased ${inter.variable}`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
