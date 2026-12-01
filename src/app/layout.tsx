import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { WorkspaceProvider } from "@/context/WorkspaceContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "DevOpsMinders GrowthOS AI",
  description:
    "GrowthOS AI MVP — Content Studio, Publishing Calendar, Market Research, Leads & CRM, Analytics, and Brand Settings.",
  icons: {
    icon: "/devopsminders-logo.jpg",
    apple: "/devopsminders-logo.jpg",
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
      className={`${inter.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-offwhite text-forest font-sans"
      >
        <WorkspaceProvider>
          <AppShell>{children}</AppShell>
        </WorkspaceProvider>
      </body>
    </html>
  );
}
