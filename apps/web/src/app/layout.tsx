import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { TRPCReactProvider } from "@/components/trpc-provider";
import { CookieConsent } from "@/components/cookie-consent";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FinOpenPOS",
  description: "Open-source point of sale system",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const messages = await getMessages();

  // Em produção (DATABASE_URL) não existe conta de demonstração, e o cadastro
  // pode estar fechado (SIGNUP_DISABLED). As telas de entrada escondem o que
  // não se aplica a partir destes atributos.
  const demoAccount = process.env.DATABASE_URL ? "off" : "on";
  const signup = process.env.SIGNUP_DISABLED === "true" ? "closed" : "open";

  return (
    <html lang={locale} data-demo-account={demoAccount} data-signup={signup}>
      <body className={inter.className}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <TRPCReactProvider>
            <main>{children}</main>
            <Toaster richColors position="bottom-right" />
            <CookieConsent />
          </TRPCReactProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
