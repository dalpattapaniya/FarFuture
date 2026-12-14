// Work reel: cards drift left in an endless loop. The first card moves to the
// end of the track once it scrolls out of view, so the loop needs no copies on
// ordinary screens. Hovering or focusing a card slows the reel to a stop.
// Dragging and the mouse wheel move it by hand. Only videos on screen play.
//
// With reduced motion, the reel stays a plain horizontal scroller and the
// videos show their poster frames.

(() => {
  const reel = document.querySelector(".reel");
  const track = reel?.querySelector(".track");
  if (!reel || !track) return;

  const SPEED = 36; // px per second
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  let offset = 0;
  let speed = 0;
  let last = 0;
  let raf = 0;
  let hovering = false;
  let focused = false;
  let drag = null;

  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = (card) => card.getBoundingClientRect().width + gap();

  // Move cards between the ends of the track so the offset stays within
  // the first card, in either direction.
  function wrap() {
    for (let i = 0; i < 50; i++) {
      const first = track.firstElementChild;
      const w = step(first);
      if (offset >= w) {
        track.append(first);
        offset -= w;
        continue;
      }
      if (offset < 0) {
        const lastCard = track.lastElementChild;
        track.prepend(lastCard);
        offset += step(lastCard);
        continue;
      }
      break;
    }
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  }

  // On very wide screens six cards may not cover the reel; add copies.
  function fill() {
    const originals = [...track.querySelectorAll(".card:not([data-copy])")];
    const widest = Math.max(...originals.map(step));
    while (track.scrollWidth - widest < reel.clientWidth + widest) {
      for (const card of originals) {
        const copy = card.cloneNode(true);
        copy.dataset.copy = "";
        copy.setAttribute("aria-hidden", "true");
        copy.querySelector("a")?.setAttribute("tabindex", "-1");
        track.append(copy);
        observeVideos(copy);
      }
    }
  }

  function frame(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
    last = now;
    const target = hovering || focused || drag ? 0 : SPEED;
    speed += (target - speed) * Math.min(dt * 3, 1);
    if (!drag) offset += speed * dt;
    wrap();
    raf = requestAnimationFrame(frame);
  }

  // ---- video playback: only while the card is on screen

  const onScreen = new Set();
  const videoObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) onScreen.add(entry.target);
        else onScreen.delete(entry.target);
      }
      syncVideos();
    },
    { root: reel, threshold: 0.05 },
  );

  function observeVideos(root) {
    for (const video of root.querySelectorAll("video")) videoObserver.observe(video);
  }

  function syncVideos() {
    for (const video of track.querySelectorAll("video")) {
      if (onScreen.has(video) && !reduceMotion.matches) video.play().catch(() => {});
      else video.pause();
    }
  }

  // ---- start / stop with the reduced-motion setting

  function start() {
    if (raf) return;
    reel.classList.add("is-running");
    reel.scrollLeft = 0;
    fill();
    last = 0;
    raf = requestAnimationFrame(frame);
    syncVideos();
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
    reel.classList.remove("is-running", "is-dragging");
    offset = 0;
    track.style.transform = "";
    for (const copy of track.querySelectorAll("[data-copy]")) copy.remove();
    syncVideos();
  }

  const apply = () => (reduceMotion.matches ? stop() : start());

  // ---- interaction

  reel.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") hovering = true;
  });
  reel.addEventListener("pointerleave", () => {
    hovering = false;
  });

  reel.addEventListener("focusin", (e) => {
    if (!raf) return;
    focused = true;
    const card = e.target.closest(".card");
    if (!card) return;
    const reelBox = reel.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    if (box.left < reelBox.left || box.right > reelBox.right) {
      offset += box.left - reelBox.left - parseFloat(getComputedStyle(reel).paddingLeft);
      wrap();
    }
  });
  reel.addEventListener("focusout", () => {
    focused = false;
  });

  // Browsers scroll overflow:hidden boxes to reveal focus; the transform does that job.
  reel.addEventListener("scroll", () => {
    if (raf) reel.scrollLeft = 0;
  });

  // The page itself doesn't scroll, so the wheel moves the reel from anywhere.
  window.addEventListener(
    "wheel",
    (e) => {
      if (!raf) return;
      e.preventDefault();
      offset += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wrap();
    },
    { passive: false },
  );

  reel.addEventListener("pointerdown", (e) => {
    if (!raf || e.button !== 0) return;
    drag = { x: e.clientX, moved: 0, id: e.pointerId };
  });
  reel.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    drag.moved += Math.abs(dx);
    if (drag.moved > 4 && !reel.classList.contains("is-dragging")) {
      reel.classList.add("is-dragging");
      reel.setPointerCapture(e.pointerId);
    }
    offset -= dx;
    wrap();
  });
  // A drag shouldn't count as a click on the card underneath. The click, if
  // any, fires right after pointerup, so the flag only lives for that task.
  let suppressClick = false;
  reel.addEventListener(
    "click",
    (e) => {
      if (suppressClick) e.preventDefault();
    },
    { capture: true },
  );
  reel.addEventListener("dragstart", (e) => e.preventDefault());

  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.moved > 4) {
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
    }
    drag = null;
    reel.classList.remove("is-dragging");
  };
  reel.addEventListener("pointerup", endDrag);
  reel.addEventListener("pointercancel", endDrag);

  new ResizeObserver(() => {
    if (raf) {
      fill();
      wrap();
    }
  }).observe(reel);

  observeVideos(track);
  reduceMotion.addEventListener("change", apply);
  apply();
})();
