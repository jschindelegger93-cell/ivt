import type { APIRoute } from 'astro';
import { LIVE } from '../lib/site';

// KLICKDUMMY: sperrt alles, solange PUBLIC_SITE_LIVE != "true". BEI GO-LIVE in netlify.toml umstellen.
export const GET: APIRoute = ({ site }) => {
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];
  const body = LIVE
    ? [`User-agent: *`, `Allow: /`, `Disallow: /admin/`, `Disallow: /danke/`, ``, ...ai.flatMap((b) => [`User-agent: ${b}`, `Allow: /`, ``]), `Sitemap: ${new URL('/sitemap-index.xml', site).href}`].join('\n')
    : `# Klickdummy – nicht indexieren\nUser-agent: *\nDisallow: /\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
