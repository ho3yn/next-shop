"use client";
import { useQuery } from "@tanstack/react-query";
import { adminKeys, getDashboardSummary } from "@/entities/admin";
import { AsyncState, Box, Heading, Text } from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
export function DashboardSummary({ mobile }: { mobile: string }) {
  const query = useQuery({
    queryKey: adminKeys.summary(mobile),
    queryFn: getDashboardSummary,
    retry: false,
  });
  if (query.isPending) return <AsyncState />;
  if (!query.data)
    return <AsyncState error retry={() => void query.refetch()} />;
  const d = query.data;
  const cards = [
    { label: "فروش امروز", value: formatNumber(d.dailySales) + " تومان" },
    {
      label: "فروش ماه شمسی جاری",
      value: formatNumber(d.monthlySales) + " تومان",
    },
    { label: "سفارش‌های امروز", value: formatNumber(d.todayOrders) },
    { label: "کل سفارش‌ها", value: formatNumber(d.totalOrders) },
    {
      label: "سفارش‌های ارسال‌شده",
      value: d.shipped === null ? "نامشخص" : formatNumber(d.shipped),
    },
    { label: "کاربران", value: formatNumber(d.users) },
    { label: "محصولات کم‌موجود (۱ تا ۵)", value: formatNumber(d.lowStock) },
    { label: "محصولات ناموجود", value: formatNumber(d.outOfStock) },
  ];
  return (
    <Box>
      <Heading level={2} className="text-3xl font-black">
        خلاصه فروشگاه
      </Heading>
      <Text className="mt-3 text-content-muted">
        فروش بر اساس سفارش‌های پرداخت‌شده و تاریخ تهران محاسبه می‌شود. وضعیت
        ارسال هنوز در ماک ثبت نمی‌شود.
      </Text>
      <Box className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Box
            key={c.label}
            className="rounded-card border border-border bg-surface p-5"
          >
            <Text className="text-sm text-content-muted">{c.label}</Text>
            <Text className="mt-3 text-xl font-bold">{c.value}</Text>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
