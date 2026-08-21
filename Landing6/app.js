// ---------- Setup ----------
const isTouch = window.matchMedia('(pointer: coarse)').matches;
const nav = document.getElementById('nav');
const scrubber = document.getElementById('scrubber');
const scrubberTime = document.getElementById('scrubberTime');
const blob = document.getElementById('blob');
const pageStart = performance.now();

// ---------- Nav shrink on scroll ----------
function handleScroll(){
  nav.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

// ---------- Custom cursor scrubber ----------
// Trails the real cursor with a slight lag and shows an
// ever-running "timecode" (HH:MM:SS:FF) — a nod to editing software.
if (!isTouch) {
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let x = targetX;
  let y = targetY;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;

    const target = e.target.closest('a, button, .work-card, .cap-row');
    document.body.classList.toggle('interactive', !!target);
  });

  function formatTimecode(ms){
    const totalFrames = Math.floor(ms / (1000 / 24)); // 24fps
    const frames = totalFrames % 24;
    const totalSeconds = Math.floor(totalFrames / 24);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
  }

  function tick(now){
    // simple lerp for a soft trailing feel
    x += (targetX - x) * 0.18;
    y += (targetY - y) * 0.18;
    scrubber.style.transform = `translate(${x + 18}px, ${y - 8}px)`;
    scrubberTime.textContent = formatTimecode(now - pageStart);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // Gentle parallax on the hero blob, following the cursor
  window.addEventListener('mousemove', (e) => {
    if (!blob) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 40;
    const ny = (e.clientY / window.innerHeight - 0.5) * 40;
    blob.style.translate = `${nx}px ${ny}px`;
  }, { passive: true });
}

// ---------- Scroll reveals ----------
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

revealEls.forEach((el, i) => {
  el.style.transitionDelay = `${(i % 4) * 70}ms`;
  io.observe(el);
});

// ---------- Stagger hero word animation timing ----------
document.querySelectorAll('.hero-title .word').forEach((word, i) => {
  word.style.animationDelay = `${0.15 + i * 0.07}s`;
});