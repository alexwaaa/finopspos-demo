import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@finopenpos/ui/lib/utils";

type BrandTagProps = {
	icon: LucideIcon;
	iconClassName?: string;
	as?: "li" | "div";
	children: ReactNode;
};

/** Rounded tag used on the dark brand surfaces of the Entrada journey. */
export function BrandTag({
	icon: Icon,
	iconClassName,
	as: Tag = "li",
	children,
}: BrandTagProps) {
	return (
		<Tag className="flex items-center gap-2 rounded-full border border-background/20 px-4 py-2">
			<Icon className={cn("h-4 w-4 shrink-0", iconClassName)} />
			<span className="text-sm">{children}</span>
		</Tag>
	);
}
