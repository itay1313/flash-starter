import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontStylesheet } from "@/lib/genome/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flash Starter",
  description: "A Next.js starter for Claude Code, built on a Flash Genome.",
};

/** Follows the reader's light or dark preference before the first paint. */
const colorScheme = `try{if(matchMedia('(prefers-color-scheme: dark)').matches)document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: colorScheme }} />
        {fontStylesheet ? (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link rel="stylesheet" href={fontStylesheet} />
          </>
        ) : null}
      </head>
      <body>{children}</body>
    </html>
  );
}
