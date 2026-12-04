import type { APIRoute, GetStaticPaths } from 'astro';
import { authorizedAds, authorizedSeller } from '../lib/commercial';

export const getStaticPaths: GetStaticPaths = () => {
  const config = authorizedAds(import.meta.env.SITE, process.env);
  return config ? [{ params: { commercial: 'ads' }, props: { body: authorizedSeller(config.publisher) } }] : [];
};

export const GET: APIRoute = ({ props }) => new Response(props.body, {
  headers: { 'Content-Type': 'text/plain; charset=utf-8' },
});
