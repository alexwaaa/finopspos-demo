"use client";

import { login } from "./actions";
import { Label } from "@finopenpos/ui/components/label";
import { Input } from "@finopenpos/ui/components/input";
import Link from "next/link";
import { Button } from "@finopenpos/ui/components/button";
import { Card } from "@finopenpos/ui/components/card";
import { MountainIcon } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";

// Entrada "cartão central" (keyframes em globals.css): tudo acontece no mesmo
// ponto — o logo se desenha no topo, o nome entra em foco, o cartão sobe logo
// abaixo e o botão Entrar fecha a sequência. Cada etapa só define o seu atraso.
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
    <div className="login-stage relative flex min-h-screen items-center justify-center bg-foreground p-6">
      <div className="absolute top-4 right-4 z-30 text-background">
        <LocaleSwitcher />
      </div>
      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-background">
          <MountainIcon className="login-logo h-14 w-14" strokeWidth={1.5} />
          <span
            className="login-focus text-2xl font-bold tracking-tight"
            style={delay(350)}
          >
            FinOpenPOS
          </span>
        </div>
        <Card className="login-rise w-full p-6" style={delay(550)}>
          <div className="space-y-6">
            <div className="login-item space-y-2" style={delay(650)}>
              <h2 className="text-2xl font-bold">{t("title")}</h2>
              <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
            </div>
            <form className="space-y-6">
              <div className="space-y-4">
                <div className="login-item grid gap-2" style={delay(720)}>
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
                <div className="login-item grid gap-2" style={delay(790)}>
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
                  style={delay(1050)}
                  formAction={login}
                >
                  {t("submit")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="login-item w-full [[data-demo-account=off]_&]:hidden"
                  style={delay(860)}
                  onClick={fillDemo}
                >
                  {t("fillDemo")}
                </Button>
                <p
                  className="login-item text-sm text-muted-foreground [[data-signup=closed]_&]:hidden"
                  style={delay(920)}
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
        </Card>
      </div>
    </div>
  );
}
