import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import { LiffProvider } from "@/components/LiffProvider";
import { APP_META } from "@/lib/constants";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${publicEnv.shopName} — ${APP_META.titleSuffix}`,
  description: APP_META.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2c1e16",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body
        className={`${notoSansThai.className} min-h-dvh overflow-x-hidden bg-[#faf7f2] text-[#2c1e16] antialiased pb-[env(safe-area-inset-bottom)]`}
      >
        <LiffProvider>{children}</LiffProvider>
      </body>
    </html>
  );
}
