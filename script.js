/* ============================================================
   HAWAREE — portfolio of Abdullah Shidqi Hawari
   GSAP (ScrollTrigger / ScrollSmoother / SplitText) + Three.js
   ============================================================ */

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);

/* Language: swap in English (if chosen) before anything is measured or
   split. Indonesian is already in the HTML. See i18n.js. */
const L10N = window.HW_LANG || { lang: 'id', t: () => '', apply() {} };
L10N.apply();

/* Landing page with a preloader — always start at the top.
   clearScrollMemory stops ScrollTrigger re-applying the old scroll
   position on refresh() after reloads. */
ScrollTrigger.clearScrollMemory('manual');
window.scrollTo(0, 0);

const isTouch = window.matchMedia('(hover: none)').matches;
const isMobile = window.matchMedia('(max-width: 820px)').matches;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Smooth scrolling ---------- */
const smoother = ScrollSmoother.create({
  wrapper: '#smooth-wrapper',
  content: '#smooth-content',
  smooth: reducedMotion ? 0 : 1.2,
  effects: !reducedMotion && !isMobile,
  normalizeScroll: false,
});

/* ---------- Preloader ---------- */
const preloader = document.getElementById('preloader');
const counter = document.getElementById('preloaderCount');
const countState = { v: 0 };

const countTween = gsap.to(countState, {
  v: 100,
  duration: 1.4,
  ease: 'power2.inOut',
  onUpdate: () => (counter.textContent = Math.round(countState.v)),
  paused: true,
});

let heroSplit;

/* Split into words as well as chars: with chars alone the spaces sit loose
   between inline-block letters, and some browsers draw them one letter off
   ("3SITE SLIVE"). Only the chars are animated. */
