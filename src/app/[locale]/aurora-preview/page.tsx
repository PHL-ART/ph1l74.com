import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AuroraPreview } from '@/page-layer/aurora-preview';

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
  return <AuroraPreview locale={locale} />;
}
