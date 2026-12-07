export function GET({ site }) {
  const branch = process.env.CF_PAGES_BRANCH;
  const isProduction = !branch || branch === 'main';
  const rules = isProduction
    ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`
    : 'User-agent: *\nDisallow: /\n';

  return new Response(rules, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
