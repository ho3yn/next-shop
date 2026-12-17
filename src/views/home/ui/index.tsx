"use client";
import { useEffect, useState } from "react";
import { getContent, type Content } from "@/shared/api";
import { Button, CardGrid, Hero, Text } from "@/shared/ui";
import { Header } from "@/widgets/header";
import { Footer } from "@/widgets/footer";
export function Home() {
  const [data, setData] = useState<Content | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError(false);
    getContent()
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  if (error)
    return (
      <div className="mx-auto max-w-xl p-8 text-center" role="alert">
        <Text>دریافت اطلاعات ممکن نشد.</Text>
        <Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>
          تلاش دوباره
        </Button>
      </div>
    );
  if (!data)
    return (
      <div className="p-8 text-center text-content-muted" role="status">
        در حال بارگذاری...
      </div>
    );
  return (
    <>
      <Hero
        title={data.home.title}
        description={data.home.description}
        eyebrow="به نکست شاپ خوش آمدید"
        actionLabel="دیدن نمونه‌ها"
        actionHref="#items"
      />
      <CardGrid id="items" title="نمونه‌های منتخب" items={data.home.items} />
    </>
  );
}
