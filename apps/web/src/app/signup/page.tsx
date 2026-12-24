"use client";

import { signup } from "./actions";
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
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";

const features = [
  { key: "featureSales", icon: ShoppingCartIcon },
  { key: "featureStock", icon: PackageIcon },
  { key: "featureReports", icon: BarChart3Icon },
] as const;

export default function SignupPage() {
  const t = useTranslations("signup");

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
                <Label htmlFor="name">{t("name")}</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder={t("namePlaceholder")}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">{t("email")}</Label>
                <Input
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
                  id="password"
                  name="password"
                  type="password"
                  placeholder={t("passwordPlaceholder")}
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <Button className="w-full" formAction={signup}>
                {t("submit")}
              </Button>
              <p className="text-sm text-muted-foreground">
                {t("hasAccount")}{" "}
                <Link
                  href="/login"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {t("logIn")}
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
