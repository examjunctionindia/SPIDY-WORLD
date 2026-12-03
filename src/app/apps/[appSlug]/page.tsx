import { notFound } from 'next/navigation';
import { getLearningApp, learningApps } from '@/data/apps';
import AppMenuHeader from './AppMenuHeader';
import AppWebsitePreview from './AppWebsitePreview';
import BatchDirectoryClient from './batches/BatchDirectoryClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return learningApps.map((app) => ({ appSlug: app.slug }));
}

export default async function LearningAppPage({ params }: { params: Promise<{ appSlug: string }> }) {
  const { appSlug } = await params;
  const app = getLearningApp(appSlug);
  if (!app) notFound();

  return (
    <main className="site-shell app-site app-home-page">
      <AppMenuHeader app={app} />
      <AppWebsitePreview appId={app.slug} appName={app.name} />
      <BatchDirectoryClient appSlug={app.slug} embedded />
    </main>
  );
}
