import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plata — Financial infrastructure, simplified",
  description: "A unified interface for digital and tokenized assets."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
