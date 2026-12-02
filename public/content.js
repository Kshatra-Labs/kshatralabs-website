const contentMotion = matchMedia('(prefers-reduced-motion: no-preference)');

if ('IntersectionObserver' in window && contentMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-shown');
      reveal.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -24px', threshold: .06 });

  document.documentElement.classList.add('reveal-enabled');
  document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
}
