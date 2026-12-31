import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export function Shell({
  children,
  variant = "app",
}: {
  children: ReactNode;
  variant?: "app" | "exam";
}) {
  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <SiteHeader variant={variant} />
      <main className={cn("mx-auto w-full flex-1 px-4 py-8 sm:px-6", variant === "exam" ? "max-w-5xl" : "max-w-6xl")}>
        {children}
      </main>
      {variant === "app" ? <SiteFooter /> : null}
    </div>
  );
}
