import { approvedOrigin } from './publication.mjs';

export const SITE_NAME = 'Work Toolkit';
export const indexable = Boolean(approvedOrigin(process.env));
