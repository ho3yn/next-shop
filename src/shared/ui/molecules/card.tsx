import { createElement, type ComponentProps } from "react";
export function Card({
  as = "div",
  className = "",
  ...props
}: ComponentProps<"div"> & { as?: "div" | "li" | "article" | "section" }) {
  return createElement(as, {
    ...props,
    className: `rounded-card border border-border bg-surface ${className}`,
  });
}
