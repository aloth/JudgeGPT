import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://judgegpt.alexloth.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "JudgeGPT — Can You Spot AI-Generated Fake News?",
  description:
    "Interactive Human vs. AI and Legit vs. Fake news detection quiz and open disinformation research platform.",
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "JudgeGPT — Can You Spot AI-Generated Fake News?",
    description:
      "Play the Daily News Quiz, compare your accuracy against the crowd, and help advance open disinformation research.",
    images: ["/api/og?hm=80&lf=80&n=5&streak=3&mode=Daily+Quiz"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JudgeGPT — Can You Spot AI-Generated Fake News?",
    description:
      "Evaluate 5 news fragments in 2 minutes. Instant ground-truth reveals & crowd benchmarks.",
    images: ["/api/og?hm=80&lf=80&n=5&streak=3&mode=Daily+Quiz"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0891b2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`}>
      <body className="min-h-screen bg-[#faf9f6] text-slate-900 font-sans antialiased selection:bg-cyan-100 selection:text-cyan-950">
        {children}
      </body>
    </html>
  );
}
