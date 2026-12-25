"use client";

import "@/components/developer-pro/sheet/company-mark.css";
import { cn } from "@/lib/utils";

/** Bare company mark — object-contain. Decorative (empty alt). */
export function CompanyMark({
  src,
  name,
  size = "md",
  variant = "plain",
  className,
}: {
  src: string;
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  /** `plain` = logo only · `tile` = soft field, no black border */
  variant?: "tile" | "plain";
  className?: string;
}) {
  const box =
    size === "sm"
      ? "h-8 w-8"
      : size === "md"
        ? "h-8 w-8"
        : size === "lg"
          ? "h-11 w-11 sm:h-12 sm:w-12"
          : "h-12 w-12 sm:h-14 sm:w-14";

  const cover =
    /flipkart/i.test(src) ||
    /flipkart/i.test(name) ||
    /deshaw/i.test(src) ||
    /d\.?\s*e\.?\s*shaw/i.test(name) ||
    /meesho/i.test(src) ||
    /meesho/i.test(name) ||
    /phonepe/i.test(src) ||
    /phonepe/i.test(name) ||
    /uber/i.test(src) ||
    /uber/i.test(name) ||
    /deloitte/i.test(src) ||
    /oracle/i.test(src);
  const wide =
    /amazon/i.test(src) ||
    /amazon/i.test(name) ||
    /medianet\.png/i.test(src) ||
    /media\.net/i.test(name);

  if (variant === "plain") {
    return (
      <span
        className={cn(
          "company-mark inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md",
          box,
          className,
        )}
      >
        <img
          src={src}
          alt=""
          title={name}
          width={64}
          height={64}
          draggable={false}
          className={cn(
            "object-center",
            cover
              ? "h-full w-full object-cover"
              : wide
                ? "h-[92%] w-[92%] object-contain"
                : "h-full w-full object-contain",
          )}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "company-mark inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md",
        "border border-rule/70",
        box,
        className,
      )}
    >
      <img
        src={src}
        alt=""
        title={name}
        width={64}
        height={64}
        draggable={false}
        className="h-[78%] w-[78%] object-contain object-center"
      />
    </span>
  );
}
