import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neon Courier",
  description: "A neon courier game prototype."
};

type RootLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
