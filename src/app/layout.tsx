import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/layout/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  icons: {
    icon: "/logo/spectra-logo.png",
    apple: "/logo/spectra-logo.png",
  },
  title: {
    default: "SPECTRAL | Department of CSE, PUST",
    template: "%s | SPECTRAL",
  },
  description:
    "Spectroscopic Perception & Explainable Computer-Vision for Transdisciplinary Research using Artificial Intelligence Lab - Department of Computer Science and Engineering, Pabna University of Science and Technology.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "SPECTRAL - PUST",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
