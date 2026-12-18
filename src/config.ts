import configuration from '../toolkit.config.json';
import { readProduct } from '../scripts/config.mjs';

export const product = readProduct(configuration);
export const storageKey = `${product.slug}.${product.storageSuffix}`;

export type Tool = (typeof product.tools)[number];
