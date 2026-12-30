"use client";

import { login } from "./actions";
import { Label } from "@finopenpos/ui/components/label";
import { Input } from "@finopenpos/ui/components/input";
import Link from "next/link";
import { Button } from "@finopenpos/ui/components/button";
import { MountainIcon } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import { useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";

// Entrada "palco e foco" (keyframes em globals.css): o cartão sobe, o logo se
// desenha, os campos aparecem e o botão Entrar fecha a sequência. Cada etapa
// só define o seu atraso; sem painel lateral, a sequência não precisa adiantar.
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
    <div
      className="login-stage relative flex min-h-screen items-center justify-center bg-foreground p-6"
      style={{ "--login-shift": "0ms" } as CSSProperties}
    >
      <div className="absolute top-4 right-4 z-30">
        <LocaleSwitcher />
      </div>
      <div
        className="login-rise w-full max-w-sm rounded-lg border bg-background p-8 text-foreground shadow-lg"
        style={delay(200)}
      >
        <div className="space-y-8">
          <div className="flex flex-col items-center gap-3">
            <MountainIcon className="login-logo h-12 w-12" strokeWidth={1.5} />
            <h1
              className="login-focus text-2xl font-bold tracking-tight"
              style={delay(600)}
            >
              FinOpenPOS
            </h1>
          </div>
          <form className="space-y-6">
            <div className="space-y-4">
              <div className="login-item grid gap-2" style={delay(700)}>
                <Label htmlFor="email">{t("email")}</Label>
                <Input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                />
              </div>
              <div className="login-item grid gap-2" style={delay(800)}>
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
            <div className="space-y-4">
              <Button
                className="login-cta w-full"
                style={delay(1000)}
                formAction={login}
              >
                {t("submit")}
              </Button>
              <div
                className="login-item flex items-center justify-between text-sm text-muted-foreground"
                style={delay(1150)}
              >
                <button
                  type="button"
                  className="underline-offset-4 hover:text-foreground hover:underline [[data-demo-account=off]_&]:hidden"
                  onClick={fillDemo}
                >
                  {t("demoLink")}
                </button>
                <Link
                  href="/signup"
                  className="underline-offset-4 hover:text-foreground hover:underline [[data-signup=closed]_&]:hidden"
                >
                  {t("createAccount")}
                </Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
