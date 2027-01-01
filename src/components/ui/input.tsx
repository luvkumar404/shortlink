import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn(
    "h-12 w-full min-w-0 rounded-xl border border-[#dedeea] bg-white px-4 text-base font-normal shadow-xs outline-none placeholder:text-[#9092a6] focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-violet-100 md:text-sm",
    className
  )} {...props} />;
}
