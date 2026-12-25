"use client";

import { Loader2Icon, MountainIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/lib/trpc/client";
import { BrandTag } from "@/components/brand-tag";

export default function EntrandoPage() {
  const t = useTranslations("entering");
  const router = useRouter();
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  useEffect(() => {
    // `?preview` keeps the screen still, for design review.
    if (new URLSearchParams(window.location.search).has("preview")) return;

    let cancelled = false;
    router.prefetch("/admin");
    // Load the Painel data behind the curtain, then reveal it ready.
    queryClient
      .prefetchQuery(trpc.dashboard.stats.queryOptions())
      .finally(() => {
        if (!cancelled) router.replace("/admin");
      });

    return () => {
      cancelled = true;
    };
  }, [router, queryClient, trpc]);

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-foreground p-6 text-background">
      <div
        role="status"
        aria-live="polite"
        className="relative flex flex-col items-center gap-6 text-center"
      >
        <div className="flex flex-col items-center gap-4">
          <MountainIcon className="h-24 w-24" strokeWidth={1.5} />
          <span className="text-5xl font-bold tracking-tight">FinOpenPOS</span>
        </div>
        <h1 className="text-3xl font-bold">{t("title")}</h1>
        <BrandTag as="div" icon={Loader2Icon} iconClassName="animate-spin">
          {t("subtitle")}
        </BrandTag>
      </div>
    </div>
  );
}
