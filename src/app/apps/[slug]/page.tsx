import { notFound } from 'next/navigation';
import { getLearningApp, learningApps } from '@/data/apps';
import { learningBatches } from '@/data/batches';
import AppHomeClient from './AppHomeClient';

export const dynamicParams = false;

export function generateStaticParams() {
  return learningApps.map(app => ({ slug: app.slug }));
}

export default async function AppHomePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const app = getLearningApp(slug);
  if (!app) notFound();

  const batches = learningBatches.filter(batch => batch.appSlug === app.slug && batch.active);
  return <AppHomeClient app={app} batches={batches} />;
}
