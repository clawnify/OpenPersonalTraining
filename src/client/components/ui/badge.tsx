import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// A badge is a SIGNAL: tint fill, same-hue text at medium weight, no border.
// Every pill is 20px tall with 13px text.
const badgeVariants = cva(
  "inline-flex h-5 items-center rounded-full px-2 text-[0.8125rem] font-medium leading-5 whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-info-tint text-info",
        secondary: "bg-secondary text-muted-foreground",
        destructive: "bg-destructive-tint text-destructive",
        outline: "bg-secondary text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
