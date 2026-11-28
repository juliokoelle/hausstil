import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hausstil",
  description: "Paste a URL, get a living brand system every agent can use.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
