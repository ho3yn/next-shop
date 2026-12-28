import { DashboardArticleEditor } from "@/views/dashboard-articles";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DashboardArticleEditor slug={slug} />;
}
