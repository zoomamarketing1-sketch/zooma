import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

const cairo = Cairo({ 
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap"
});

export const metadata: Metadata = {
  title: "ZOOMA | Digital Growth Partner",
  description: "ZOOMA gives small businesses a professional website, consistent marketing designs, organized digital operations, and continuous support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable}>
      <body className="antialiased min-h-screen flex flex-col font-arabic">
        {children}
      </body>
    </html>
  );
}
