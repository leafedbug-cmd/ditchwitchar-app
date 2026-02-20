import * as React from "react";
import { cn } from "@/lib/cn";

export const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-2xl border border-zinc-200/80 bg-white text-zinc-900 shadow-sm dark:border-zinc-800/80 dark:bg-zinc-950/80 dark:text-zinc-100",
        className,
      )}
      {...props}
    />
  ),
);
Card.displayName = "Card";