function buildSplits() {
  document.querySelectorAll('[data-split-chars]').forEach((el) => {
    const split = new SplitText(el, { type: 'words,chars', wordsClass: 'word', charsClass: 'char' });
    gsap.set(el, { overflow: 'hidden' });
    if (el.classList.contains('hero__title')) {
      heroSplit = split;
      gsap.set(split.chars, { yPercent: 110 });
      return;
    }
    gsap.set(split.chars, { yPercent: 110 });
    gsap.to(split.chars, {
      yPercent: 0,
      stagger: 0.035,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  document.querySelectorAll('[data-split-lines]').forEach((el) => {
    const split = new SplitText(el, {
      type: 'lines',
      linesClass: 'line',
      mask: 'lines',
    });
    gsap.set(split.lines, { yPercent: 105 });
    if (el.classList.contains('hero__lede')) {
      el.dataset.heroLede = '1';
      return;
    }
    gsap.to(split.lines, {
      yPercent: 0,
      stagger: 0.09,
      duration: 1,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });
}

function introReveal() {
  const tl = gsap.timeline();
  tl.to(preloader, {
    clipPath: 'inset(0 0 100% 0)',
    duration: 0.9,
    ease: 'power4.inOut',
  })
    .set(preloader, { display: 'none' })
    .to(
      heroSplit.chars,
      { yPercent: 0, stagger: 0.045, duration: 1.1, ease: 'power4.out' },
      '-=0.35'
    )
    .to(
      document.querySelectorAll('.hero__lede .line'),
      { yPercent: 0, stagger: 0.09, duration: 1, ease: 'power4.out' },
      '-=0.7'
    )
    .from(
      ['.hero__meta', '.hero__cue', '.hero__scrollhint', '.rail'],
      { autoAlpha: 0, y: 18, stagger: 0.08, duration: 0.7, ease: 'power3.out' },
      '-=0.6'
    )
    // a shared link to one case study (…/#case-magnis) opens it
    .call(() => {
      const c = location.hash.startsWith('#case-') && document.querySelector(location.hash);
      if (c) openCase(c, true);
    });
}

gsap.set(preloader, { clipPath: 'inset(0 0 0% 0)' });

/* Gate on fonts only — the hero is pure type, so there is no reason to
   hold the curtain for below-the-fold images. */
document.fonts.ready.then(() => {
  buildSplits();
  buildPanelSplits();
  fitSiteFrames();
  ScrollTrigger.refresh();
  countTween.play();
  countTween.eventCallback('onComplete', introReveal);
});

/* Fallback: never trap the user behind the preloader */
setTimeout(() => {
  if (preloader.style.display !== 'none' && !countTween.isActive() && countState.v === 0) {
    if (!heroSplit) {
      buildSplits();
      buildPanelSplits();
    }
    introReveal();
  }
}, 5000);

/* ---------- Scroll cue bounce ---------- */
gsap.to('#heroCue', {
  y: 14,
  duration: 1.1,
  ease: 'sine.inOut',
  yoyo: true,
  repeat: -1,
});

/* ---------- Works: pinned horizontal scroll ---------- */
const track = document.getElementById('worksTrack');
const worksSection = document.getElementById('works');

function getScrollAmount() {
  return track.scrollWidth - (window.innerWidth - getRailWidth());
}
function getRailWidth() {
  return isMobile ? 0 : 64;
}

const worksTween = gsap.to(track, {
  x: () => -getScrollAmount(),
  ease: 'none',
  scrollTrigger: {
    trigger: worksSection,
    start: 'top top',
    end: () => '+=' + getScrollAmount(),
    pin: true,
    scrub: 1,
    invalidateOnRefresh: true,
    anticipatePin: 1,
  },
});

/* Panel inner parallax driven by the horizontal tween */
document.querySelectorAll('.panel').forEach((panel) => {
  const media = panel.querySelector('.panel__media');
  if (!media) return; // the closing invitation panel has no image

  gsap.fromTo(
    media,
    { xPercent: 8 },
    {
      xPercent: -8,
      ease: 'none',
      scrollTrigger: {
        trigger: panel,
        containerAnimation: worksTween,
        start: 'left right',
        end: 'right left',
        scrub: true,
      },
    }
  );
});

/* Live-site previews on touch: no hover, so play the screenshot while the
   panel covers the middle of the screen. Desktop uses hover/focus (CSS, or
   the WebGL uScroll uniform below). */
if (isTouch && !reducedMotion) {
  document.querySelectorAll('.panel__media--site').forEach((media) => {
    ScrollTrigger.create({
      trigger: media.closest('.panel'),
      containerAnimation: worksTween,
      start: 'left center',
      end: 'right center',
      toggleClass: { targets: media, className: 'is-previewing' },
    });
  });
}

/* Keyboard: panels sit off-screen inside a translated, overflow:hidden track,
   so tabbing to a link would focus something invisible. Scroll the page to
   the vertical position where that panel is in view, and undo the browser's
   own focus-scroll of the clipped container. */
document.querySelectorAll('.panel a').forEach((link) => {
  link.addEventListener('focus', () => {
    worksSection.scrollLeft = 0;
    const st = worksTween.scrollTrigger;
    const panel = link.closest('.panel');
    const progress = gsap.utils.clamp(0, 1, panel.offsetLeft / getScrollAmount());
    smoother.scrollTo(st.start + progress * (st.end - st.start), false);
  });
});

/* Stretch each live-site frame down to 10px above the cap height of its
   project title. Only ever grows the frame; its top stays where the CSS put it. */
const glyphCtx = document.createElement('canvas').getContext('2d');
function fitSiteFrames() {
  document.querySelectorAll('.panel__media--site').forEach((frame) => {
    const panel = frame.closest('.panel');
    const title = panel.querySelector('.panel__title');
    frame.classList.remove('is-fitted');
    frame.style.height = '';
    frame.style.marginBottom = '';

    const pr = panel.getBoundingClientRect();
    const fr = frame.getBoundingClientRect();
    const tr = title.getBoundingClientRect();
    const cs = getComputedStyle(title);
    const lineHeight = parseFloat(cs.lineHeight);
    glyphCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const m = glyphCtx.measureText(title.textContent.trim());
    // line box top -> baseline -> top of the tallest letter
    const glyphTop = tr.top - pr.top
      + (lineHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2
      + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent;

    const top = fr.top - pr.top;
    const height = glyphTop - 10 - top;
    if (!(height > fr.height)) return;
    frame.style.height = `${height}px`;
    // the panel centres the frame, so offset it to keep the same top
    frame.style.marginBottom = `${pr.height - height - 2 * top}px`;
    frame.classList.add('is-fitted');
  });
}

/* Panel title reveals — split after fonts are ready (called from loader) */
function buildPanelSplits() {
  document.querySelectorAll('.panel').forEach((panel) => {
    const title = panel.querySelector('.panel__title');
    const split = new SplitText(title, { type: 'words,chars', wordsClass: 'word', charsClass: 'char' });
    gsap.set(title, { overflow: 'hidden' });
    gsap.from(split.chars, {
      yPercent: 110,
      stagger: 0.03,
      duration: 0.8,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: panel,
        containerAnimation: worksTween,
        start: 'left 65%',
        once: true,
      },
    });
  });
}

/* ---------- Marquee ---------- */
gsap.to('#marqueeTrack', {
  xPercent: -50,
  duration: 18,
  ease: 'none',
  repeat: -1,
});

/* ---------- Chapter counter ---------- */
const chapterNum = document.getElementById('chapterNum');
document.querySelectorAll('[data-chapter]').forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top center',
    end: 'bottom center',
    onToggle: (self) => {
      if (self.isActive) chapterNum.textContent = sec.dataset.chapter;
    },
  });
});

/* ---------- Menu ---------- */
const menu = document.getElementById('menu');
const menuTl = gsap.timeline({ paused: true });
menuTl
  .set(menu, { visibility: 'visible' })
  .to(menu, { clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power4.inOut' })
  .from(
    '.menu__list a',
    { yPercent: 110, stagger: 0.06, duration: 0.6, ease: 'power3.out' },
    '-=0.25'
  )
  .from('.menu__foot', { autoAlpha: 0, duration: 0.4 }, '-=0.3');

let menuOpen = false;
function toggleMenu(open) {
  menuOpen = open;
  menu.setAttribute('aria-hidden', String(!open));
  /* NB: no scroll lock — smoother.paused() kills later scrollTo() tweens
     and html{overflow:hidden} clamps scrollY to 0. The menu is a fullscreen
     opaque overlay, so background scroll is invisible and harmless. */
  if (open) menuTl.timeScale(1).play();
  else menuTl.timeScale(1.6).reverse();
}
document.getElementById('menuToggle').addEventListener('click', () => toggleMenu(true));
document.getElementById('menuClose').addEventListener('click', () => toggleMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuOpen) toggleMenu(false);
});

document.querySelectorAll('[data-menu-link]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    toggleMenu(false);
    const target = document.querySelector(a.getAttribute('href'));
    /* setTimeout, not gsap.delayedCall — delayedCall tweens can get killed
       by ScrollTrigger refreshes and the scroll never happens */
    setTimeout(() => smoother.scrollTo(target, true, 'top top'), 450);
  });
});

