import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sistem Manajemen Stok - Katalog Produk",
  description: "Sistem Manajemen Stok untuk Warehouse Alpha",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className="light">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-background text-on-surface antialiased" style={{ backgroundColor: "#f6fbf7" }}>
        {children}
      </body>
    </html>
  );
}
