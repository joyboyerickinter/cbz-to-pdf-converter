import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JBE CBZ Converter — Fast & Private CBZ to PDF",
  description: "JBE CBZ Converter by JBE Digital. Convert comic book archives into beautifully ordered PDF files — fast, private, and free.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
