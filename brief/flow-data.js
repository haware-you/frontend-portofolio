/* ============================================================
   Project brief: the single source of truth.

   brief/index.html (the questionnaire) and brief/flow.html (the
   flow canvas) both read this file, so the diagram always shows the
   flow clients actually go through.

   Node types
     intro   welcome screen
     text    one-line text answer
     choice  pick one (auto-advances)
     multi   pick any number, then OK
     result  estimate, suggestions, WhatsApp hand-off

   Routing
     next: 'nodeId'                         always go there
     next: [{ when: { field: [values] }, to: 'a' }, ..., { to: 'b' }]
                                            first matching rule wins;
                                            the rule without `when` is
                                            the default
   Options
     label   English text (Indonesian text is in i18n.js)
     wa      short Indonesian label for the WhatsApp message
     tip     suggestion shown live when the option is picked
     adds    feature ids pre-selected on the features step
   ============================================================ */

window.BRIEF = {
  whatsapp: '6285314851480',
  start: 'lang',

  /* ----------------------------------------------------------
     PRICES AND DURATIONS: PLACEHOLDERS, NOT CONFIRMED.
     Every number below is a guess. Replace them with your real
     rates before this page goes live (DESIGN.md: no prices or
     durations unless Hawaree has confirmed them).
     Amounts are IDR [min, max]. Weeks are [min, max].
     ---------------------------------------------------------- */
  pricing: {
    confirmed: false, // set to true once the numbers are real
    roundTo: 100000,

    base: {
      landing: { price: [1500000, 2500000], weeks: [1, 2] },
      profile: { price: [3000000, 5000000], weeks: [2, 3] },
      menu: { price: [2500000, 4000000], weeks: [2, 3] },
      catalog: { price: [5000000, 8000000], weeks: [3, 5] },
      school: { price: [4000000, 7000000], weeks: [3, 4] },
    },

    // extra size on top of the base
    size: {
      pages: { small: [0, 0], medium: [1500000, 2000000], large: [3500000, 5000000] },
      products: { few: [0, 0], some: [1000000, 1500000], many: [2500000, 3500000] },
    },

    features: {
      wa: { price: [0, 0], weeks: 0 },
      maps: { price: [0, 0], weeks: 0 },
      gallery: { price: [300000, 500000], weeks: 0 },
      booking: { price: [750000, 1200000], weeks: 0.5 },
      register: { price: [1000000, 1500000], weeks: 0.5 },
      blog: { price: [1000000, 1500000], weeks: 0.5 },
      cms: { price: [1500000, 2500000], weeks: 1 },
      payment: { price: [2000000, 3000000], weeks: 1 },
      bilingual: { price: [1000000, 1500000], weeks: 0.5 },
    },

    // first year of domain + hosting, paid through
    domain: { price: [300000, 500000] },

    // multipliers / extra weeks
    rush: 1.25, // finished within 2 weeks
    contentMissingWeeks: [1, 2], // nothing ready yet: slower, not dearer
  },

  /* Site types. `suggestFor` marks the one recommended per business type. */
  siteTypes: {
    landing: { label: 'One-page site', wa: 'Website satu halaman' },
    profile: { label: 'Business profile (several pages)', wa: 'Profil usaha (beberapa halaman)' },
    menu: { label: 'Menu with WhatsApp ordering', wa: 'Menu + order via WhatsApp' },
    catalog: { label: 'Product catalog with cart', wa: 'Katalog produk + keranjang' },
    school: { label: 'School or course site', wa: 'Website sekolah / kursus' },
  },

  featureList: {
    wa: { label: 'WhatsApp order / chat button', wa: 'Tombol WhatsApp' },
    maps: { label: 'Google Maps and opening hours', wa: 'Google Maps & jam buka' },
    gallery: { label: 'Photo gallery', wa: 'Galeri foto' },
    booking: { label: 'Booking or reservation form', wa: 'Form booking / reservasi' },
    register: { label: 'Online registration form', wa: 'Form pendaftaran online' },
    blog: { label: 'News or blog', wa: 'Berita / blog' },
    cms: { label: 'Edit prices and text yourself (admin panel)', wa: 'Admin panel (edit sendiri)' },
    payment: { label: 'Online payment (QRIS, transfer, e-wallet)', wa: 'Pembayaran online' },
    bilingual: { label: 'Two languages (Indonesian + English)', wa: 'Dua bahasa (ID + EN)' },
  },

  nodes: {
    // first screen; `meta` keeps it out of the question count and the
    // WhatsApp message. Texts for each language live in i18n.js.
    lang: {
      type: 'choice',
      key: 'lang',
      meta: true,
      title: 'Pilih bahasa',
      hint: 'Choose your language',
      options: [
        { id: 'id', label: 'Bahasa Indonesia', wa: 'Bahasa Indonesia' },
        { id: 'en', label: 'English', wa: 'English' },
      ],
      next: 'intro',
    },

    intro: {
      type: 'intro',
      title: 'Get a price estimate for your website',
      body: 'About 2 minutes, 10 short questions. You get a price range, a timeline and a few ideas for your business. Nothing is sent until you press the WhatsApp button at the end.',
      cta: 'Start',
      next: 'name',
    },

    name: {
      type: 'text',
      key: 'name',
      title: "First, what's your business called?",
      placeholder: 'e.g. Kopi Senja',
      required: true,
      waLabel: 'Nama usaha',
      next: 'bizType',
    },

    bizType: {
      type: 'choice',
      key: 'bizType',
      title: 'What kind of business is {name}?',
      waLabel: 'Jenis usaha',
      options: [
        { id: 'fnb', label: 'Food & drink (café, restaurant, catering)', wa: 'Kuliner' },
        { id: 'shop', label: 'Shop (clothes, crafts, goods)', wa: 'Toko / jualan produk' },
        { id: 'school', label: 'School, course or tutoring', wa: 'Sekolah / kursus' },
        { id: 'service', label: 'Service (salon, clinic, workshop, studio)', wa: 'Jasa' },
        { id: 'other', label: 'Something else', wa: 'Lainnya' },
      ],
      next: [
        { when: { bizType: ['other'] }, to: 'bizOther' },
        { to: 'hasSite' },
      ],
    },

    bizOther: {
      type: 'text',
      key: 'bizOther',
      title: 'In a few words, what does {name} do?',
      placeholder: 'e.g. wedding photography',
      required: true,
      waLabel: 'Usahanya',
      next: 'hasSite',
    },

    hasSite: {
      type: 'choice',
      key: 'hasSite',
      title: 'Where can customers find you online today?',
      waLabel: 'Online sekarang',
      options: [
        { id: 'none', label: 'Nowhere yet', wa: 'Belum ada' },
        {
          id: 'social', label: 'Only Instagram, TikTok or a link page', wa: 'Hanya Instagram / TikTok / link page',
          tip: 'Keep Instagram for reach and let the website hold what people ask for again and again: prices, menu, location, hours. Put the website link in your bio so every post leads there.',
        },
        { id: 'site', label: 'I have a website, but it needs work', wa: 'Sudah punya website, perlu diperbaiki' },
      ],
      next: [
        { when: { hasSite: ['site'] }, to: 'siteIssues' },
        { when: { bizType: ['fnb'] }, to: 'problems_fnb' },
        { when: { bizType: ['shop'] }, to: 'problems_shop' },
        { when: { bizType: ['school'] }, to: 'problems_school' },
        { when: { bizType: ['service'] }, to: 'problems_service' },
        { to: 'problems_other' },
      ],
    },

    siteIssues: {
      type: 'multi',
      key: 'siteIssues',
      title: "What's wrong with the current site?",
      hint: 'Pick all that apply.',
      waLabel: 'Masalah website lama',
      options: [
        { id: 'phone', label: 'It looks bad or breaks on phones', wa: 'Jelek di HP', tip: 'Most visitors arrive on a phone. A redesign starts from the phone screen and scales up, not the other way round.' },
        { id: 'slow', label: "It's slow", wa: 'Lambat', tip: 'Slow sites usually come from huge photos and heavy builders. Compressed images and hand-written code often load several times faster.' },
        { id: 'update', label: "I can't update it myself", wa: 'Susah di-update', tip: 'If prices or schedules change often, an admin panel lets you edit them without waiting for anyone.', adds: ['cms'] },
        { id: 'dated', label: 'It looks old or untrustworthy', wa: 'Tampilan kuno', tip: 'People judge trust in seconds. Real photos of your place and products do more than any decoration.' },
        { id: 'found', label: 'Nobody finds it on Google', wa: 'Tidak muncul di Google', tip: 'Claim your Google Business Profile (free) and link it to the site. For local businesses it often brings more visitors than the site itself.', adds: ['maps'] },
      ],
      next: [
        { when: { bizType: ['fnb'] }, to: 'problems_fnb' },
        { when: { bizType: ['shop'] }, to: 'problems_shop' },
        { when: { bizType: ['school'] }, to: 'problems_school' },
        { when: { bizType: ['service'] }, to: 'problems_service' },
        { to: 'problems_other' },
      ],
    },

    /* ---------- Business problems, one set per business type ---------- */
    problems_fnb: {
      type: 'multi',
      key: 'problems',
      title: 'What slows {name} down right now?',
      hint: 'Pick all that apply. Ideas appear as you pick.',
      waLabel: 'Masalah utama',
      options: [
        { id: 'menuAsk', label: 'Customers keep asking for the menu and prices in chat', wa: 'Pelanggan terus tanya menu & harga', tip: 'Put the full menu with prices on one page and send that link as your first reply. It answers most chats before they start.', adds: ['wa'] },
        { id: 'messyOrders', label: 'Orders arrive messy over DM', wa: 'Order lewat DM berantakan', tip: 'Let customers pick items on the site and send one tidy WhatsApp message: items, quantities, name, pickup or delivery. No more piecing orders together.', adds: ['wa'] },
        { id: 'appFees', label: 'Delivery apps take a big cut', wa: 'Potongan aplikasi delivery besar', tip: 'Keep the apps for new customers, and give regulars a reason to order direct, such as a small discount for ordering through your own site.', adds: ['wa'] },
        { id: 'findUs', label: "People can't find our location or hours", wa: 'Susah cari lokasi & jam buka', tip: 'Add a Maps pin and opening hours at the top of the page and keep Google Business Profile hours in sync.', adds: ['maps'] },
        { id: 'priceChange', label: 'Prices change often', wa: 'Harga sering berubah', tip: 'An admin panel lets you change a price in a minute from your phone.', adds: ['cms'] },
      ],
      next: 'siteType',
    },

    problems_shop: {
      type: 'multi',
      key: 'problems',
      title: 'What slows {name} down right now?',
      hint: 'Pick all that apply. Ideas appear as you pick.',
      waLabel: 'Masalah utama',
      options: [
        { id: 'priceAsk', label: 'Too many chats just asking "how much?"', wa: 'Banyak chat cuma tanya harga', tip: 'Show prices on every product. People who already know the price and still message you are far more likely to buy.', adds: ['wa'] },
        { id: 'stock', label: "Customers can't see what's in stock", wa: 'Stok tidak kelihatan', tip: 'Mark items as sold out instead of deleting them, so buyers see the range and ask about restocks.', adds: ['cms'] },
        { id: 'beyondIg', label: 'I want to sell beyond Instagram', wa: 'Mau jualan di luar Instagram', tip: 'A catalog with its own link works in any chat, bio or flyer, and nobody needs an account to look.' },
        { id: 'payment', label: 'Payment and confirmation take too long', wa: 'Pembayaran & konfirmasi lama', tip: 'Online payment confirms orders automatically. If volume is still small, a clear transfer page with your QRIS is a cheaper first step.', adds: ['payment'] },
        { id: 'trust', label: "New buyers don't trust us yet", wa: 'Pembeli baru belum percaya', tip: 'Show real photos, your address, how shipping works and screenshots of real customer chats (with permission).', adds: ['gallery'] },
      ],
      next: 'siteType',
    },

    problems_school: {
      type: 'multi',
      key: 'problems',
      title: 'What slows {name} down right now?',
      hint: 'Pick all that apply. Ideas appear as you pick.',
      waLabel: 'Masalah utama',
      options: [
        { id: 'feeAsk', label: 'Parents keep asking about fees and admission', wa: 'Orang tua terus tanya biaya & pendaftaran', tip: 'One admissions page with fees, dates, requirements and a FAQ answers most parents before they call.' },
        { id: 'paperReg', label: 'Registration is on paper or scattered', wa: 'Pendaftaran masih manual', tip: 'An online form collects the same data from every family, and you can export it to a spreadsheet.', adds: ['register'] },
        { id: 'news', label: 'Hard to share news and schedules', wa: 'Susah bagikan info & jadwal', tip: 'A news page you update yourself keeps announcements in one place instead of lost in group chats.', adds: ['blog', 'cms'] },
        { id: 'compare', label: 'Parents compare us with other schools online', wa: 'Dibandingkan dengan sekolah lain', tip: 'Show what makes you different with facts: class size, teachers, facilities, activities, with real photos.', adds: ['gallery'] },
      ],
      next: 'siteType',
    },

    problems_service: {
      type: 'multi',
      key: 'problems',
      title: 'What slows {name} down right now?',
      hint: 'Pick all that apply. Ideas appear as you pick.',
      waLabel: 'Masalah utama',
      options: [
        { id: 'booking', label: 'Booking over chat is chaotic', wa: 'Booking lewat chat berantakan', tip: 'A booking form asks for date, time and service every time, so you stop chasing details.', adds: ['booking'] },
        { id: 'priceList', label: 'People ask for the price list again and again', wa: 'Sering ditanya daftar harga', tip: 'Publish your price list, even as "starting from". It filters out people who only want to compare.' },
        { id: 'trust', label: "New customers don't trust us yet", wa: 'Pelanggan baru belum percaya', tip: 'Before-and-after photos and your real address build trust faster than slogans.', adds: ['gallery'] },
        { id: 'findUs', label: "People can't find our location", wa: 'Lokasi susah ditemukan', tip: 'Add a Maps pin and directions from a landmark people already know.', adds: ['maps'] },
      ],
      next: 'siteType',
    },

    problems_other: {
      type: 'multi',
      key: 'problems',
      title: 'What slows {name} down right now?',
      hint: 'Pick all that apply. Ideas appear as you pick.',
      waLabel: 'Masalah utama',
      options: [
        { id: 'sameQs', label: 'I answer the same questions all day', wa: 'Pertanyaan yang sama terus', tip: 'Write down the five questions you answer most and put the answers on the site. That page will save you hours.' },
        { id: 'trust', label: "New customers don't trust us yet", wa: 'Belum dipercaya pelanggan baru', tip: 'Show real work, your address and how the process runs. Specific beats impressive.', adds: ['gallery'] },
        { id: 'notFound', label: 'People cannot find us online', wa: 'Tidak ditemukan online', tip: 'Claim your free Google Business Profile first; then the website gives it somewhere to point.', adds: ['maps'] },
        { id: 'leads', label: 'Enquiries get lost between apps', wa: 'Pertanyaan tercecer', tip: 'Send every enquiry to one WhatsApp number with a pre-filled message, so it arrives with the details you need.', adds: ['wa'] },
      ],
      next: 'siteType',
    },

    siteType: {
      type: 'choice',
      key: 'siteType',
      title: 'What should the website mainly do?',
      hint: 'The suggested one fits most businesses like yours.',
      waLabel: 'Jenis website',
      optionsFrom: 'siteTypes',
      suggestBy: { fnb: 'menu', shop: 'catalog', school: 'school', service: 'profile', other: 'landing' },
      descriptions: {
        landing: 'One scrolling page: who you are, what you offer, where you are, how to contact you.',
        profile: 'Separate pages such as Home, Services, About, Gallery, Contact.',
        menu: 'Menu with prices; customers pick items and send the order on WhatsApp.',
        catalog: 'Products with photos and prices, a cart, and orders by WhatsApp or online payment.',
        school: 'Programs, fees, admission, news and a registration form.',
      },
      next: [
        { when: { siteType: ['profile', 'school'] }, to: 'pages' },
        { when: { siteType: ['catalog', 'menu'] }, to: 'products' },
        { to: 'features' },
      ],
    },

    pages: {
      type: 'choice',
      key: 'pages',
      title: 'Roughly how many pages?',
      hint: 'A guess is fine. Home, About and Contact already count as three.',
      waLabel: 'Jumlah halaman',
      options: [
        { id: 'small', label: '3 to 5 pages', wa: '3–5 halaman' },
        { id: 'medium', label: '6 to 10 pages', wa: '6–10 halaman' },
        { id: 'large', label: 'More than 10', wa: 'Lebih dari 10' },
      ],
      next: 'features',
    },

    products: {
      type: 'choice',
      key: 'products',
      title: 'How many items on the menu or in the catalog?',
      waLabel: 'Jumlah produk',
      options: [
        { id: 'few', label: 'Under 30', wa: 'Di bawah 30' },
        { id: 'some', label: '30 to 100', wa: '30–100' },
        { id: 'many', label: 'More than 100', wa: 'Lebih dari 100', tip: 'With this many items, an admin panel and search or categories matter more than design details.', adds: ['cms'] },
      ],
      next: 'features',
    },

    features: {
      type: 'multi',
      key: 'features',
      title: 'Which of these do you need?',
      hint: 'Pre-ticked from your answers. Untick anything you don\'t want.',
      waLabel: 'Fitur',
      optionsFrom: 'featureList',
      prefillFrom: 'adds',
      next: 'content',
    },

    content: {
      type: 'choice',
      key: 'content',
      title: 'Are your logo, photos and text ready?',
      waLabel: 'Logo & foto',
      options: [
        { id: 'ready', label: 'Yes, most of it', wa: 'Sudah lengkap' },
        { id: 'some', label: 'Some of it', wa: 'Sebagian', tip: 'Start a shared folder now with whatever you have. Missing text can be written together during the design step.' },
        { id: 'none', label: 'Not yet', wa: 'Belum', tip: 'Phone photos in daylight, taken from the customer\'s point of view, are enough to start. Collecting them is usually what makes a project slow, not the code.' },
      ],
      next: 'domain',
    },

    domain: {
      type: 'choice',
      key: 'domain',
      title: 'Do you already own a domain name (like kopisenja.com)?',
      waLabel: 'Domain',
      options: [
        { id: 'yes', label: 'Yes', wa: 'Sudah punya' },
        { id: 'no', label: 'No, I need one', wa: 'Belum punya' },
        { id: 'unsure', label: "I'm not sure", wa: 'Belum tahu' },
      ],
      next: 'deadline',
    },

    deadline: {
      type: 'choice',
      key: 'deadline',
      title: 'When do you need it live?',
      waLabel: 'Target selesai',
      options: [
        { id: 'flex', label: 'No rush', wa: 'Fleksibel' },
        { id: 'month', label: 'Within a month', wa: 'Dalam 1 bulan' },
        { id: 'rush', label: 'Within 2 weeks', wa: 'Dalam 2 minggu', tip: 'A tight deadline works best when photos and text are ready on day one.' },
      ],
      next: 'budget',
    },

    budget: {
      type: 'choice',
      key: 'budget',
      title: 'Do you have a budget in mind?',
      hint: 'Optional. It helps me suggest what to build first.',
      waLabel: 'Kisaran budget',
      optional: true,
      options: [
        { id: 'b1', label: 'Under Rp 2 million', wa: '< Rp 2 jt', max: 2000000 },
        { id: 'b2', label: 'Rp 2 to 4 million', wa: 'Rp 2–4 jt', max: 4000000 },
        { id: 'b3', label: 'Rp 4 to 7 million', wa: 'Rp 4–7 jt', max: 7000000 },
        { id: 'b4', label: 'More than Rp 7 million', wa: '> Rp 7 jt', max: Infinity },
        { id: 'unsure', label: 'Not sure yet', wa: 'Belum tahu' },
      ],
      next: 'result',
    },

    result: {
      type: 'result',
      title: 'Estimate for {name}',
    },
  },
};
