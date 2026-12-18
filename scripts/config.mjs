/** @param {unknown} value @param {string} label @param {RegExp} pattern */
function text(value, label, pattern) {
  if (typeof value !== 'string' || value !== value.trim() || !pattern.test(value)) {
    throw new Error(`Invalid product configuration: ${label}.`);
  }
  return value;
}

/** @param {unknown} value @param {string} label */
function optionalText(value, label) {
  return value === null ? null : text(value, label, /^.{2,100}$/u);
}

/** @param {unknown} value @param {string} label @returns {Record<string, unknown>} */
function record(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`Invalid product configuration: ${label}.`);
  }
  return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value */
export function commercialOrigin(value) {
  const origin = text(value, 'canonical origin', /^https:\/\//);
  const parsed = new URL(origin);
  if (parsed.origin !== origin || !parsed.hostname.includes('.') || parsed.port ||
      parsed.hostname.endsWith('.workers.dev') || parsed.hostname.endsWith('.pages.dev') ||
      parsed.hostname.endsWith('.localhost') || /^[\d.]+$/.test(parsed.hostname)) {
    throw new Error('Production requires a canonical commercial HTTPS origin without a trailing slash.');
  }
  return origin;
}

/** @param {unknown} input */
export function readProduct(input) {
  const data = record(input, 'product');
  const slugPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
  const slug = text(data.slug, 'slug', slugPattern);
  const workerName = text(data.workerName, 'worker name', slugPattern);
  if (slug.length > 40 || workerName.length > 63) throw new Error('Slug or worker name is too long.');
  const name = text(data.name, 'name', /^.{2,60}$/u);
  const language = text(data.language, 'language', /^[a-z]{2,3}(?:-[A-Z]{2})?$/);
  const description = text(data.description, 'description', /^.{30,160}$/u);
  const accent = text(data.accent, 'accent color', /^#[\da-fA-F]{6}$/);
  const content = text(data.content, 'content stage', /^(demo|reviewed)$/);
  const origin = data.origin === null ? null : commercialOrigin(data.origin);
  const operator = optionalText(data.operator, 'operator');
  const contactEmail = data.contactEmail === null ? null : text(data.contactEmail, 'contact email', /^[\w.%+-]+@[\w.-]+\.[a-zA-Z]{2,}$/);
  const storageSuffix = text(data.storageSuffix, 'local storage suffix', slugPattern);
  const adsense = record(data.adsense, 'adsense');
  const publisher = adsense.publisher === null ? null : text(adsense.publisher, 'AdSense publisher', /^ca-pub-\d{16}$/);
  if (typeof adsense.sellerVerification !== 'boolean' || (adsense.sellerVerification && !publisher)) {
    throw new Error('Seller verification requires an AdSense publisher and a boolean setting.');
  }
  const consent = record(data.consent, 'consent');
  const consentMode = text(consent.mode, 'consent mode', /^(off|planned)$/);
  if (!Array.isArray(data.categories) || !data.categories.length || data.categories.length > 30) {
    throw new Error('Add between 1 and 30 categories.');
  }
  const categories = data.categories.map((value) => {
    const category = record(value, 'category');
    return { id: text(category.id, 'category ID', slugPattern), title: text(category.title, 'category title', /^.{2,60}$/u) };
  });
  const categoryIds = new Set(categories.map(({ id }) => id));
  if (categoryIds.size !== categories.length) throw new Error('Category IDs must be unique.');
  if (!Array.isArray(data.tools) || !data.tools.length || data.tools.length > 40) {
    throw new Error('Add between 1 and 40 implemented tools.');
  }
  const tools = data.tools.map((value) => {
    const tool = record(value, 'tool');
    const category = text(tool.category, 'tool category', slugPattern);
    if (!categoryIds.has(category)) throw new Error(`Unknown category: ${category}.`);
    return {
      slug: text(tool.slug, 'tool slug', slugPattern),
      category,
      name: text(tool.name, 'tool name', /^.{2,65}$/u),
      description: text(tool.description, 'tool description', /^.{30,160}$/u),
    };
  });
  if (new Set(tools.map((tool) => tool.slug)).size !== tools.length) throw new Error('Tool paths must be unique.');
  return { slug, workerName, name, language, accent, content, description, origin, operator, contactEmail, storageSuffix,
    categories, tools, adsense: { publisher, sellerVerification: adsense.sellerVerification }, consent: { mode: consentMode } };
}

/** @param {ReturnType<typeof readProduct>} product @param {Record<string, string | undefined>} environment */
export function publication(product, environment) {
  const stage = environment.MULTIWEB_STAGE ?? 'preview';
  if (stage === 'preview') return { origin: undefined, seller: null };
  if (stage !== 'production' || environment.WORKERS_CI_BRANCH !== 'main' || product.content !== 'reviewed' ||
      !product.origin || product.origin !== environment.MULTIWEB_PUBLISH_ORIGIN || !product.operator || !product.contactEmail) {
    throw new Error('Production requires reviewed content, main, a matching approved HTTPS origin, operator and contact.');
  }
  const publisher = product.adsense.sellerVerification ? product.adsense.publisher : null;
  return { origin: product.origin, seller: publisher ? `google.com, ${publisher.slice(3)}, DIRECT, f08c47fec0942fa0\n` : null };
}
