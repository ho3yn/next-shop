import { PaymentPage } from "@/views/payment";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PaymentPage id={id} />;
}
