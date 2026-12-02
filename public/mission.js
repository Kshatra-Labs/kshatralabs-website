const mission = document.querySelector('.mission');
const missionFrame = mission.querySelector('.mission-frame');
const missionBriefing = mission.querySelector('.mission-briefing');
const missionParagraph = mission.querySelector('.mission-copy p');
const beats = [
  [mission.querySelector('.mission-copy h2'), 1.10, 1.35],
  [missionBriefing, 1.85, 1.96],
  [mission.querySelector('.mission-labels'), 1.90, 2],
];
const missionMotion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 600px)');
const clampProgress = value => Math.max(0, Math.min(1, value));
const wordSpacing = .42;
const missionWords = missionParagraph.textContent.trim().split(/\s+/);
const wordFragment = document.createDocumentFragment();

missionWords.forEach((word, index) => {
  if (index) wordFragment.append(' ');
  const span = document.createElement('span');
  span.className = 'mission-word';
  span.style.setProperty('--mission-word-start', index * wordSpacing);
  span.textContent = word;
  wordFragment.append(span);
});
missionParagraph.replaceChildren(wordFragment);

const wordRevealLength = (missionWords.length - 1) * wordSpacing + 1;
let queued = false;

function renderMission() {
  queued = false;
  const top = mission.getBoundingClientRect().top;
  document.body.classList.toggle('mission-in-view', top <= 1 && top + mission.offsetHeight > 0);
  if (!mission.classList.contains('has-mission-scroll')) return;

  const travel = Math.max(1, mission.offsetHeight - missionFrame.offsetHeight);
  const position = top >= 0 ? 1 - top / missionFrame.offsetHeight : 1 - top / travel;
  const paragraphProgress = clampProgress((position - 1.29) / (1.84 - 1.29));
  missionParagraph.style.setProperty('--mission-word-light', paragraphProgress * wordRevealLength);

  for (const [element, start, end] of beats) {
    const progress = clampProgress((position - start) / (end - start));
    element.style.setProperty('--mission-beat', progress * progress * (3 - 2 * progress));
    if (element === missionBriefing) missionBriefing.classList.toggle('is-ready', progress >= .9);
  }
}

function queueMission() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(renderMission);
}

function setMissionMode() {
  const pinned = missionMotion.matches && missionFrame.offsetHeight <= innerHeight + 1;
  mission.classList.toggle('has-mission-scroll', pinned);
  queueMission();
}

missionBriefing.addEventListener('focus', () => {
  if (!mission.classList.contains('has-mission-scroll') || missionBriefing.classList.contains('is-ready')) return;
  const bottom = mission.getBoundingClientRect().bottom + scrollY;
  window.scrollTo({ top: bottom - missionFrame.offsetHeight, behavior: 'instant' });
  renderMission();
});

window.addEventListener('scroll', queueMission, { passive: true });
window.addEventListener('pageshow', setMissionMode);
window.addEventListener('resize', setMissionMode, { passive: true });
missionMotion.addEventListener('change', setMissionMode);
if ('ResizeObserver' in window) new ResizeObserver(setMissionMode).observe(missionFrame);
setMissionMode();
