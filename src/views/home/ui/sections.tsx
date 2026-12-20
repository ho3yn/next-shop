import { Article, Box, Heading, Link, Section, Text } from "@/shared/ui";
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
