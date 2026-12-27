import { cn } from "@/lib/utils";
import { mentrCard, mentrCardHover } from "@/lib/design";
import type { HTMLAttributes } from "react";

export function Card({
  className,
  hover = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(mentrCard, hover && mentrCardHover, className)}
      {...props}
    />
  );
}
