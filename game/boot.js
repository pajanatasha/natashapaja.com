// Loads the game only when the visitor gets close to the bottom of the page
const root = document.querySelector('[data-lagoon]');
if (root) {
  const v = new URL(import.meta.url).search;
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    const [game, ...parts] = await Promise.all(['game', 'engine', 'art', 'sound'].map(f => import(`./${f}.js${v}`)));
    root.lagoon = game.mount(root, ...parts);
  }, { rootMargin: '900px 0px' });
  near.observe(root);
}
