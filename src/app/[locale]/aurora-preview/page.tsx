import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AuroraPage } from '@/page-layer/aurora-page';

export const metadata: Metadata = {
  title: 'Aurora Engine',
  robots: { index: false, follow: false },
};

export default async function AuroraPreviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  if (process.env.NODE_ENV !== 'development') notFound();

  const { locale } = await params;
  return <AuroraPage locale={locale} />;
}
