import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 font-mono",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground",
        // Cybersecurity severity badges
        high: "border-destructive/50 bg-destructive/20 text-destructive shadow-[0_0_15px_hsl(var(--destructive)/0.3)]",
        medium: "border-warning/50 bg-warning/20 text-warning shadow-[0_0_15px_hsl(var(--warning)/0.2)]",
        low: "border-success/50 bg-success/20 text-success shadow-[0_0_15px_hsl(var(--success)/0.2)]",
        info: "border-primary/50 bg-primary/20 text-primary shadow-[0_0_15px_hsl(var(--primary)/0.2)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
