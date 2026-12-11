import { approvedReleaseContext, approvedOrigin } from './publication.mjs';
type Environment = Readonly<Record<string, string | undefined>>;
export type AdPlacement = 'directory' | 'calculator';

function authorizedPublisher(site: string | undefined, env: Environment) {
  const publisher = env.ADSENSE_PUBLISHER;
  if (!site || !URL.canParse(site) || env.WORKERS_CI_BRANCH !== 'main' || !publisher || !/^ca-pub-\d{16}$/.test(publisher)) {
    return undefined;
  }
  const origin = new URL(site).origin;
  if (!origin.startsWith('https://') || env.ADSENSE_ALLOWED_ORIGIN !== origin) return undefined;
  return { origin, publisher };
}

export function authorizedAds(site: string | undefined, env: Environment) {
  if (env.ADSENSE_ENABLED !== 'true') return undefined;
  const config = authorizedPublisher(site, env);
  if (!config) return undefined;
  const raw = { directory: env.ADSENSE_DIRECTORY_SLOT, calculator: env.ADSENSE_CALCULATOR_SLOT };
  const slots = Object.fromEntries(Object.entries(raw).filter(([, value]) => value && /^\d{10}$/.test(value))) as
    Partial<Record<AdPlacement, string>>;
  if (!Object.keys(slots).length) return undefined;
  return { ...config, slots };
}

export function authorizedAdsTxt(site: string | undefined, env: Environment): string | undefined {
  // This separately approved release path authorizes only the seller file, never ads.
  if (env.ADSENSE_VERIFY_SELLER === 'true' && env.ADSENSE_ENABLED === 'false' &&
      approvedReleaseContext(env) && site && URL.canParse(site) &&
      new URL(site).origin === approvedOrigin(env)) {
    const publisher = env.ADSENSE_PUBLISHER;
    if (env.ADSENSE_ALLOWED_ORIGIN === 'https://buildprepkit.com' && publisher && /^ca-pub-\d{16}$/.test(publisher)) {
      return authorizedSeller(publisher);
    }
    return undefined;
  }
  const config = env.ADSENSE_VERIFY_SELLER === 'true' ? authorizedPublisher(site, env) : authorizedAds(site, env);
  return config && authorizedSeller(config.publisher);
}

export function authorizedSeller(publisher: string) {
  return `google.com, ${publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n`;
}

export function publishedContact(site: string | undefined, email: string | undefined) {
  if (!site || !email || email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return undefined;
  return email;
}
