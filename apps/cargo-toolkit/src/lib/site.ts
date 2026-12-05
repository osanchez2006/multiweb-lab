import { tools } from './tools';

export const name = 'Cargo Toolkit';
export const routes = ['/', '/tools/', '/shipment/', ...tools.map((tool) => `/tools/${tool.slug}/`), '/privacy/'];
