import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PanelFlow — CBZ to PDF Converter",
  description: "Convert comic book archives into beautifully ordered PDF files. Fast, private, and free.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
