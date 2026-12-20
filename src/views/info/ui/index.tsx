"use client";
import {
  Box,
  Details,
  HeaderElement,
  Heading,
  Link,
  Section,
  Summary,
  Text,
} from "@/shared/ui";
import { useQuery } from "@tanstack/react-query";
import { infoQueryKeys } from "../api/query-keys";
import { AsyncState, RefetchWarning } from "@/shared/ui";
import { getAbout, getContact, getFaq } from "../api";
function Intro({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro: string;
}) {
  return (
    <HeaderElement className="max-w-3xl">
      <Text className="text-sm font-bold text-brand">{eyebrow}</Text>
      <Heading
        level={1}
        className="mt-4 text-3xl font-black leading-tight sm:text-5xl"
      >
        {title}
      </Heading>
      <Text className="mt-6 text-lg leading-9 text-content-muted">{intro}</Text>
    </HeaderElement>
  );
}
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function AboutPage() {
  const r = useQuery({ queryKey: infoQueryKeys.about, queryFn: getAbout });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <Box className={container}>
          {r.isRefetchError && (
            <RefetchWarning onRetry={() => void r.refetch()} />
          )}
          <Intro {...r.data} />
          <Box className="mt-12 grid gap-5 md:grid-cols-2">
            {r.data.sections.map((s) => (
              <Section
                key={s.title}
                className="rounded-card border border-border bg-surface p-7"
              >
                <Heading level={2} className="text-xl font-bold">
                  {s.title}
                </Heading>
                <Text className="mt-4 leading-8 text-content-muted">
                  {s.body}
                </Text>
              </Section>
            ))}
          </Box>
        </Box>
      )}
    </>
  );
}
export function ContactPage() {
  const r = useQuery({ queryKey: infoQueryKeys.contact, queryFn: getContact });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <Box className={container}>
          {r.isRefetchError && (
            <RefetchWarning onRetry={() => void r.refetch()} />
          )}
          <Intro {...r.data} />
          <Box className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {r.data.items.map((item) => (
              <Section
                key={item.label}
                className="rounded-card border border-border bg-surface p-6"
              >
                <Heading level={2} className="font-bold">
                  {item.label}
                </Heading>
                <Text className="mt-4 break-words leading-8 text-content-muted">
                  {item.href ? (
                    <Link
                      href={item.href}
                      className="text-brand hover:underline"
                      dir="ltr"
                    >
                      {item.value}
                    </Link>
                  ) : (
                    item.value
                  )}
                </Text>
              </Section>
            ))}
          </Box>
          <Text className="mt-6 text-sm text-content-muted">{r.data.note}</Text>
        </Box>
      )}
    </>
  );
}
export function FaqPage() {
  const r = useQuery({ queryKey: infoQueryKeys.faq, queryFn: getFaq });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <Box className={container}>
          {r.isRefetchError && (
            <RefetchWarning onRetry={() => void r.refetch()} />
          )}
          <Intro {...r.data} />
          <Box className="mt-12 grid max-w-3xl gap-3">
            {r.data.items.map((item) => (
              <Details
                key={item.question}
                className="rounded-card border border-border bg-surface p-5"
              >
                <Summary className="cursor-pointer font-bold leading-8">
                  {item.question}
                </Summary>
                <Text className="mt-3 leading-8 text-content-muted">
                  {item.answer}
                </Text>
              </Details>
            ))}
          </Box>
        </Box>
      )}
    </>
  );
}
