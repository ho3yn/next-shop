import type { ComponentProps } from "react";
import { Input, InternalLink, Label, Link, Nav } from "../atoms";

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
      {links.map((link) =>
        link.href.startsWith("/") && !link.href.startsWith("//") ? (
          <InternalLink
            key={link.href}
            href={link.href}
            className="hover:text-brand focus-visible:outline-2 focus-visible:outline-focus"
          >
            {link.label}
          </InternalLink>
        ) : (
          <Link key={link.href} href={link.href} className="hover:text-brand">
            {link.label}
          </Link>
        ),
      )}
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
export { AsyncState } from "./async-state";

export { RefetchWarning } from "./refetch-warning";

export { CategoryCheckboxGroup } from "./category-checkbox-group";
export { Pagination } from "./pagination";
export { Card } from "./card";
export { useControlledDialog } from "./use-controlled-dialog";
