const heroVideo = document.querySelector(".hero__video");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const saveData = navigator.connection?.saveData === true;

if (heroVideo && !reduceMotion.matches && !saveData) {
  heroVideo.play().catch(() => {
    // The poster remains visible when a browser blocks playback.
  });

  const videoObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      heroVideo.play().catch(() => {});
    } else {
      heroVideo.pause();
    }
  });

  videoObserver.observe(heroVideo);
}
