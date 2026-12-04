type Environment = Readonly<Record<string, string | undefined>>;
export type AdPlacement = 'directory' | 'calculator';

export function authorizedAds(site: string | undefined, env: Environment) {
  const publisher = env.ADSENSE_PUBLISHER;
  if (!site || env.WORKERS_CI_BRANCH !== 'main' || env.ADSENSE_ENABLED !== 'true' ||
    !publisher || !/^ca-pub-\d{16}$/.test(publisher)) return undefined;
  const origin = site ? new URL(site).origin : undefined;
  if (!origin?.startsWith('https://') || env.ADSENSE_ALLOWED_ORIGIN !== origin) return undefined;
  const raw = { directory: env.ADSENSE_DIRECTORY_SLOT, calculator: env.ADSENSE_CALCULATOR_SLOT };
  const slots = Object.fromEntries(Object.entries(raw).filter(([, value]) => value && /^\d{10}$/.test(value))) as
    Partial<Record<AdPlacement, string>>;
  if (!Object.keys(slots).length) return undefined;
  return { publisher, origin, slots };
}

export function authorizedSeller(publisher: string) {
  return `google.com, ${publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n`;
}

export function publishedContact(site: string | undefined, email: string | undefined) {
  if (!site || !email || email.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return undefined;
  return email;
}
