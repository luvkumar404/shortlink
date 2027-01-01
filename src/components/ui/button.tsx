import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors focus-visible:ring-4 focus-visible:ring-violet-200 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4.5",
  { variants: {
      variant: {
        default: "bg-primary text-white hover:bg-violet-700 shadow-sm",
        outline: "border border-slate-200 bg-white hover:bg-violet-50",
        ghost: "text-slate-500 hover:bg-violet-50 hover:text-primary"
      },
      size: { default: "h-12 px-5", sm: "h-10 px-4", icon: "size-10" }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
);

export function Button({ className, variant, size, asChild, ...props }:
  React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
