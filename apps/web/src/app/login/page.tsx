"use client";

import { login } from "./actions";
import { Label } from "@finopenpos/ui/components/label";
import { Input } from "@finopenpos/ui/components/input";
import Link from "next/link";
import { Button } from "@finopenpos/ui/components/button";
import {
  BarChart3Icon,
  MountainIcon,
  PackageIcon,
  ShoppingCartIcon,
} from "lucide-react";
import { type CSSProperties, useRef } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { BrandTag } from "@/components/brand-tag";

const features = [
  { key: "featureSales", icon: ShoppingCartIcon },
  { key: "featureStock", icon: PackageIcon },
  { key: "featureReports", icon: BarChart3Icon },
] as const;

// Entrada "palco e foco" (keyframes em globals.css): o logo se desenha e entra
// em foco, título e selos saem do desfoque, o formulário sobe e o botão Entrar
// fecha a sequência. Cada etapa só define o seu atraso.
const delay = (ms: number) => ({ "--login-delay": `${ms}ms` }) as CSSProperties;

export default function LoginPage() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const t = useTranslations("login");

  function fillDemo() {
    if (emailRef.current) emailRef.current.value = "test@example.com";
    if (passwordRef.current) passwordRef.current.value = "test1234";
  }

  return (
    <div className="login-stage grid min-h-screen bg-background lg:grid-cols-2">
      <div className="absolute top-4 right-4 z-30">
        <LocaleSwitcher />
      </div>
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-10 text-background lg:flex">
        <div className="relative flex flex-col items-start gap-4">
          <MountainIcon className="login-logo h-24 w-24" strokeWidth={1.5} />
          <span
            className="login-focus text-5xl font-bold tracking-tight"
            style={delay(450)}
          >
            FinOpenPOS
          </span>
        </div>
        <div className="relative space-y-6">
          <div className="space-y-2">
            <h1 className="login-focus text-3xl font-bold" style={delay(950)}>
              {t("brandTitle")}
            </h1>
            <p className="login-focus text-background/70" style={delay(1050)}>
              {t("brandSubtitle")}
            </p>
          </div>
          <ul className="login-tags flex flex-col items-start gap-3">
            {features.map(({ key, icon: Icon }) => (
              <BrandTag key={key} icon={Icon}>
                {t(key)}
              </BrandTag>
            ))}
          </ul>
        </div>
        <p
          className="login-focus relative text-sm text-background/70"
          style={delay(1550)}
        >
          {t("brandFooter")}
        </p>
      </aside>
      <div className="relative z-20 flex items-center justify-center p-6 lg:p-10">
        <div className="login-rise w-full max-w-sm" style={delay(1250)}>
        <div className="space-y-6">
          <div className="login-item space-y-2" style={delay(1400)}>
            <MountainIcon className="h-8 w-8 lg:hidden" />
            <h2 className="text-2xl font-bold">{t("title")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>
          <form className="space-y-6">
            <div className="space-y-4">
              <div className="login-item grid gap-2" style={delay(1500)}>
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  placeholder={t("emailPlaceholder")}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="login-item grid gap-2" style={delay(1600)}>
                <Label htmlFor="password">{t("password")}</Label>
                <Input
                  ref={passwordRef}
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Button
                className="login-cta w-full"
                style={delay(1900)}
                formAction={login}
              >
                {t("submit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="login-item w-full [[data-demo-account=off]_&]:hidden"
                style={delay(1700)}
                onClick={fillDemo}
              >
                {t("fillDemo")}
              </Button>
              <p
                className="login-item text-sm text-muted-foreground [[data-signup=closed]_&]:hidden"
                style={delay(1750)}
              >
                {t("noAccount")}{" "}
                <Link
                  href="/signup"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {t("signUp")}
                </Link>
              </p>
            </div>
          </form>
        </div>
        </div>
      </div>
    </div>
  );
}
