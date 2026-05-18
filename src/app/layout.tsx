import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FormCraft - No-Code Form Builder",
  description: "Build forms visually, share public links, collect and analyze responses.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
