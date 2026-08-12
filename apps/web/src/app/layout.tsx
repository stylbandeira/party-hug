import type { Metadata } from "next";
import { RootProviders } from "@/layouts/root-providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Entrar | Party Hug",
  description: "Acesse sua conta Party Hug.",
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
