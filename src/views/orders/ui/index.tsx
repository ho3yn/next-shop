"use client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/entities/session";
import { getOrder, getOrders, orderKeys } from "@/entities/order";
import { AccountLayout } from "@/widgets/account-layout";
import { SessionAccess } from "@/widgets/session-access";
import {
  AsyncState,
  Box,
  Button,
  Heading,
  InternalLink,
  Text,
} from "@/shared/ui";
import { formatNumber } from "@/shared/lib/format";
import { orderStatusLabels } from "@/shared/lib/order-status";
const date = (value: string) =>
  new Date(value).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
export function OrdersPage() {
  const user = useSession((s) => s.user);
  return (
    <SessionAccess
      title="حساب کاربری"
      backHref="/"
      backLabel="بازگشت به صفحه اصلی"
    >
      <AccountLayout active="orders">
        {user && <OrdersList mobile={user.mobile} />}
      </AccountLayout>
    </SessionAccess>
  );
}
function OrdersList({ mobile }: { mobile: string }) {
  const query = useQuery({
    queryKey: orderKeys.list(mobile),
    queryFn: getOrders,
    refetchOnMount: "always",
  });
  if (query.isPending) return <AsyncState />;
  if (!query.data)
    return (
      <Box role="alert">
        <Text>دریافت سفارش‌ها ممکن نشد.</Text>
        <Button onClick={() => void query.refetch()}>تلاش دوباره</Button>
      </Box>
    );
  return (
    <Box>
      <Heading level={2} className="mb-5 text-xl font-bold">
        سفارش‌های من
      </Heading>
      {query.data.length === 0 ? (
        <Text>هنوز سفارشی ثبت نکرده‌اید.</Text>
      ) : (
        <ul className="grid gap-3">
          {query.data.map((order) => (
            <li key={order.id}>
              <InternalLink
                href={`/account/orders/${order.id}`}
                className="grid gap-2 rounded-card border border-border bg-surface p-5 hover:bg-surface-hover sm:grid-cols-3"
              >
                <span>تاریخ: {date(order.createdAt)}</span>
                <span>مبلغ: {formatNumber(order.total)} تومان</span>
                <span>وضعیت: {orderStatusLabels[order.status]}</span>
                <span>
                  تعداد اقلام:{" "}
                  {formatNumber(
                    order.items.reduce((sum, item) => sum + item.quantity, 0),
                  )}
                </span>
              </InternalLink>
            </li>
          ))}
        </ul>
      )}
    </Box>
  );
}
export function OrderDetailPage({ id }: { id: string }) {
  const user = useSession((s) => s.user);
  return (
    <SessionAccess
      title="حساب کاربری"
      backHref="/"
      backLabel="بازگشت به صفحه اصلی"
    >
      <AccountLayout active="orders">
        {user && <OrderDetail mobile={user.mobile} id={id} />}
      </AccountLayout>
    </SessionAccess>
  );
}
function OrderDetail({ mobile, id }: { mobile: string; id: string }) {
  const query = useQuery({
    queryKey: orderKeys.detail(mobile, id),
    queryFn: () => getOrder(id),
    retry: false,
    refetchOnMount: "always",
  });
  if (query.isPending) return <AsyncState />;
  if (!query.data)
    return (
      <Box role="alert">
        <Text>سفارش یافت نشد یا دریافت آن ممکن نیست.</Text>
        <InternalLink href="/account/orders" className="text-brand underline">
          بازگشت به سفارش‌ها
        </InternalLink>
      </Box>
    );
  const order = query.data;
  return (
    <Box className="grid gap-6">
      <Heading level={2} className="text-xl font-bold">
        جزئیات سفارش
      </Heading>
      <Box className="grid gap-3 rounded-card border border-border bg-surface p-6">
        <Text>شماره سفارش: {order.id}</Text>
        <Text>تاریخ: {date(order.createdAt)}</Text>
        <Text>وضعیت: {orderStatusLabels[order.status]}</Text>
        <Text>
          تحویل‌گیرنده: {order.firstName} {order.lastName}
        </Text>
        <Text>آدرس ارسال: {order.address}</Text>
        <Text>
          روش پرداخت:{" "}
          {order.paymentMethod === "gateway-a"
            ? "درگاه نمایشی ۱"
            : "درگاه نمایشی ۲"}
        </Text>
      </Box>
      <Box className="rounded-card border border-border bg-surface p-6">
        <Heading level={3} className="mb-4 font-bold">
          اقلام سفارش
        </Heading>
        <ul className="grid gap-4">
          {order.items.map((item) => (
            <li key={item.slug} className="border-b border-border pb-3">
              <Text>{item.name}</Text>
              <Text className="mt-2 text-sm text-content-muted">
                {formatNumber(item.quantity)} عدد × {formatNumber(item.price)}{" "}
                تومان = {formatNumber(item.quantity * item.price)} تومان
              </Text>
            </li>
          ))}
        </ul>
        <Text className="mt-5 font-bold">
          جمع مبلغ: {formatNumber(order.total)} تومان
        </Text>
      </Box>
      <InternalLink href="/account/orders" className="text-brand underline">
        بازگشت به سفارش‌ها
      </InternalLink>
    </Box>
  );
}
