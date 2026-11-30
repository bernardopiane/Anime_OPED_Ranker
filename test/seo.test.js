import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const ORIGIN = 'https://animeopranker.netlify.app';
const root = new URL('../', import.meta.url);
const read = (name) => readFileSync(new URL(name, root), 'utf8');

const html = read('index.html');
const head = html.slice(0, html.indexOf('</head>'));

function meta(pattern) {
  const match = head.match(pattern);
  return match ? match[1] : null;
}

const og = (property) =>
  meta(new RegExp(`<meta property="${property}" content="([^"]*)"`));
const twitter = (name) =>
  meta(new RegExp(`<meta name="${name}" content="([^"]*)"`));

test('the head pins one canonical origin', () => {
  assert.equal(
    meta(/<link rel="canonical" href="([^"]*)"/),
    `${ORIGIN}/`,
    'canonical names the trailing-slash origin',
  );
  assert.match(head, /<meta name="robots" content="index, follow"/);
});

test('the Google ownership meta tag stays in the head', () => {
  const token = meta(/<meta name="google-site-verification" content="([^"]+)"/);
  assert.ok(token, 'the Google site-verification meta tag is present in the head');
  assert.ok(token.length >= 20, 'the verification token is not truncated');
});

test('title and description fit search snippets', () => {
  const title = meta(/<title>([^<]+)<\/title>/);
  assert.ok(title, 'the page has a title');
  assert.ok(title.length <= 60, `title should stay under 60 characters (got ${title.length})`);
  assert.match(title, /Anime OP\/ED Ranker/);
  assert.match(title, /Openings &amp; Endings/);

  const description = meta(/<meta name="description" content="([^"]+)"/);
  assert.ok(description, 'the page has a description');
  assert.ok(
    description.length >= 80 && description.length <= 160,
    `description should read as a snippet (got ${description.length} characters)`,
  );
  assert.match(description, /anime openings and endings/i);
});

test('Open Graph and Twitter cards describe the same page', () => {
  assert.equal(og('og:type'), 'website');
  assert.equal(og('og:site_name'), 'Anime OP/ED Ranker');
  assert.equal(og('og:url'), `${ORIGIN}/`);
  assert.ok(og('og:title')?.includes('Anime OP/ED Ranker'));
  assert.equal(og('og:description'), meta(/<meta name="description" content="([^"]+)"/));
  assert.equal(og('og:locale'), 'en_US');

  assert.equal(twitter('twitter:card'), 'summary_large_image');
  assert.equal(twitter('twitter:title'), og('og:title'));
  assert.equal(twitter('twitter:description'), og('og:description'));

  for (const key of ['og:image', 'twitter:image']) {
    const image = key === 'og:image' ? og('og:image') : twitter('twitter:image');
    assert.equal(image, `${ORIGIN}/og-image.png`, `${key} points at the absolute asset URL`);
  }
  assert.equal(og('og:image:width'), '1200');
  assert.equal(og('og:image:height'), '630');
  assert.ok(og('og:image:alt'), 'the social image has alt text');
  assert.equal(twitter('twitter:image:alt'), og('og:image:alt'));
});

test('structured data describes the free web app', () => {
  const blocks = [...head.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(blocks.length, 1, 'one JSON-LD block');
  const data = JSON.parse(blocks[0][1]);
  assert.equal(data['@context'], 'https://schema.org');

  const graph = data['@graph'];
  const app = graph.find((node) => node['@type'] === 'WebApplication');
  assert.ok(app, 'the graph carries a WebApplication');

  assert.equal(app.url, `${ORIGIN}/`);
  assert.equal(app.applicationCategory, 'EntertainmentApplication');
  assert.equal(app.isAccessibleForFree, true);
  assert.equal(app.offers?.['@type'], 'Offer');
  assert.equal(app.offers.price, '0');
  assert.ok(Array.isArray(app.featureList) && app.featureList.length >= 3, 'feature list is present');

  const site = graph.find((node) => node['@type'] === 'WebSite');
  assert.equal(site.url, `${ORIGIN}/`);
  assert.equal(site.name, 'Anime OP/ED Ranker');
});

test('crawler files advertise the same origin', () => {
  const robots = read('robots.txt');
  assert.match(robots, /^User-agent: \*/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, new RegExp(`^Sitemap: ${ORIGIN}/sitemap.xml$`, 'm'));

  const sitemap = read('sitemap.xml');
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, new RegExp(`<loc>${ORIGIN}/</loc>`));
  assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test('the icon and social image are real files', () => {
  assert.match(head, /<link rel="icon" href="favicon\.svg" type="image\/svg\+xml"/);
  const icon = read('favicon.svg');
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(icon, /fill="#0a0e16"/, 'icon keeps the dark tile');

  assert.ok(existsSync(new URL('og-image.png', root)), 'og-image.png is committed');
  const png = readFileSync(new URL('og-image.png', root));
  assert.deepEqual(
    [...png.subarray(0, 8)],
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    'og-image.png is a PNG',
  );
  assert.equal(png.readUInt32BE(16), 1200, 'social image is 1200 wide');
  assert.equal(png.readUInt32BE(20), 630, 'social image is 630 tall');
});

test('the card source stays out of the index', () => {
  assert.match(read('tools/og-card.html'), /<meta name="robots" content="noindex, nofollow"/);
});

test('every absolute URL in the head uses the canonical origin', () => {
  const urls = [...head.matchAll(/https?:\/\/[^"\s]+/g)].map((match) => match[0]);
  for (const url of urls) {
    assert.ok(
      url.startsWith(`${ORIGIN}/`) || url.startsWith('https://schema.org'),
      `unexpected absolute URL in head: ${url}`,
    );
  }
});
