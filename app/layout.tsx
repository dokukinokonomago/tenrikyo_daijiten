import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "天理教AI大辞典",
  description: "登録済み資料に基づく天理教の検索・相談支援MVP",
  icons: {
    icon: "/icon.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
