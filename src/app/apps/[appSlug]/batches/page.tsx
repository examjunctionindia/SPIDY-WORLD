import BatchDirectoryClient from './BatchDirectoryClient';
import { learningApps } from '@/data/apps';

export function generateStaticParams() {
  return learningApps.map((app) => ({ appSlug: app.slug }));
}

export default async function BatchDirectoryPage({ params }: { params: Promise<{ appSlug: string }> }) {
  const { appSlug } = await params;
  return <BatchDirectoryClient appSlug={appSlug} />;
}
