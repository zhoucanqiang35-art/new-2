export function GET() {
  const body = process.env.KAKOBUY_LAB_PRODUCTION === "1" ? "User-agent: *\nAllow: /\nSitemap: https://kakobuyspreadsheetlab.com/sitemap.xml\n" : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
