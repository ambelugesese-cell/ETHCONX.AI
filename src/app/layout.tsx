import type { Metadata } from "next";
import type { ReactNode } from "react";
import "../styles.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "ETCONX.AI — Africa's Intelligent Digital Construction Ecosystem",
  description:
    "AI-powered platform connecting governments, contractors, consultants and suppliers across the entire infrastructure lifecycle — BIM, procurement, contracts, site, ESG and finance in one.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
