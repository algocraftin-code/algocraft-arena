import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SiteHeader from "@/components/layout/site-header";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AlgoCraft Arena — Custom LeetCode, 1v1 Coding Battles & AI Interviewer",
  description:
    "Solve DSA problems in Java, JavaScript & Python, challenge friends in 1v1 ELO battles, and get FAANG-style Gemini AI code reviews.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}>
      <body className="min-h-full bg-[#060911] text-slate-100">
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
