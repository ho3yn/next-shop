import type { ReactNode } from "react";
import { Box, Heading, Link, Section, Text } from "../atoms";
import { ContentCard } from "../molecules";

export function Hero({
  title,
  description,
  eyebrow,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  eyebrow: string;
  actionLabel: string;
  actionHref: string;
}) {
  return (
    <Section className="mx-auto max-w-6xl px-5 py-16 sm:py-24">
      <Text className="mb-4 text-sm font-bold text-brand">{eyebrow}</Text>
      <Heading
        level={1}
        className="max-w-3xl text-3xl font-black leading-tight sm:text-5xl"
      >
        {title}
      </Heading>
      <Text className="mt-5 max-w-2xl leading-8 text-content-muted">
        {description}
      </Text>
      <Link
        href={actionHref}
        className="mt-8 inline-block rounded-control bg-brand px-6 py-3 font-bold text-on-brand hover:bg-brand-hover"
      >
        {actionLabel}
      </Link>
    </Section>
  );
}
export function CardGrid({
  items,
  title,
  id,
}: {
  items: { title: string; description: string }[];
  title: string;
  id: string;
}) {
  const tones = ["brand", "warning", "success"] as const;
  return (
    <Section id={id} className="mx-auto max-w-6xl px-5 pb-20">
      <Heading className="mb-6 text-2xl font-bold">{title}</Heading>
      <Box className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <ContentCard
            key={`${item.title}-${index}`}
            {...item}
            tone={tones[index % tones.length]}
          />
        ))}
      </Box>
    </Section>
  );
}
export function DialogHeader({
  title,
  children,
}: {
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <Box className="flex items-center justify-between gap-4">
      {title}
      {children}
    </Box>
  );
}
