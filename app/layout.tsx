import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Toolkit Digital Estratég.IA Pública",
  description: "Construa a estratégia de inteligência artificial da sua organização pública com nove canvases.",
  icons: { icon: "/material/simbolo-purple.png" },
};
export default function RootLayout({children}: Readonly<{children:React.ReactNode}>) {
 return <html lang="pt-BR" suppressHydrationWarning><head><link rel="stylesheet" href="/toolkit.css"/><link rel="stylesheet" href="/access.css"/><link rel="stylesheet" href="/editor.css"/></head><body>{children}</body></html>;
}
