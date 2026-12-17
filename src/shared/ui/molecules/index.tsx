import type { ComponentProps } from "react";
import { Article, Box, Heading, Input, Label, Link, Nav, Text } from "../atoms";

export function Navigation({
  links,
  label,
  className,
}: {
  links: { href: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <Nav aria-label={label} className={className}>
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="hover:text-brand">
          {link.label}
        </Link>
      ))}
    </Nav>
  );
}
export function FormField({
  label,
  id,
  ...props
}: ComponentProps<typeof Input> & { label: string; id: string }) {
  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </>
  );
}
export function ContentCard({
  title,
  description,
  tone,
}: {
  title: string;
  description: string;
  tone: "brand" | "warning" | "success";
}) {
  const colors = {
    brand: "bg-accent-brand",
    warning: "bg-accent-warning",
    success: "bg-accent-success",
  };
  return (
    <Article className="overflow-hidden rounded-card bg-surface shadow-card">
      <Box aria-hidden="true" className={`h-40 ${colors[tone]}`} />
      <Box className="p-5">
        <Heading level={3} className="font-bold">
          {title}
        </Heading>
        <Text className="mt-2 text-sm leading-7 text-content-muted">
          {description}
        </Text>
      </Box>
    </Article>
  );
}

export { AsyncState } from "./async-state";
