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

const features = [
  { key: "featureSales", icon: ShoppingCartIcon },
  { key: "featureStock", icon: PackageIcon },
  { key: "featureReports", icon: BarChart3Icon },
] as const;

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
      <div className="absolute top-4 right-4">
        <LocaleSwitcher />
      </div>
      <aside className="relative hidden flex-col justify-between bg-muted bg-[url('/login-sky.svg')] bg-cover bg-center p-10 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/60 to-transparent"
        />
        <div className="relative flex items-center gap-2 text-lg font-semibold">
          <MountainIcon className="h-6 w-6" />
          <span>FinOpenPOS</span>
        </div>
        <div className="relative space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{t("brandTitle")}</h1>
            <p className="text-muted-foreground">{t("brandSubtitle")}</p>
          </div>
          <ul className="space-y-4">
            {features.map(({ key, icon: Icon }) => (
              <li key={key} className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-background">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="pt-1.5 text-sm">{t(key)}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-muted-foreground">
          {t("brandFooter")}
        </p>
      </aside>
      <div className="flex items-center justify-center p-6 lg:p-10">
        <div className="w-full max-w-sm space-y-6">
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
                className="w-full"
                onClick={fillDemo}
              >
                {t("fillDemo")}
              </Button>
              <p className="text-sm text-muted-foreground">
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
  );
}
