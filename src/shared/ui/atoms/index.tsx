import NextLink from "next/link";
import NextImage from "next/image";
import type { ComponentProps } from "react";

const join = (...values: (string | undefined)[]) =>
  values.filter(Boolean).join(" ");

export function Button({
  className,
  variant = "primary",
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "ghost" }) {
  return (
    <button
      type={type}
      className={join(
        "rounded-control font-bold motion-safe:transition-colors motion-safe:duration-(--shop-duration-fast) motion-safe:ease-shop focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        variant === "primary"
          ? "bg-brand text-on-brand hover:bg-brand-hover px-5 py-3"
          : "px-3 py-2 hover:bg-surface-hover",
        className,
      )}
      {...props}
    />
  );
}
export function Link({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      className={join(
        "focus-visible:outline-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={join(
        "w-full rounded-control border border-border-strong bg-surface px-4 py-3 text-content focus-visible:outline-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    />
  );
}
export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={join("text-sm font-bold", className)} {...props} />;
}
export function Text({ className, ...props }: ComponentProps<"p">) {
  return <p className={className} {...props} />;
}
export function Heading({
  level = 2,
  className,
  ...props
}: ComponentProps<"h1"> & { level?: 1 | 2 | 3 }) {
  const Tag = `h${level}` as "h1" | "h2" | "h3";
  return <Tag className={className} {...props} />;
}
export function Box({ className, ...props }: ComponentProps<"div">) {
  return <div className={className} {...props} />;
}
export function Form(props: ComponentProps<"form">) {
  return <form {...props} />;
}
export function Dialog({ className, ...props }: ComponentProps<"dialog">) {
  return (
    <dialog
      className={join(
        "m-auto w-[calc(100%-2rem)] max-w-md rounded-card bg-surface p-6 text-right text-content shadow-dialog backdrop:bg-overlay",
        className,
      )}
      {...props}
    />
  );
}
export function Section(props: ComponentProps<"section">) {
  return <section {...props} />;
}
export function Main(props: ComponentProps<"main">) {
  return <main {...props} />;
}
export function HeaderElement(props: ComponentProps<"header">) {
  return <header {...props} />;
}
export function FooterElement(props: ComponentProps<"footer">) {
  return <footer {...props} />;
}
export function Nav(props: ComponentProps<"nav">) {
  return <nav {...props} />;
}
export function Article(props: ComponentProps<"article">) {
  return <article {...props} />;
}

export function InternalLink(props: ComponentProps<typeof NextLink>) {
  return <NextLink {...props} />;
}
export function Image(props: ComponentProps<typeof NextImage>) {
  return <NextImage {...props} />;
}
export function InlineText(props: ComponentProps<"span">) {
  return <span {...props} />;
}
export function Details(props: ComponentProps<"details">) {
  return <details {...props} />;
}
export function Summary(props: ComponentProps<"summary">) {
  return <summary {...props} />;
}
