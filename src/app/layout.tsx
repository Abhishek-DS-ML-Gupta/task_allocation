import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NexusRoute AI — Intelligent Human vs. AI Task Allocation",
  description:
    "Inspect incoming tasks, enforce safety guardrails, decompose multi-step projects, and route work across AI Agents, Hybrid Co-Pilot Review, and Human specialists.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-[#FAFAFA] text-[#000000] dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
