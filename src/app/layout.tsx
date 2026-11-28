import type { Metadata } from "next";
import "./globals.css";
import { themeScript } from "@/components/ThemeToggle.tsx";

export const metadata: Metadata = {
  title: "Hausstil",
  description: "Paste a URL, get a living brand system every agent can use.",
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
