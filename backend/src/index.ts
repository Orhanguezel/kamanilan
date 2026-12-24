// src/index.ts
import { createApp } from './app';
import { env } from '@/core/env';
import { startAdCron } from '@/modules/ads/cron';
import { startNewsAggregatorCron } from '@/modules/newsAggregator/cron';
import { startPhotoDownloadCron } from '@/modules/photoQueue/cron';
import { startXmlFeedCron } from '@/modules/xmlFeeds/cron';

async function main() {
  const app: any = await createApp();

  const host = (process.env.HOST ?? '127.0.0.1') as string;

  await app.listen({ port: env.PORT, host });

  // Zamanlayicilar yalniz calisan sunucuda baslar; yayin denemesi createApp'i zamanlayicisiz kurar.
  // Haber toplayici bellek yogun olabilir; production'da env ile ayri worker'a alinabilir.
  if (process.env.NEWS_AGGREGATOR_CRON_ENABLED !== 'false') startNewsAggregatorCron();
  startXmlFeedCron();
  startPhotoDownloadCron();
  startAdCron(app);

  console.log(`API listening ${host}:${env.PORT}`);
}

main().catch((e) => {
  console.error('Server failed', e);
  process.exit(1);
});
