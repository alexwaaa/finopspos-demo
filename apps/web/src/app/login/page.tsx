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
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { BrandTag } from "@/components/brand-tag";

const features = [
  { key: "featureSales", icon: ShoppingCartIcon },
  { key: "featureStock", icon: PackageIcon },
  { key: "featureReports", icon: BarChart3Icon },
] as const;

// Microinteração de entrada: o bloco do formulário surge centralizado (fade)
// e, em seguida, desliza para a direita revelando a coluna da marca.
const FADE_MS = 600;
const SLIDE_MS = 1800;
const slideTiming = {
  animationDelay: `${FADE_MS}ms`,
  animationDuration: `${SLIDE_MS}ms`,
  animationTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
};

export default function LoginPage() {
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const t = useTranslations("login");

  function fillDemo() {
    if (emailRef.current) emailRef.current.value = "test@example.com";
    if (passwordRef.current) passwordRef.current.value = "test1234";
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="absolute top-4 right-4 z-30">
        <LocaleSwitcher />
      </div>
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-foreground p-10 text-background lg:flex">
        <div className="relative flex flex-col items-start gap-4">
          <MountainIcon className="h-24 w-24" strokeWidth={1.5} />
          <span className="text-5xl font-bold tracking-tight">FinOpenPOS</span>
        </div>
        <div className="relative space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{t("brandTitle")}</h1>
            <p className="text-background/70">{t("brandSubtitle")}</p>
          </div>
          <ul className="flex flex-col items-start gap-3">
            {features.map(({ key, icon: Icon }) => (
              <BrandTag key={key} icon={Icon}>
                {t(key)}
              </BrandTag>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-background/70">
          {t("brandFooter")}
        </p>
        <div
          aria-hidden
          className="absolute inset-0 z-10 bg-background animate-out slide-out-to-right-full motion-reduce:hidden"
          style={{ ...slideTiming, animationFillMode: "forwards" }}
        />
      </aside>
      <div className="relative z-20 flex items-center justify-center p-6 lg:p-10">
        <div
          className="w-full max-w-sm lg:animate-in lg:slide-in-from-left-[25vw] motion-reduce:animate-none"
          style={{ ...slideTiming, animationFillMode: "backwards" }}
        >
        <div
          className="space-y-6 animate-in fade-in motion-reduce:animate-none"
          style={{
            animationDuration: `${FADE_MS}ms`,
            animationTimingFunction: "ease-out",
            animationFillMode: "backwards",
          }}
        >
          <div className="space-y-2">
            <MountainIcon className="h-8 w-8 lg:hidden" />
            <h2 className="text-2xl font-bold">{t("title")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>
          <form className="space-y-6">
            <div className="space-y-4">
              <div className="grid gap-2">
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
              <div className="grid gap-2">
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
              <Button className="w-full" formAction={login}>
                {t("submit")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full [[data-demo-account=off]_&]:hidden"
                onClick={fillDemo}
              >
                {t("fillDemo")}
              </Button>
              <p className="text-sm text-muted-foreground [[data-signup=closed]_&]:hidden">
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
