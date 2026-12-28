import { DashboardProductEditor } from "@/views/dashboard-products";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DashboardProductEditor slug={slug} />;
}
