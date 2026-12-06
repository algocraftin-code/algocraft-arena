import type { Metadata } from "next";
import { Chakra_Petch, Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/layout/site-header";
import "./globals.css";

const chakraPetch = Chakra_Petch({
  variable: "--font-display",
  weight: ["500", "600", "700"],
  subsets: ["latin"],
});
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AlgoCraft Arena — Live 1v1 Coding Battles, DSA Sheets & AI Interviewer",
  description:
    "Solve 20 Blind 75 & Striver DSA problems in Java, JavaScript & Python, race friends or @algo_bot in real-time SSE 1v1 duels, and get Gemini AI reviews.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${chakraPetch.variable} ${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#060913] text-slate-100 telemetry-grid-bg">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
