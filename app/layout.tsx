import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Struggle Detector — TAI Labs Prototype",
  description: "Detects where learners get stuck and auto-generates a targeted quiz.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
