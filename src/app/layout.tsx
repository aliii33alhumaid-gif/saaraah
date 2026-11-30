import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Noto_Kufi_Arabic, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";

const sans = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const display = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const mathFont = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-math",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مُعادِل — مختبر المعادلات الخطية",
  description:
    "أداة تفاعلية لحل أنظمة المعادلات الخطية باستخدام قاعدة كرامر، مع رسم بياني حي وشرح خطوة بخطوة مدعوم بالذكاء الاصطناعي.",
  keywords: ["المعادلات الخطية", "قاعدة كرامر", "المصفوفات", "المحددات", "رياضيات", "ذكاء اصطناعي"],
  authors: [{ name: "مُعادِل" }],
  icons: { icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg" },
  openGraph: {
    title: "مُعادِل — مختبر المعادلات الخطية",
    description: "حل ورسم وشرح أنظمة المعادلات الخطية في لحظة",
    siteName: "مُعادِل",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${display.variable} ${mathFont.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider>{children}</ThemeProvider>
        <Toaster position="bottom-center" offset={20} closeButton={false} />
      </body>
    </html>
  );
}
