import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "@/components/ThemeToggle.tsx";

export const metadata: Metadata = {
  title: "inherit.",
  description: "Every agent. Your identity. Paste a URL and every agent inherits your brand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
