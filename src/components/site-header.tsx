import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const LINKS = [
  { to: "/exams", label: "Examinations" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/analytics", label: "Analytics" },
] as const;

export function SiteHeader({ variant = "app" }: { variant?: "app" | "exam" }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-card">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
          <span className="grid size-9 place-items-center rounded-lg bg-navy font-display text-lg text-on-navy">P</span>
          <span className="font-display text-xl text-navy">PrepWise</span>
        </Link>
        {variant === "exam" ? (
          <p className="text-sm text-muted">Paper in progress</p>
        ) : (
          <>
            <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
              {LINKS.map((link) => {
                const active = path === link.to || path.startsWith(`${link.to}/`);
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-medium",
                      active ? "bg-paper text-navy" : "text-muted hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link to="/exams" className={cn(buttonStyles({ size: "sm" }), "ml-2")}>
                Get started
              </Link>
            </nav>
            <button
              type="button"
              className="grid size-11 place-items-center rounded-lg border border-line md:hidden"
              aria-expanded={open}
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </>
        )}
      </div>
      {open && variant === "app" ? (
        <nav className="border-t border-line px-4 py-3 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <Link key={link.to} to={link.to} className="rounded-lg px-3 py-3 text-base font-medium">
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
