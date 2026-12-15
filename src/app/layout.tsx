
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.APP_URL || "http://localhost:3000"
  ),

  title: {
    default: "TokenPilot — LLM Cost Optimizer",
    template: "%s | TokenPilot",
  },

  description:
    "Analyze your LLM API spending, compare model costs, and discover opportunities to reduce AI expenditure with TokenPilot.",

  applicationName: "TokenPilot",

  keywords: [
    "LLM cost calculator",
    "AI cost optimization",
    "LLM API pricing",
    "token cost calculator",
    "prompt caching",
    "model routing",
    "Meterline",
  ],

  openGraph: {
    title: "TokenPilot — LLM Cost Optimizer",
    description:
      "Discover smarter ways to reduce your LLM API spending.",
    type: "website",
    siteName: "TokenPilot",
  },

  twitter: {
    card: "summary_large_image",
    title: "TokenPilot — LLM Cost Optimizer",
    description:
      "Compare models and discover potential savings on your AI workloads.",
  },

  robots: {
    index: true,
    follow: true,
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
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
