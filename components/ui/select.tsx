import type { SelectHTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <select
      className={cn(
        "w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-linkedin focus:outline-none focus:ring-2 focus:ring-linkedin/40",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
