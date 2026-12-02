const menuButton = document.querySelector('.menu-toggle');
const mobileNavigation = document.querySelector('.mobile-navigation');
const aboutMenus = [...document.querySelectorAll('[data-about-menu]')];
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  mobileNavigation.classList.remove('is-open');
  mobileNavigation.inert = true;
  mobileNavigation.querySelector('[data-about-menu]').open = false;
}
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  mobileNavigation.classList.toggle('is-open', open);
  mobileNavigation.inert = !open;
});
mobileNavigation.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const openAbout = aboutMenus.find(menu => menu.open && menu.contains(document.activeElement));
  if (openAbout) {
    openAbout.open = false;
    openAbout.querySelector('summary').focus();
  } else if (menuButton.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  for (const menu of aboutMenus) {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  }
});
window.matchMedia('(max-width: 800px)').addEventListener('change', closeMenu);
