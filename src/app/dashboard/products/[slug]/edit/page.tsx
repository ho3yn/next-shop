import { DashboardProductEditor } from "@/views/dashboard";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DashboardProductEditor slug={slug} />;
}
