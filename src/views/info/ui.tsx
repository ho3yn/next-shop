"use client";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { AsyncState } from "@/shared/ui";
import { getAbout, getContact, getFaq } from "./api";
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
    <header className="max-w-3xl">
      <p className="text-sm font-bold text-brand">{eyebrow}</p>
      <h1 className="mt-4 text-3xl font-black leading-tight sm:text-5xl">
        {title}
      </h1>
      <p className="mt-6 text-lg leading-9 text-content-muted">{intro}</p>
    </header>
  );
}
const container = "mx-auto max-w-6xl px-5 py-16 sm:py-24";
export function AboutPage() {
  const r = useQuery({ queryKey: queryKeys.about, queryFn: getAbout });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : r.error || !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <div className={container}>
          <Intro {...r.data} />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {r.data.sections.map((s) => (
              <section
                key={s.title}
                className="rounded-card border border-border bg-surface p-7"
              >
                <h2 className="text-xl font-bold">{s.title}</h2>
                <p className="mt-4 leading-8 text-content-muted">{s.body}</p>
              </section>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
export function ContactPage() {
  const r = useQuery({ queryKey: queryKeys.contact, queryFn: getContact });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : r.error || !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <div className={container}>
          <Intro {...r.data} />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {r.data.items.map((item) => (
              <section
                key={item.label}
                className="rounded-card border border-border bg-surface p-6"
              >
                <h2 className="font-bold">{item.label}</h2>
                <p className="mt-4 break-words leading-8 text-content-muted">
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-brand hover:underline"
                      dir="ltr"
                    >
                      {item.value}
                    </a>
                  ) : (
                    item.value
                  )}
                </p>
              </section>
            ))}
          </div>
          <p className="mt-6 text-sm text-content-muted">{r.data.note}</p>
        </div>
      )}
    </>
  );
}
export function FaqPage() {
  const r = useQuery({ queryKey: queryKeys.faq, queryFn: getFaq });
  return (
    <>
      {r.isPending ? (
        <AsyncState />
      ) : r.error || !r.data ? (
        <AsyncState error retry={() => void r.refetch()} />
      ) : (
        <div className={container}>
          <Intro {...r.data} />
          <div className="mt-12 grid max-w-3xl gap-3">
            {r.data.items.map((item) => (
              <details
                key={item.question}
                className="rounded-card border border-border bg-surface p-5"
              >
                <summary className="cursor-pointer font-bold leading-8">
                  {item.question}
                </summary>
                <p className="mt-3 leading-8 text-content-muted">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
