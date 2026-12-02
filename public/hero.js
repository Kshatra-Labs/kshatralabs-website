const runway = document.querySelector('.hero-runway');
const hero = runway.querySelector('.hero');
const learnMore = runway.querySelector('.button');
const mobile = matchMedia('(max-width: 800px)');
const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 620px)');
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

const words = [...hero.querySelectorAll('.reveal-text')].flatMap(element => {
  const parts = element.textContent.trim().split(/\s+/);
  const fragment = document.createDocumentFragment();
  const spans = parts.map((part, index) => {
    if (index) fragment.append(' ');
    const span = document.createElement('span');
    span.className = 'reveal-word';
    span.textContent = part;
    fragment.append(span);
    return span;
  });

  element.replaceChildren(fragment);
  return spans;
});

let pending = false;

if (runway.id === 'hawk' && 'IntersectionObserver' in window) {
  const entryThreshold = .24;
  hero.classList.add('is-awaiting-entry');
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < entryThreshold) return;
    hero.classList.remove('is-awaiting-entry');
    observer.disconnect();
  }, { threshold: entryThreshold });
  observer.observe(hero);
}

function renderHero() {
  pending = false;
  if (!motion.matches) return;

  const travel = Math.max(1, runway.offsetHeight - hero.offsetHeight);
  const progress = clamp(-runway.getBoundingClientRect().top / travel);
  const shift = ease(clamp((progress - .10) / .38));
  const opening = 1 - ease(clamp((progress - .12) / .26));
  const story = ease(clamp((progress - .24) / .21));
  const button = ease(clamp((progress - .80) / .11));

  hero.style.setProperty('--opening-opacity', opening);
  hero.style.setProperty('--aircraft-x', mobile.matches ? '0px' : `${-innerWidth * .255 * shift}px`);
  hero.style.setProperty('--aircraft-y', `${hero.offsetHeight * (mobile.matches ? -.24 : .02) * shift}px`);
  hero.style.setProperty('--aircraft-scale', 1 - (mobile.matches ? .17 : .2) * shift);
  hero.style.setProperty('--aircraft-rotation', `${-63 + (mobile.matches ? 0 : 18) * shift}deg`);
  hero.style.setProperty('--story-opacity', story);
  hero.style.setProperty('--story-y', `${(1 - story) * 22}px`);
  hero.style.setProperty('--button-opacity', button);
  learnMore.classList.toggle('is-ready', button >= .9);

  const revealed = clamp((progress - .31) / .50) * words.length;
  words.forEach((word, index) => {
    word.style.setProperty('--word-light', .22 + .78 * clamp(revealed - index));
  });
}

function requestRender() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(renderHero);
}

function setMotion() {
  runway.classList.toggle('has-scroll-reveal', motion.matches);
  if (!motion.matches) hero.removeAttribute('style');
  renderHero();
}

learnMore.addEventListener('focus', () => {
  if (!motion.matches || learnMore.classList.contains('is-ready')) return;
  const bottom = runway.getBoundingClientRect().bottom + scrollY;
  window.scrollTo({top: bottom - hero.offsetHeight, behavior: 'instant'});
  renderHero();
});

window.addEventListener('scroll', requestRender, {passive: true});
window.addEventListener('resize', requestRender, {passive: true});
window.addEventListener('pageshow', requestRender);
motion.addEventListener('change', setMotion);
setMotion();
