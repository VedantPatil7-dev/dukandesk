import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DukanDesk - Smart Counter & Gadget Repair OS",
  description: "Transparent counter terminal, visual parts breakdown, and shop ledger for electronics repair shops.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
