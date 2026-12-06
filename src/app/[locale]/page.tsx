import { AuroraPage } from '@/page-layer/aurora-page';

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <AuroraPage locale={locale} />;
}
