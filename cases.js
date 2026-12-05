/* ============================================================
   Bedah proyek / Breakdown. One entry per project, texts in
   Indonesian (id) and English (en). Rendered into #casesList in
   the page language before script.js sets up the animations.

   Honesty rules for editing this file:
   - kind 'concept' = self-initiated, no client. Personas for
     concepts are assumptions, and the page says so.
   - "refs" describes the visual direction you can see in the
     site. Replace it with the real references when you have them.
   - No results, numbers or quotes that did not happen.

   shot.pos is the vertical object-position of the full-page
   screenshot inside a 16:10 frame (0% = top, 100% = bottom).
   ============================================================ */

(function () {
  const L = {
    id: {
      concept: 'Konsep',
      client: 'Klien',
      open: 'Lihat breakdown',
      close: 'Tutup breakdown',
      type: 'Jenis', role: 'Peran', year: 'Tahun', live: 'Link',
      persona: 'Persona',
      personaAssumed: 'Persona asumsi: proyek konsep, belum diuji ke pengguna nyata.',
      personaClient: 'Persona dari target pembeli yang dituju brand.',
      needs: 'Yang dicari', pains: 'Yang bikin malas',
      refs: 'Referensi & arah visual',
      flow: 'Alur pengerjaan',
      problems: 'Masalah spesifik → solusi',
      problem: 'Masalah', fix: 'Solusi',
      launch: 'Peluncuran',
      visit: 'Buka website',
      shotAlt: 'Potongan screenshot {name}: {title}',
    },
    en: {
      concept: 'Concept',
      client: 'Client',
      open: 'See the breakdown',
      close: 'Close the breakdown',
      type: 'Type', role: 'Role', year: 'Year', live: 'Link',
      persona: 'Persona',
      personaAssumed: 'Assumed persona: a concept project, not tested with real users.',
      personaClient: 'Persona based on the buyer the brand is aiming for.',
      needs: 'Looking for', pains: 'Puts them off',
      refs: 'References & visual direction',
      flow: 'How it was made',
      problems: 'Specific problem → fix',
      problem: 'Problem', fix: 'Fix',
      launch: 'Launch',
      visit: 'Open the site',
      shotAlt: 'Crop of the {name} screenshot: {title}',
    },
  };

  const CASES = [
    /* ---------------- KOBAB ---------------- */
    {
      slug: 'kobab', num: '01', name: 'KOBAB', kind: 'concept',
      url: 'https://kobab-menu.vercel.app/', host: 'kobab-menu.vercel.app',
      img: 'img/works/kobab-full.jpg',
      id: {
        tag: 'Menu dengan order via WhatsApp',
        type: 'Bar kebab & kopi', role: 'Desain + kode',
        persona: {
          name: 'Raka, 23', who: 'Pekerja kantoran di Jakarta Selatan, lapar setelah jam kerja.',
          context: 'Menemukan KOBAB di Google Maps atau Instagram, lalu membuka link-nya di HP sambil jalan.',
          needs: ['Lihat menu dan harga dalam beberapa detik', 'Pesan tanpa harus chat tanya-tanya dulu', 'Tahu apakah bisa diantar'],
          pains: ['Menu hanya berupa foto di Instagram', 'Harus menunggu admin membalas untuk tahu harga'],
        },
        refs: {
          text: 'Gaya street food yang berani: biru dan kuning yang kontras, huruf tebal yang besar, foto produk tanpa latar, dan label seperti stiker. Tujuannya terasa ramai dan lapar, bukan kafe yang kalem.',
          keys: ['street food', 'huruf tebal', 'label stiker', 'biru + kuning', 'foto tanpa latar'],
        },
        flow: [
          ['Tujuan', 'Satu tujuan untuk halaman ini: pengunjung mengirim pesanan lewat WhatsApp.'],
          ['Struktur', 'Hero dengan tombol pesan → tiga best seller → info tempat → menu lengkap → keranjang.'],
          ['Visual', 'Palet biru-kuning, huruf tebal, kartu menu dengan foto, harga, dan tombol tambah.'],
          ['Kode & tes', 'Keranjang yang menyusun pesanan jadi teks WhatsApp, pilihan dua bahasa, dan tes di HP.'],
        ],
        problems: [
          { pos: '0%', title: 'Tombol pesan di layar pertama',
            problem: 'Pengunjung yang sudah lapar tidak mau scroll dulu untuk mencari cara memesan.',
            fix: 'Tombol "Pesan via WhatsApp" dan "Mau dianter?" ada di layar pertama, tepat di bawah foto produk.' },
          { pos: '31%', title: 'Tiga menu yang wajib dicoba',
            problem: 'Sembilan kategori menu membuat pengunjung baru bingung mau mulai dari mana.',
            fix: 'Tiga best seller dengan foto dan harga ditaruh sebelum menu lengkap. Pilihan lebih sedikit, keputusan lebih cepat.' },
          { pos: '100%', title: 'Menu yang langsung jadi pesanan',
            problem: 'Pesanan yang diketik manual di chat gampang tidak lengkap: varian terlupa, jumlah salah.',
            fix: 'Varian dipilih langsung di kartu menu, lalu keranjang menyusun pesanan jadi teks rapi yang dikirim ke WhatsApp toko.' },
        ],
        launch: 'Dipublikasikan di Vercel sebagai konsep yang bisa dicoba langsung, dari memilih menu sampai pesan WhatsApp terbuka.',
        tags: ['Desain UI', 'Kode tulis tangan', 'Order via WhatsApp', 'Dua bahasa', 'Mobile first'],
      },
      en: {
        tag: 'Menu with WhatsApp ordering',
        type: 'Kebab & coffee bar', role: 'Design + code',
        persona: {
          name: 'Raka, 23', who: 'Office worker in South Jakarta, hungry after work.',
          context: 'Finds KOBAB on Google Maps or Instagram and opens the link on a phone while walking.',
          needs: ['See the menu and prices in seconds', 'Order without chatting first to ask', 'Know whether delivery is possible'],
          pains: ['A menu that only exists as photos on Instagram', 'Waiting for an admin to reply just to learn a price'],
        },
        refs: {
          text: 'Bold street-food style: high-contrast blue and yellow, big heavy type, cut-out product photos and sticker-like labels. It should feel loud and hungry, not like a calm café.',
          keys: ['street food', 'heavy type', 'sticker labels', 'blue + yellow', 'cut-out photos'],
        },
        flow: [
          ['Goal', 'One goal for the page: the visitor sends an order on WhatsApp.'],
          ['Structure', 'Hero with order button → three best sellers → place info → full menu → cart.'],
          ['Visual', 'Blue-yellow palette, heavy type, menu cards with photo, price and add button.'],
          ['Code & test', 'A cart that writes the order as a WhatsApp message, two languages, tested on phones.'],
        ],
        problems: [
          { pos: '0%', title: 'Order button on the first screen',
            problem: 'A hungry visitor will not scroll around looking for how to order.',
            fix: '"Order via WhatsApp" and "Want it delivered?" sit on the first screen, right under the product photo.' },
          { pos: '31%', title: 'Three must-try items',
            problem: 'Nine menu categories leave a first-time visitor unsure where to start.',
            fix: 'Three best sellers with photo and price come before the full menu. Fewer choices, faster decisions.' },
          { pos: '100%', title: 'A menu that becomes the order',
            problem: 'Orders typed by hand in chat are easily incomplete: a forgotten variant, a wrong quantity.',
            fix: 'Variants are picked on the menu card, and the cart turns the order into a tidy message sent to the shop on WhatsApp.' },
        ],
        launch: 'Published on Vercel as a working concept you can try end to end, from picking items to the WhatsApp message opening.',
        tags: ['UI design', 'Hand-written code', 'WhatsApp ordering', 'Two languages', 'Mobile first'],
      },
    },

    /* ---------------- ALBAYYINAH ---------------- */
    {
      slug: 'albayyinah', num: '02', name: 'ALBAYYINAH', kind: 'concept',
      url: 'https://website-albayyinah.vercel.app/', host: 'website-albayyinah.vercel.app',
      img: 'img/works/albayyinah-full.jpg',
      id: {
        tag: 'Profil sekolah dan pendaftaran murid',
        type: 'Sekolah dasar', role: 'Desain + kode',
        persona: {
          name: 'Ibu Dewi, 35', who: 'Orang tua yang sedang memilih SD untuk anak pertamanya.',
          context: 'Membandingkan beberapa SD Islam sebelum masa pendaftaran, membuka website sekolah dari HP di sela pekerjaan.',
          needs: ['Apa keunggulan sekolah ini', 'Biaya dan jadwal pendaftaran (PPDB)', 'Cara mendaftar dan siapa yang bisa ditanya'],
          pains: ['Info PPDB tersebar di brosur dan grup chat', 'Website sekolah yang lama tidak diperbarui'],
        },
        refs: {
          text: 'Tenang dan terpercaya: hijau tua dan emas, judul serif yang besar, banyak ruang kosong, dan kartu yang rapi. Arahnya seperti website sekolah internasional, tapi tetap hangat untuk orang tua.',
          keys: ['hijau tua + emas', 'judul serif', 'ruang kosong', 'kartu program', 'nuansa sekolah internasional'],
        },
        flow: [
          ['Tujuan', 'Orang tua mendaftar lewat PPDB atau bertanya lewat WhatsApp.'],
          ['Struktur', 'Hero dengan PPDB → program unggulan → kurikulum → testimoni → ajakan daftar → FAQ → jam operasional.'],
          ['Visual', 'Palet hijau-emas, judul Playfair, kartu program yang bisa dibandingkan berdampingan.'],
          ['Kode & tes', 'FAQ yang bisa dibuka-tutup, tombol WhatsApp melayang, dan tes di HP.'],
        ],
        problems: [
          { pos: '0%', title: 'PPDB terlihat dari awal',
            problem: 'Orang tua tidak tahu pendaftaran sedang dibuka, atau harus mencari tombolnya.',
            fix: 'Label "PPDB sedang berjalan" dan tombol "Daftar PPDB Sekarang" ada di hero, di samping "Pelajari Sekolah" untuk yang masih membandingkan.' },
          { pos: '28%', title: 'Dua program, berdampingan',
            problem: 'Keunggulan sekolah tenggelam di paragraf panjang.',
            fix: 'Bilingual Cambridge dan Tahfizh Al-Qur\'an ditaruh berdampingan dengan poin singkat, jadi mudah dibandingkan sekilas.' },
          { pos: '80%', title: 'Pertanyaan dijawab sebelum ditanyakan',
            problem: 'Pertanyaan yang sama (biaya, kurikulum, lokasi, jadwal) ditanyakan berulang kali ke admin.',
            fix: 'Ajakan "Tempat terbatas" dengan tombol WhatsApp, lalu FAQ yang menjawab pertanyaan paling umum.' },
        ],
        launch: 'Dipublikasikan di Vercel sebagai konsep. Bukan website resmi sekolah.',
        tags: ['Desain UI', 'Kode tulis tangan', 'Info PPDB', 'FAQ', 'Tombol WhatsApp'],
      },
      en: {
        tag: 'School profile and admissions',
        type: 'Primary school', role: 'Design + code',
        persona: {
          name: 'Ibu Dewi, 35', who: 'A parent choosing a primary school for her first child.',
          context: 'Compares several Islamic primary schools before admissions open, opening school sites on her phone between work.',
          needs: ['What makes this school different', 'Fees and admission (PPDB) dates', 'How to register and who to ask'],
          pains: ['Admission info scattered across flyers and group chats', 'School websites that are never updated'],
        },
        refs: {
          text: 'Calm and trustworthy: deep green and gold, large serif headings, plenty of white space and tidy cards. In the direction of international school websites, but still warm for parents.',
          keys: ['deep green + gold', 'serif headings', 'white space', 'programme cards', 'international-school feel'],
        },
        flow: [
          ['Goal', 'A parent registers through PPDB or asks a question on WhatsApp.'],
          ['Structure', 'Hero with admissions → flagship programmes → curriculum → testimonials → call to register → FAQ → opening hours.'],
          ['Visual', 'Green-gold palette, Playfair headings, programme cards that compare side by side.'],
          ['Code & test', 'Expandable FAQ, a floating WhatsApp button, tested on phones.'],
        ],
        problems: [
          { pos: '0%', title: 'Admissions visible from the start',
            problem: 'Parents do not know admissions are open, or have to hunt for the button.',
            fix: 'An "Admissions open" label and a "Register now" button sit in the hero, next to "About the school" for parents still comparing.' },
          { pos: '28%', title: 'Two programmes, side by side',
            problem: 'What makes the school different gets lost in long paragraphs.',
            fix: 'Cambridge bilingual and Qur\'an memorisation sit side by side as short points, easy to compare at a glance.' },
          { pos: '80%', title: 'Questions answered before they are asked',
            problem: 'The same questions (fees, curriculum, location, dates) reach the admin again and again.',
            fix: 'A "Places are limited" call with a WhatsApp button, then an FAQ that answers the most common questions.' },
        ],
        launch: 'Published on Vercel as a concept. Not the school\'s official website.',
        tags: ['UI design', 'Hand-written code', 'Admissions info', 'FAQ', 'WhatsApp button'],
      },
    },

    /* ---------------- TOKO MATCHA ---------------- */
    {
      slug: 'tokomatcha', num: '03', name: 'TOKO MATCHA', kind: 'concept',
      url: 'https://toko-matcha-beta.vercel.app/', host: 'toko-matcha-beta.vercel.app',
      img: 'img/works/tokomatcha-full.jpg',
      id: {
        tag: 'Menu, varian rasa, dan lokasi',
        type: 'Kedai minuman matcha', role: 'Desain + kode',
        persona: {
          name: 'Nadia, 20', who: 'Mahasiswi yang tinggal di sekitar Kukusan, Depok.',
          context: 'Mencari minuman dingin di dekat tempat tinggalnya dan membuka link dari Google Maps atau Instagram.',
          needs: ['Rasa apa saja yang ada', 'Harganya mulai dari berapa', 'Lokasi persisnya'],
          pains: ['Menu hanya tertulis di papan toko', 'Harus datang dulu untuk tahu harga'],
        },
        refs: {
          text: 'Kedai kecil yang terasa premium: hijau matcha, krem, dan kuning lime, serif miring dipadukan huruf sans yang tebal, dengan foto asli minuman dan tokonya.',
          keys: ['hijau matcha + krem', 'aksen lime', 'serif miring', 'foto asli', 'kedai premium'],
        },
        flow: [
          ['Tujuan', 'Pengunjung datang ke toko atau memesan.'],
          ['Struktur', 'Hero dengan foto dan tombol order → running text → harga mulai 13K → foto toko → pemilih rasa → daftar harga → lokasi.'],
          ['Visual', 'Palet hijau-krem-lime, judul serif miring, foto asli sebagai pusat perhatian.'],
          ['Kode & tes', 'Running text, pemilih rasa yang interaktif, dan tes di HP.'],
        ],
        problems: [
          { pos: '0%', title: 'Foto asli di hero',
            problem: 'Kedai kecil di Google Maps sering terlihat sama dengan kedai lain.',
            fix: 'Hero memakai foto minuman yang asli, dengan alamat dan tombol order di atasnya. Running text menyebut rasa andalan dan lokasi.' },
          { pos: '63%', title: 'Memilih rasa seperti bermain',
            problem: 'Daftar rasa yang panjang membosankan dibaca.',
            fix: 'Rasa tampil sebagai deretan ikon di sekeliling minuman, dan tombol order di bawahnya menunjukkan harganya.' },
          { pos: '85%', title: 'Semua harga dalam satu tabel',
            problem: 'Pengunjung ragu datang karena tidak tahu harganya.',
            fix: 'Menu Matcha dan Kopi dalam dua kolom: nama di kiri, harga di kanan. Tidak ada yang perlu ditanyakan dulu.' },
        ],
        launch: 'Dipublikasikan di Vercel sebagai konsep. Bukan website resmi kedai.',
        tags: ['Desain UI', 'Kode tulis tangan', 'Menu & harga', 'Lokasi', 'Mobile first'],
      },
      en: {
        tag: 'Menu, flavours and location',
        type: 'Matcha drinks shop', role: 'Design + code',
        persona: {
          name: 'Nadia, 20', who: 'A university student living around Kukusan, Depok.',
          context: 'Looking for a cold drink nearby and opening the link from Google Maps or Instagram.',
          needs: ['Which flavours there are', 'What prices start from', 'Exactly where the shop is'],
          pains: ['A menu written only on the shop board', 'Having to walk in to learn the prices'],
        },
        refs: {
          text: 'A small shop that feels premium: matcha green, cream and lime yellow, italic serif paired with heavy sans, and real photos of the drinks and the shop.',
          keys: ['matcha green + cream', 'lime accent', 'italic serif', 'real photos', 'premium small shop'],
        },
        flow: [
          ['Goal', 'The visitor comes to the shop or orders.'],
          ['Structure', 'Hero with photo and order button → ticker → prices from 13K → shop photo → flavour picker → price list → location.'],
          ['Visual', 'Green-cream-lime palette, italic serif headings, real photos at the centre.'],
          ['Code & test', 'Ticker, an interactive flavour picker, tested on phones.'],
        ],
        problems: [
          { pos: '0%', title: 'A real photo in the hero',
            problem: 'On Google Maps, a small shop looks like every other one.',
            fix: 'The hero uses a real photo of the drinks, with the address and an order button on top. The ticker names the signature flavours and the location.' },
          { pos: '63%', title: 'Picking a flavour feels like play',
            problem: 'A long list of flavours is boring to read.',
            fix: 'Flavours appear as a ring of icons around the drink, and the order button below shows the price.' },
          { pos: '85%', title: 'Every price in one table',
            problem: 'Visitors hesitate to come because they do not know the prices.',
            fix: 'Matcha and Coffee in two columns: name on the left, price on the right. Nothing to ask first.' },
        ],
        launch: 'Published on Vercel as a concept. Not the shop\'s official website.',
        tags: ['UI design', 'Hand-written code', 'Menu & prices', 'Location', 'Mobile first'],
      },
    },

    /* ---------------- MAGNIS (client) ---------------- */
    {
      slug: 'magnis', num: '04', name: 'MAGNIS', kind: 'client',
      url: 'https://magnis-website-yi5s.vercel.app/', host: 'magnis-website-yi5s.vercel.app',
      img: 'img/works/magnis-full.jpg',
      id: {
        tag: 'Identitas brand, menu, dan pemesanan box',
        type: 'Toko brownies rumahan, Kab. Tangerang', role: 'Brand + desain + kode',
        persona: {
          name: 'Rina, 29', who: 'Mencari camilan untuk acara keluarga atau hadiah.',
          context: 'Melihat Magnis di Instagram atau Shopee, lalu membuka website untuk tahu lebih banyak sebelum memesan.',
          needs: ['Melihat tekstur dan isi box', 'Memilih rasa yang cocok', 'Memesan dengan mudah'],
          pains: ['Foto brownies di marketplace terlihat mirip semua', 'Tidak tahu bedanya brownies rumahan dengan pabrikan'],
        },
        refs: {
          text: 'Hangat dan buatan tangan: cokelat tua, krem, dan kuning mentega, wordmark yang membulat, huruf seperti tulisan tangan untuk keterangan, dan foto close-up yang menunjukkan tekstur.',
          keys: ['cokelat + krem', 'wordmark membulat', 'huruf tulisan tangan', 'foto close-up', 'nuansa buatan tangan'],
        },
        flow: [
          ['Brand', 'Wordmark Magnis, palet warna, dan huruf, sebelum halaman apa pun didesain.'],
          ['Struktur', 'Hero logo dengan Shopee & Instagram → membuka box → tujuh langkah bake studio → menu rasa → galeri → susun box sendiri.'],
          ['Visual', 'Kartu rasa dengan harga, foto close-up, dan cerita dapur yang dibaca sambil scroll.'],
          ['Kode & tes', 'Animasi scroll untuk cerita dapur, pemilih box dengan harga yang ikut berubah, dan tes di HP.'],
        ],
        problems: [
          { pos: '0%', title: 'Brand baru yang langsung dikenali',
            problem: 'Brand baru belum dikenal, jadi nama dan tampilannya harus langsung teringat.',
            fix: 'Wordmark Magnis dibuat besar sebagai hero, dengan tombol "Order on Shopee" dan Instagram tepat di bawahnya.' },
          { pos: '41%', title: 'Cerita dari dapur',
            problem: 'Harga brownies rumahan sulit dipahami kalau dibandingkan dengan yang pabrikan.',
            fix: 'Bagian "Inside the bake studio" membawa pengunjung melewati tujuh langkah sambil scroll, dari adonan sampai box.' },
          { pos: '100%', title: 'Susun box sendiri',
            problem: 'Pembeli ingin kombinasi rasa sendiri, bukan hanya paket yang sudah jadi.',
            fix: 'Pengunjung memilih rasa, ukuran, dan topping, dan harganya ikut berubah sesuai pilihan.' },
        ],
        launch: 'Tayang di Vercel. Pemesanan diarahkan ke Shopee dan Instagram Magnis.',
        tags: ['Identitas brand', 'Desain UI', 'Kode tulis tangan', 'Order via Shopee', 'Susun box'],
      },
      en: {
        tag: 'Brand identity, menu and box ordering',
        type: 'Home brownie bakery, Kab. Tangerang', role: 'Brand + design + code',
        persona: {
          name: 'Rina, 29', who: 'Looking for a treat for a family event or a gift.',
          context: 'Sees Magnis on Instagram or Shopee, then opens the website to learn more before ordering.',
          needs: ['See the texture and what is in the box', 'Pick the right flavours', 'Order easily'],
          pains: ['Brownie photos on marketplaces all look the same', 'No idea how home-baked differs from factory-made'],
        },
        refs: {
          text: 'Warm and handmade: dark chocolate, cream and butter yellow, a rounded wordmark, handwritten-style type for captions, and close-up photos that show the texture.',
          keys: ['chocolate + cream', 'rounded wordmark', 'handwritten type', 'close-up photos', 'handmade feel'],
        },
        flow: [
          ['Brand', 'The Magnis wordmark, palette and type, before any page was designed.'],
          ['Structure', 'Logo hero with Shopee & Instagram → box unpacking → seven bake-studio steps → flavour menu → gallery → build your own box.'],
          ['Visual', 'Flavour cards with prices, close-up photos, and a kitchen story read while scrolling.'],
          ['Code & test', 'Scroll animation for the kitchen story, a box builder whose price follows the choices, tested on phones.'],
        ],
        problems: [
          { pos: '0%', title: 'A new brand you remember',
            problem: 'A new brand is unknown, so its name and look have to stick at once.',
            fix: 'The Magnis wordmark is the hero, large, with "Order on Shopee" and Instagram right below it.' },
          { pos: '41%', title: 'A story from the kitchen',
            problem: 'The price of home-baked brownies is hard to understand next to factory-made ones.',
            fix: 'The "Inside the bake studio" section walks visitors through seven steps as they scroll, from batter to box.' },
          { pos: '100%', title: 'Build your own box',
            problem: 'Buyers want their own mix of flavours, not only fixed packs.',
            fix: 'Visitors pick flavours, size and topping, and the price updates with each choice.' },
        ],
        launch: 'Live on Vercel. Orders go to the Magnis Shopee store and Instagram.',
        tags: ['Brand identity', 'UI design', 'Hand-written code', 'Shopee ordering', 'Box builder'],
      },
    },
  ];

  /* ---------- render ---------- */
  const lang = (window.HW_LANG && window.HW_LANG.lang) || 'id';
  const l = L[lang];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = (items) => items.map((i) => `<li>${esc(i)}</li>`).join('');

  function render(c) {
    const t = c[lang];
    const kind = c.kind === 'client' ? l.client : l.concept;
    const p = t.persona;
    return `
<details class="case case--${c.kind}" id="case-${c.slug}">
  <summary class="case__sum">
    <span class="case__idx">${c.num}</span>
    <span class="case__head">
      <span class="case__name">${esc(c.name)}</span>
      <span class="case__tag"><span class="case__kind">${kind}</span><em>${esc(t.tag)}</em></span>
    </span>
    <span class="case__cta">
      <span class="case__cta-text case__cta-text--open">${l.open}</span>
      <span class="case__cta-text case__cta-text--close">${l.close}</span>
      <span class="case__arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none"><path d="M12 4v15M5 12.5l7 7 7-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </span>
  </summary>

  <div class="case__body">
    <dl class="case__facts">
      <div><dt>${l.type}</dt><dd>${esc(t.type)}</dd></div>
      <div><dt>${l.role}</dt><dd>${esc(t.role)}</dd></div>
      <div><dt>${l.year}</dt><dd>2026</dd></div>
      <div><dt>${l.live}</dt><dd><a href="${c.url}" target="_blank" rel="noopener" data-cursor="link">${c.host} <span aria-hidden="true">↗</span></a></dd></div>
    </dl>

    <div class="case__block case__block--split">
      <div>
        <h4 class="case__label"><span>01</span>${l.persona}</h4>
        <div class="persona">
          <p class="persona__name">${esc(p.name)}</p>
          <p class="persona__who">${esc(p.who)}</p>
          <p class="persona__ctx">${esc(p.context)}</p>
          <div class="persona__cols">
            <div><p class="persona__sub">${l.needs}</p><ul>${list(p.needs)}</ul></div>
            <div><p class="persona__sub">${l.pains}</p><ul>${list(p.pains)}</ul></div>
          </div>
          <p class="persona__note">${c.kind === 'client' ? l.personaClient : l.personaAssumed}</p>
        </div>
      </div>
      <div>
        <h4 class="case__label"><span>02</span>${l.refs}</h4>
        <p class="case__text">${esc(t.refs.text)}</p>
        <ul class="case__chips">${list(t.refs.keys)}</ul>
      </div>
    </div>

    <div class="case__block">
      <h4 class="case__label"><span>03</span>${l.flow}</h4>
      <ol class="flow">
        ${t.flow.map(([h, d], i) => `<li class="flow__step"><span class="flow__n">${String(i + 1).padStart(2, '0')}</span><p class="flow__h">${esc(h)}</p><p class="flow__d">${esc(d)}</p></li>`).join('')}
      </ol>
    </div>

    <div class="case__block">
      <h4 class="case__label"><span>04</span>${l.problems}</h4>
      <ol class="fixes">
        ${t.problems.map((f, i) => `
        <li class="fix">
          <figure class="fix__shot">
            <span class="browser" aria-hidden="true"><span class="browser__dots"><i></i><i></i><i></i></span><span class="browser__url">${c.host}</span></span>
            <span class="fix__screen"><img src="${c.img}" loading="lazy" decoding="async" style="object-position: 50% ${f.pos}" alt="${esc(l.shotAlt.replace('{name}', c.name).replace('{title}', f.title))}" /></span>
          </figure>
          <div class="fix__note">
            <span class="fix__n">${String.fromCharCode(65 + i)}</span>
            <h5 class="fix__title">${esc(f.title)}</h5>
            <p class="fix__row"><span class="fix__key">${l.problem}</span>${esc(f.problem)}</p>
            <p class="fix__row fix__row--fix"><span class="fix__key">${l.fix}</span>${esc(f.fix)}</p>
          </div>
        </li>`).join('')}
      </ol>
    </div>

    <div class="case__block case__launch">
      <div>
        <h4 class="case__label"><span>05</span>${l.launch}</h4>
        <p class="case__text">${esc(t.launch)}</p>
        <ul class="case__chips">${list(t.tags)}</ul>
      </div>
      <a class="btn-wa case__visit" href="${c.url}" target="_blank" rel="noopener" data-cursor="link">${l.visit} <span aria-hidden="true">↗</span></a>
    </div>
  </div>
</details>`;
  }

  const target = document.getElementById('casesList');
  if (target) target.innerHTML = CASES.map(render).join('');
})();
