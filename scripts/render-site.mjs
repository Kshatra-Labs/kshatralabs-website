import { readFile, writeFile } from 'node:fs/promises';

const directory = new URL('../public/', import.meta.url);
const navigation = [
  ['Home', './', 'home'],
  ['Products', './products.html', 'products'],
  ['Careers', './careers.html', 'careers'],
  ['Contact Us', './contact-us.html', 'contact'],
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
  ['Company', './about.html', 'about'],
  ['Mission &amp; Vision', './about-mission.html', 'about-mission'],
  ['Technology', './about-technology.html', 'about-technology'],
  ['Team', './team.html', 'team'],
  ['Partners', './about-partners.html', 'about-partners'],
];

const brand = '<a class="brand" href="./" aria-label="Kshatra Labs home"><img src="./assets/logo.svg" alt="Kshatra Labs" width="229" height="31" /></a>';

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
        <a href="./about.html">About Us</a>
        <a href="./team.html">Team</a>
        <a href="./contact-us.html">Contact Us</a>
      </nav>
      <nav class="footer-links" data-reveal aria-label="Resources">
        <p>Resources</p>
        <a href="./careers.html">Careers</a>
        <a href="https://www.kshatralabs.in/terms-of-service">Terms of Service</a>
        <a href="https://www.kshatralabs.in/privacy-policy">Privacy Policy</a>
      </nav>
    </div>
    <nav class="footer-social" data-reveal aria-label="Social media">
      <a href="https://in.linkedin.com/company/kshatra-labs">LinkedIn</a>
      <a href="https://www.instagram.com/kshatralabs">Instagram</a>
      <a href="https://www.youtube.com/@KshatraLabs">YouTube</a>
      <a href="https://x.com/KshatraLabs">X</a>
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

await Promise.all(Object.entries(pages).map(async ([filename, current]) => {
  const path = new URL(filename, directory);
  const original = await readFile(path, 'utf8');
  let html = renderBlock(renderBlock(original, 'header', header(current)), 'footer', footer);
  if (html.includes('<!-- site:about -->')) {
    const links = aboutPages.map(page => renderLink(page, current)).join('\n      ');
    html = renderBlock(html, 'about', `    <nav class="about-section-nav" aria-label="About Kshatra Labs">
      ${links}
    </nav>`);
  }
  if (html !== original) await writeFile(path, html);
}));