/* ---------- Custom cursor ---------- */
if (!isTouch && !reducedMotion) {
  const cursor = document.getElementById('cursor');
  const label = document.getElementById('cursorLabel');
  const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });

  window.addEventListener('mousemove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });

  document.querySelectorAll('[data-cursor="visit"]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('is-visit');
      label.textContent = L10N.t('cursorVisit');
    });
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-visit'));
  });
  document.querySelectorAll('a:not([data-cursor="visit"]), button, summary').forEach((el) => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
  });
}

/* ============================================================
   Three.js — per-image distortion (hover ripple + scroll bend)
   ============================================================ */
const supportsWebGL = (() => {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch (e) {
    return false;
  }
})();

if (!isMobile && !isTouch && !reducedMotion && supportsWebGL && window.THREE) {
  const FRAG = `
    precision mediump float;
    uniform sampler2D uTexture;
    uniform float uTime;
    uniform float uHoverState;
    uniform vec2 uHover;
    uniform float uVelocity;
    uniform float uPlaneRatio;
    uniform float uImageRatio;
    uniform float uAnchorTop;
    uniform float uScroll;
    uniform float uDistort;
    varying vec2 vUv;

    void main() {
      // object-fit: cover
      vec2 scale = (uPlaneRatio > uImageRatio)
        ? vec2(1.0, uImageRatio / uPlaneRatio)
        : vec2(uPlaneRatio / uImageRatio, 1.0);
      vec2 uv = (vUv - 0.5) * scale + 0.5;

      // full-page screenshots: pin to the top, uScroll pans to the bottom
      float topY = (vUv.y - 1.0) * scale.y + 1.0 - uScroll * (1.0 - scale.y);
      uv.y = mix(uv.y, topY, uAnchorTop);

      // scroll bend — wave along x driven by scroll velocity
      uv.y += sin(uv.x * 3.14159) * uVelocity * 0.035 * uDistort;

      // hover ripple
      float d = distance(vUv, uHover);
      float ripple = sin(d * 24.0 - uTime * 4.0) * exp(-d * 4.5) * uHoverState * 0.025 * uDistort;
      uv += normalize(vUv - uHover + 0.0001) * ripple;

      // chromatic shift scaled by motion
      float shift = (uVelocity * 0.012 + uHoverState * 0.006) * uDistort;
      float r = texture2D(uTexture, uv + vec2(shift, 0.0)).r;
      float g = texture2D(uTexture, uv).g;
      float b = texture2D(uTexture, uv - vec2(shift, 0.0)).b;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `;

  const VERT = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  // shared, smoothed scroll velocity
  let velTarget = 0;
  let velCurrent = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      velTarget = gsap.utils.clamp(-1, 1, self.getVelocity() / 2500);
    },
  });

  const glItems = [];

  class DistortImage {
    constructor(img) {
      this.img = img;
      this.container = img.parentElement;
      this.ready = false;

      this.scene = new THREE.Scene();
      this.camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10);
      this.camera.position.z = 1;

      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      this.uniforms = {
        uTexture: { value: null },
        uTime: { value: 0 },
        uHoverState: { value: 0 },
        uHover: { value: new THREE.Vector2(0.5, 0.5) },
        uVelocity: { value: 0 },
        uPlaneRatio: { value: 1 },
        uImageRatio: { value: 1 },
        uAnchorTop: { value: img.hasAttribute('data-preview') ? 1 : 0 },
        uScroll: { value: 0 },
        // live-site screenshots stay readable: keep only a hint of the effect
        uDistort: { value: img.hasAttribute('data-preview') ? 0.2 : 1 },
      };

      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        img.currentSrc || img.src,
        (tex) => {
          tex.minFilter = THREE.LinearFilter;
          this.uniforms.uTexture.value = tex;
          this.uniforms.uImageRatio.value = tex.image.width / tex.image.height;

          this.mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 1),
            new THREE.ShaderMaterial({ uniforms: this.uniforms, fragmentShader: FRAG, vertexShader: VERT })
          );
          this.scene.add(this.mesh);

          this.resize();
          this.container.appendChild(this.renderer.domElement);
          this.img.style.visibility = 'hidden'; // keep <img> for a11y / fallback
          this.ready = true;
        },
        undefined,
        () => { /* texture failed (offline/CORS) — keep plain <img> */ }
      );

      this.container.addEventListener('mousemove', (e) => {
        const r = this.container.getBoundingClientRect();
        this.uniforms.uHover.value.set(
          (e.clientX - r.left) / r.width,
          1 - (e.clientY - r.top) / r.height
        );
      });
      // hover and keyboard focus on the link (or the frame) start the preview
      const trigger = img.closest('a') || this.container;
      const enter = () => {
        gsap.to(this.uniforms.uHoverState, { value: 1, duration: 0.6, ease: 'power2.out' });
        if (this.uniforms.uAnchorTop.value) {
          // pan speed stays constant regardless of screenshot length
          const visible = Math.min(1, this.uniforms.uImageRatio.value / this.uniforms.uPlaneRatio.value);
          gsap.to(this.uniforms.uScroll, {
            value: 1,
            duration: gsap.utils.clamp(2, 12, (1 / visible - 1) * 1.6),
            ease: 'power1.inOut',
          });
        }
      };
      const leave = () => {
        gsap.to(this.uniforms.uHoverState, { value: 0, duration: 0.6, ease: 'power2.out' });
        gsap.to(this.uniforms.uScroll, { value: 0, duration: 0.9, ease: 'power2.out' });
      };
      trigger.addEventListener('mouseenter', enter);
      trigger.addEventListener('mouseleave', leave);
      trigger.addEventListener('focus', enter);
      trigger.addEventListener('blur', leave);

      // follow the frame itself: fitSiteFrames() can change its height
      new ResizeObserver(() => this.resize()).observe(this.container);
    }

    resize() {
      const r = this.container.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      this.renderer.setSize(r.width, r.height);
      this.uniforms.uPlaneRatio.value = r.width / r.height;
    }

    render(t) {
      if (!this.ready) return;
      const r = this.container.getBoundingClientRect();
      if (r.right < 0 || r.left > window.innerWidth || r.bottom < 0 || r.top > window.innerHeight) return;
      this.uniforms.uTime.value = t;
      this.uniforms.uVelocity.value = velCurrent;
      this.renderer.render(this.scene, this.camera);
    }
  }

  document.querySelectorAll('.gl-image').forEach((img) => {
    const init = () => glItems.push(new DistortImage(img));
    if (img.complete && img.naturalWidth) init();
    else img.addEventListener('load', init, { once: true });
  });

  gsap.ticker.add((time) => {
    velCurrent += (velTarget - velCurrent) * 0.08;
    velTarget *= 0.92; // decay toward rest
    glItems.forEach((item) => item.render(time));
  });
}

