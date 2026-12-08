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
  metadataBase: new URL("https://devopsmindersmanagemnet.vercel.app"),
  title: {
    default: "DevOpsMinders GrowthOS AI",
    template: "%s · DevOpsMinders GrowthOS AI",
  },
  description:
    "Multi-tenant GrowthOS AI SaaS — Product Catalog & Intent Tracking, Content Studio, Publishing Calendar, Leads & CRM, and Brand Settings.",
  openGraph: {
    title: "DevOpsMinders GrowthOS AI",
    description:
      "Multi-tenant GrowthOS AI SaaS — Product Catalog, Content Studio, Calendar, Leads & CRM, and Brand Settings.",
    url: "https://devopsmindersmanagemnet.vercel.app",
    siteName: "DevOpsMinders GrowthOS AI",
    images: [
      {
        url: "/devopsminders-logo.jpg",
        width: 512,
        height: 512,
        alt: "DevOpsMinders GrowthOS AI",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "DevOpsMinders GrowthOS AI",
    description:
      "Multi-tenant GrowthOS AI SaaS — Product Catalog, Content Studio, Leads & CRM.",
    images: ["/devopsminders-logo.jpg"],
  },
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
