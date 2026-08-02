import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./premium.css";
import "./reference.css";
import "./impact.css";
import "./interactions.css";
import "./short-store.css";
import "./home-experience.css";

export const metadata: Metadata = {
  title: { default: "AvaliaCAR", template: "%s | AvaliaCAR" },
  description: "Avaliação automotiva rápida, visual e organizada.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#16A34A" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