/* ---------- Keep ScrollTrigger honest on resize ---------- */
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    fitSiteFrames();
    ScrollTrigger.refresh();
  }, 250);
});

/* ---------- Breakdown (case studies) ----------
   Native <details>: the browser handles open/close and keyboard. Here we
   only re-measure the page, fade the content in, and keep the row in
   view when a long case is closed from inside it. */
document.querySelectorAll('.case').forEach((c) => {
  c.addEventListener('toggle', () => {
    ScrollTrigger.refresh();
    if (c.open) {
      if (!reducedMotion) {
        gsap.fromTo(
          c.querySelectorAll('.case__facts, .case__block'),
          { y: 30, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'all' }
        );
      }
    } else if (c.getBoundingClientRect().top < 0) {
      smoother.scrollTo(c, false, 'top 70px');
    }
  });
});

/* Open a case and scroll to it (panel links, and #case-… in the URL) */
function openCase(c, smooth) {
  if (!c.open) c.open = true; // the toggle handler animates it in
  ScrollTrigger.refresh();
  smoother.scrollTo(c, smooth, 'top 60px');
}
document.querySelectorAll('[data-case-link]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const c = document.querySelector(a.getAttribute('href'));
    if (!c) return;
    e.preventDefault();
    openCase(c, true);
  });
});

/* FAQ answers change the page height when opened or closed */
document.querySelectorAll('.faq__item').forEach((item) => {
  item.addEventListener('toggle', () => ScrollTrigger.refresh());
});

/* Floating WhatsApp button: hidden while Contact (which has its own
   button) is on screen */
const waFloat = document.getElementById('waFloat');
ScrollTrigger.create({
  trigger: '#contact',
  start: 'top 80%',
  end: 'bottom top',
  onToggle: (self) => waFloat.classList.toggle('is-hidden', self.isActive),
});
