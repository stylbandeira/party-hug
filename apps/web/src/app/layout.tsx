import type { Metadata } from "next";
import { RootProviders } from "@/layouts/root-providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Entrar | Party Hug",
  description: "Acesse sua conta Party Hug.",
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "any" },
      { url: "/brand/party-hug-icon.png", type: "image/png" },
    ],
    apple: "/brand/party-hug-icon.png",
    shortcut: "/brand/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <RootProviders>{children}</RootProviders>
      </body>
    </html>
  );
}
