import type { Metadata } from "next";
import { RootProviders } from "@/layouts/root-providers";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Entrar | Party Hug",
  description: "Acesse sua conta Party Hug.",
  icons: {
    icon: [{ url: "/brand/party-hug-icon.png", type: "image/png" }],
    apple: "/brand/party-hug-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('party-hug-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t;document.documentElement.style.colorScheme=t}catch(e){document.documentElement.dataset.theme='dark'}})()` }} />
      </head>
      <body className="min-h-full flex flex-col">
        <RootProviders>{children}</RootProviders>
      </body>
    </html>
  );
}
