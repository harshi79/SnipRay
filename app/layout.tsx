import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snapline — Beautiful images of your code",
  description:
    "Snapline turns any code snippet into a polished, shareable image. Pick a theme, tune the window, export a high-resolution PNG. Everything runs in your browser.",
  applicationName: "Snapline",
  keywords: [
    "code screenshot",
    "code image",
    "syntax highlighting",
    "snippet",
    "developer tools",
  ],
  openGraph: {
    title: "Snapline — Beautiful images of your code",
    description:
      "Turn any code snippet into a polished, shareable image. Themes, backgrounds, line numbers and high-resolution PNG export, entirely in the browser.",
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="app-backdrop min-h-dvh antialiased">{children}</body>
    </html>
  );
}
