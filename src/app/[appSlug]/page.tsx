import { notFound } from 'next/navigation';
import { getLearningApp, learningApps } from '@/data/apps';
import AppMenuHeader from '../apps/[appSlug]/AppMenuHeader';
import AppWebsitePreview from '../apps/[appSlug]/AppWebsitePreview';
import BatchDirectoryClient from '../apps/[appSlug]/batches/BatchDirectoryClient';

const activeAppSlugs = ['selectionway', 'carrierwill', 'vidyagram', 'parmar-ssc'];

export const dynamicParams = false;

export function generateStaticParams() {
  return learningApps.filter((app) => activeAppSlugs.includes(app.slug)).map((app) => ({ appSlug: app.slug }));
}

export default async function AppVisitorHome({ params }: { params: Promise<{ appSlug: string }> }) {
  const { appSlug } = await params;
  if (!activeAppSlugs.includes(appSlug)) notFound();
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
