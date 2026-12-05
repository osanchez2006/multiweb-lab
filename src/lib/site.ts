export const SITE_NAME = 'Work Toolkit';
const workerPreview = Boolean(process.env.WORKERS_CI_BRANCH && process.env.WORKERS_CI_BRANCH !== 'main');
export const indexable = process.env.WORK_TOOLKIT_INDEXABLE === 'true' && !workerPreview
  && Boolean(process.env.WORK_TOOLKIT_SITE_URL);
