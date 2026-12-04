import type { APIRoute, GetStaticPaths } from 'astro';
import { authorizedAdsTxt } from '../lib/commercial';

export const getStaticPaths: GetStaticPaths = () => {
  const body = authorizedAdsTxt(import.meta.env.SITE, process.env);
  return body ? [{ params: { commercial: 'ads' }, props: { body } }] : [];
};

export const GET: APIRoute = ({ props }) => new Response(props.body, {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});
