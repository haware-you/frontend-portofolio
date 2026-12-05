/* ============================================================
   Language. Indonesian is the default and is written in
   index.html itself, so search engines index the Indonesian page.
   English lives here and is swapped in by key:

     data-i18n="key"       element.innerHTML  = en[key]
     data-i18n-aria="key"  aria-label         = en[key]
     data-i18n-alt="key"   alt                = en[key]

   Choice order: ?lang=en|id in the URL, then the visitor's saved
   choice, then Indonesian. The switch reloads the page, because
   SplitText and ScrollTrigger measure the text once at load.
   Case-study texts are in cases.js, in both languages.
   ============================================================ */

(function () {
  const STORE = 'hw-lang';

  function pick() {
    const fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'id') {
      try { localStorage.setItem(STORE, fromUrl); } catch (e) { /* private mode */ }
      return fromUrl;
    }
    try {
      const saved = localStorage.getItem(STORE);
      if (saved === 'en' || saved === 'id') return saved;
    } catch (e) { /* ignore */ }
    return 'id';
  }

  const lang = pick();
  document.documentElement.lang = lang;

  const en = {
    pageTitle: 'Hawaree | UI Designer & Front-end Developer for Small Businesses',
    metaDesc: 'I design and hand-code websites for small businesses: menus with WhatsApp ordering, school sites and landing pages. See the work and how each one was made, then chat on WhatsApp.',

    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    langGroup: 'Language',
    navAbout: 'About',
    navWorks: 'Works',
    navCases: 'Breakdown',
    navProcess: 'Process',
    navContact: 'Contact',
    menuFoot: 'PORTFOLIO © 2026',
    waChat: 'Chat on WhatsApp',

    heroLede: 'I design websites and write the code for them myself. Most recent: the brand and website for a brownie bakery, plus three concepts for a kebab bar, a primary school and a matcha shop.',
    heroMeta1: 'PORTFOLIO 2026',
    heroMeta2: 'OPEN TO NEW PROJECTS',

    aboutTitle: 'Your customer opens a phone, looks for one thing, then orders or leaves.',
    aboutLead: "I'm Abdullah, a UI designer and front-end developer. I build websites for small businesses, and I design each one around that moment: the menu, the prices, the admission details. Then I write the code myself, so nothing is a template.",

    marquee: 'SELECTED WORKS ✕ SELECTED WORKS ✕ SELECTED WORKS ✕ SELECTED WORKS ✕&nbsp;',
    stat1: '4 SITES LIVE',
    stat2: '1 CLIENT + 3 CONCEPTS',
    stat3: 'DESIGN + CODE',

    visit: 'Visit site',
    seeCase: 'See the breakdown',
    roleConcept: 'Concept · design + code · 2026',
    roleClient: 'Client · brand + design + code · 2026',
    kobabAria: 'Visit the KOBAB concept site (opens in a new tab)',
    kobabAlt: 'Full-page screenshot of the KOBAB menu site: hero, best sellers and the start of the menu',
    kobabCat: '<em>Concept for a kebab and coffee bar.</em> Menu with WhatsApp ordering',
    albayAria: 'Visit the Albayyinah concept site (opens in a new tab)',
    albayAlt: 'Full-page screenshot of the SD Al Bayyinah Muhammadiyah homepage',
    albayCat: '<em>Concept for a primary school.</em> School profile and admissions',
    matchaAria: 'Visit the Toko Matcha concept site (opens in a new tab)',
    matchaAlt: 'Full-page screenshot of the Toko Matcha site: hero, flavours, menu and location',
    matchaCat: '<em>Concept for a matcha drinks shop.</em> Menu, flavours and location',
    magnisAria: 'Visit the Magnis website (opens in a new tab)',
    magnisAlt: 'Screenshots of the Magnis Brownies site: logo hero, box unpacking, bake studio steps, flavour menu and build-your-own box',
    magnisCat: '<em>Home brownie bakery, Kab. Tangerang.</em> Brand identity, menu and box ordering',
    ctaTitle: 'NEXT: YOUR SITE',
    ctaCat: "<em>I'm designing and building a few more sites right now.</em>",

    casesPre: 'How each site was made',
    casesGiant: 'BREAKDOWN',
    casesLede: 'Persona, references, how it was made, the problems it solves and the launch. Open a project to see its breakdown.',
    casesNote: '<strong>Concept</strong> means a self-initiated project with no client, made to practise and to show how I work. <strong>Client</strong> means a paid project.',

    processGiant: 'PROCESS',
    processLede: 'How a project runs, from your first message to launch.',
    p1Name: 'Talk',
    p1Desc: 'We chat on WhatsApp about your business, your customers and what the site needs to do. I ask for your logo, photos and any text you already have.',
    p1Note: 'brief · goals · your content',
    p2Name: 'Design',
    p2Desc: 'I start from what your customers look for first, like the menu, prices or admission details, and design each page around it. You see the design and ask for changes before I build anything.',
    p2Note: 'customer first · layout · your feedback',
    p3Name: 'Build',
    p3Desc: 'I write the HTML, CSS and JavaScript by hand, add motion where it helps, and test every page on a phone as well as a laptop.',
    p3Note: 'hand-written code · GSAP · mobile first',
    p4Name: 'Launch',
    p4Desc: 'I put the site live, check every link and WhatsApp button on a real phone, and walk you through the finished site.',
    p4Note: 'live link · checks · handover',

    faqTitle: 'Questions clients ask',
    faqAsk: "Don't see your question? Ask me on WhatsApp.",
    faqBtn: 'Ask on WhatsApp',
    q1: 'How much does a website cost?',
    a1: 'It depends on how many pages and features you need. <a class="faq__link" href="brief/">Answer 10 short questions</a> for a price range, then send it to me on WhatsApp. You get the exact price before any work starts.',
    q2: 'How long does it take?',
    a2: 'It depends on the size of the site and how quickly your logo, photos and text are ready. You get a timeline together with the price.',
    q3: 'What do I need to prepare?',
    a3: 'Your business name, your logo if you have one, photos of your products or place, and the information you want on the site. If you are missing something, we can work it out together.',
    q4: 'Can I ask for changes?',
    a4: 'Yes. You see the design before I build it, and we agree on rounds of changes before work starts.',
    q5: 'Do you use templates or website builders?',
    a5: 'No. I design each site for the business it belongs to and write the code by hand.',
    q6: 'Will it work on phones?',
    a6: 'Yes. Most of your customers will open it on a phone, so I design for phones first and test on real ones.',
    q7: 'Can customers order through the site?',
    a7: 'Yes. In the KOBAB concept, customers pick items from the menu and the order is sent to the shop on WhatsApp as a tidy message. I can set up the same for your business.',

    contactPre: 'Have a website to build?',
    contactTitle: "LET'S TALK",
    contactHint: 'WhatsApp opens with the message on the right already written. Fill in what you know and press send.',
    contactBrief: 'or get a price estimate first (2 minutes)',
    contactIg: 'or DM @hawaree_yu on Instagram',
    waLabel: 'Your message (in Indonesian)',
    footBy: 'DESIGNED &amp; BUILT BY ABDULLAH SHIDQI HAWARI',
  };

  /* Interface strings script.js and cases.js need in both languages */
  const ui = {
    id: { cursorVisit: 'LIHAT' },
    en: { cursorVisit: 'VISIT' },
  };

  function apply() {
    document.querySelectorAll('.lang__btn').forEach((btn) => {
      const on = btn.dataset.lang === lang;
      btn.setAttribute('aria-pressed', String(on));
      btn.addEventListener('click', () => {
        if (on) return;
        try { localStorage.setItem(STORE, btn.dataset.lang); } catch (e) { /* ignore */ }
        // drop ?lang= so the saved choice wins, and land back on this section
        location.replace(location.pathname + location.hash);
      });
    });

    if (lang !== 'en') return;
    document.title = en.pageTitle;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', en.metaDesc);
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const v = en[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const v = en[el.dataset.i18nAria];
      if (v != null) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
      const v = en[el.dataset.i18nAlt];
      if (v != null) el.setAttribute('alt', v);
    });
  }

  window.HW_LANG = {
    lang,
    t: (key) => ui[lang][key],
    apply, // called by script.js once the page is parsed
    en,    // exposed for the key check in the README
  };
})();
