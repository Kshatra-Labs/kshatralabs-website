import { readFile, writeFile } from 'node:fs/promises';
import { siteOrigin, staticSearchPages } from '../lib/site-search.mjs';

const directory = new URL('../public/', import.meta.url);
const navigation = [
  ['Home', '/', 'home'],
  ['Products', './products.html', 'products'],
  ['Careers', staticSearchPages['careers.html'].path, 'careers'],
  ['Contact Us', staticSearchPages['contact-us.html'].path, 'contact'],
];

const pages = {
  'index.html': 'home',
  'about.html': 'about',
  'about-mission.html': 'about-mission',
  'about-technology.html': 'about-technology',
  'team.html': 'team',
  'about-partners.html': 'about-partners',
  'products.html': 'products',
  'hawk.html': 'products',
  'careers.html': 'careers',
  'contact-us.html': 'contact',
};

const aboutPages = [
  ['Company', staticSearchPages['about.html'].path, 'about'],
  ['Mission &amp; Vision', './about-mission.html', 'about-mission'],
  ['Technology', './about-technology.html', 'about-technology'],
  ['Team', './team.html', 'team'],
  ['Partners', './about-partners.html', 'about-partners'],
];

const brand = '<a class="brand" href="/" aria-label="Kshatra Labs home"><img src="/assets/logo.svg" alt="Kshatra Labs" width="229" height="31" /></a>';

const socialProfiles = [
  ['LinkedIn', 'https://www.linkedin.com/company/kshatra-labs/'],
  ['Instagram', 'https://www.instagram.com/kshatralabs'],
  ['X', 'https://x.com/KshatraLabs'],
];

function renderLink([label, url, key], current) {
  return `<a href="${url}"${current === key ? ' aria-current="page"' : ''}>${label}</a>`;
}

function aboutMenu(current) {
  return `<details class="about-menu" data-about-menu${aboutPages.some(([, , key]) => key === current) ? ' data-current' : ''}>
        <summary>About</summary>
        <div class="about-dropdown">
          ${aboutPages.map(page => renderLink(page, current)).join('\n          ')}
        </div>
      </details>`;
}

function header(current) {
  const links = navigation.slice(0, -1).map(link => renderLink(link, current));
  links.splice(1, 0, aboutMenu(current));
  const contact = renderLink(navigation.at(-1), current);
  return `  <a class="skip-link" href="#main">Skip to content</a>
  <header class="header">
    ${brand}
    <nav class="navigation" aria-label="Main navigation">
      ${links.join('\n      ')}
    </nav>
    <div class="header-controls">
      ${contact.replace('<a ', '<a class="contact" ')}
      <label class="appearance">
        <select aria-label="Appearance" data-theme-control disabled>
          <option value="dark">Dark</option>
          <option value="light">Light</option>
          <option value="defence">Defence</option>
        </select>
      </label>
      <button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-navigation"><span></span><span></span></button>
    </div>
    <nav id="mobile-navigation" class="mobile-navigation" aria-label="Mobile navigation" inert>
      ${links.join('\n      ')}
      ${contact}
    </nav>
  </header>`;
}

const footer = `  <footer class="site-footer">
    <div class="site-footer-inner">
      <div class="footer-brand" data-reveal>
        ${brand}
        <p>Engineering Autonomous Defence Platforms.</p>
        <a href="tel:+919730458528">+91 97304 58528</a>
        <a href="mailto:contact@kshatralabs.in">contact@kshatralabs.in</a>
      </div>
      <nav class="footer-links" data-reveal aria-label="Products">
        <p>Products</p>
        <a href="./hawk.html">Hawk Interceptor</a>
        <a href="./products.html#apex">APEX Autonomy</a>
        <a href="./products.html#hawkeye">Hawkeye Tracking</a>
      </nav>
      <nav class="footer-links" data-reveal aria-label="Company">
        <p>Company</p>
        <a href="${staticSearchPages['about.html'].path}">About Us</a>
        <a href="./team.html">Team</a>
        <a href="${staticSearchPages['contact-us.html'].path}">Contact Us</a>
      </nav>
      <nav class="footer-links" data-reveal aria-label="Resources">
        <p>Resources</p>
        <a href="/careers">Careers</a>
        <a href="/about/news">Company News</a>
        <a href="/terms-of-service">Terms of Service</a>
        <a href="/privacy-policy">Privacy Policy</a>
      </nav>
    </div>
    <nav class="footer-social" data-reveal aria-label="Social media">
      ${socialProfiles.map(([label, url]) => `<a href="${url}">${label}</a>`).join('\n      ')}
    </nav>
  </footer>`;

function renderBlock(html, name, content) {
  const start = `<!-- site:${name} -->`;
  const end = `<!-- /site:${name} -->`;
  const first = html.indexOf(start);
  const last = html.indexOf(end);
  if (first < 0 || last < first) throw new Error(`Missing ${name} block`);
  return `${html.slice(0, first)}${start}\n${content}\n  ${html.slice(last)}`;
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function searchHead({ path, title, description }) {
  const url = new URL(path, siteOrigin).href;
  const tags = [
    `  <title>${escapeHtml(title)}</title>`,
    `  <meta name="description" content="${escapeHtml(description)}" />`,
    `  <link rel="canonical" href="${url}" />`,
    '  <meta property="og:type" content="website" />',
    '  <meta property="og:site_name" content="Kshatra Labs" />',
    '  <meta property="og:locale" content="en_IN" />',
    `  <meta property="og:title" content="${escapeHtml(title)}" />`,
    `  <meta property="og:description" content="${escapeHtml(description)}" />`,
    `  <meta property="og:url" content="${url}" />`,
    '  <meta name="twitter:card" content="summary" />',
  ];

  if (path === '/') {
    const organizationId = `${url}#organization`;
    const data = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': organizationId,
          name: 'Kshatra Labs',
          url,
          logo: `${siteOrigin}/logo2.png`,
          description: 'Kshatra Labs works in robotics and autonomous systems in Bengaluru, India.',
          foundingDate: '2025',
          email: 'contact@kshatralabs.in',
          telephone: '+919730458528',
          address: { '@type': 'PostalAddress', addressLocality: 'Bengaluru', addressRegion: 'Karnataka', addressCountry: 'IN' },
          sameAs: socialProfiles.map(([, profile]) => profile),
        },
        {
          '@type': 'WebSite',
          '@id': `${url}#website`,
          name: 'Kshatra Labs',
          url,
          publisher: { '@id': organizationId },
          inLanguage: 'en-IN',
        },
      ],
    };
    tags.push(`  <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`);
  }
  return tags.join('\n');
}

await Promise.all(Object.entries(pages).map(async ([filename, current]) => {
  const path = new URL(filename, directory);
  const original = await readFile(path, 'utf8');
  let html = renderBlock(renderBlock(original, 'header', header(current)), 'footer', footer);
  const search = staticSearchPages[filename];
  if (search) html = renderBlock(html, 'search', searchHead(search));
  if (html.includes('<!-- site:about -->')) {
    const links = aboutPages.map(page => renderLink(page, current)).join('\n      ');
    html = renderBlock(html, 'about', `    <nav class="about-section-nav" aria-label="About Kshatra Labs">
      ${links}
    </nav>`);
  }
  if (html !== original) await writeFile(path, html);
}));
