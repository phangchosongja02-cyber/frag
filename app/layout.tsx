import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Frag — Game top-ups, done right",
  description: "Fast game top-ups, secure checkout, clear pricing, order tracking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="f-body bg-slate-950 text-white min-h-screen">{children}</body>
    </html>
  );
}
