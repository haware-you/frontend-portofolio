/* ============================================================
   Brief questionnaire: language choice, then one question per
   screen with a progress bar, keyboard shortcuts, live ideas and
   an estimate at the end.
   Flow and prices: flow-data.js. Texts: i18n.js. Logic: engine.js.
   ============================================================ */

(function () {
  const B = window.BRIEF;
  const E = window.BriefEngine;
  const STORE = 'hawaree-brief-v1';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stage = document.getElementById('stage');
  const progress = document.getElementById('progress');
  const progressBar = document.getElementById('progressBar');
  const stepCount = document.getElementById('stepCount');
  const langSwitch = document.getElementById('langSwitch');
  const navPrev = document.getElementById('navPrev');
  const navNext = document.getElementById('navNext');

  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORE));
  } catch (e) { /* storage blocked: start fresh */ }

  /* A returning visitor who already chose a language starts on the
     intro in that language; the intro offers to continue. */
  const knownLang = saved && saved.answers && saved.answers.lang;
  let state = knownLang
    ? { answers: { lang: knownLang }, history: [B.start], current: 'intro' }
    : { answers: {}, history: [], current: B.start };
  const canResume = saved && saved.current && !['lang', 'intro'].includes(saved.current) && B.nodes[saved.current];

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  function clearSave() {
    try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
  }

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const t = (key, vars) => E.ui(state.answers, key, vars);
  const current = () => E.node(state.current, state.answers);

  /* ---------- Language ---------- */
  function applyLang() {
    document.documentElement.lang = t('htmlLang');
    document.title = t('pageTitle');
    navPrev.setAttribute('aria-label', t('prev'));
    navNext.setAttribute('aria-label', t('next'));
    const chosen = !!state.answers.lang;
    langSwitch.hidden = !chosen || state.current === B.start;
    langSwitch.textContent = t('switchTo');
    langSwitch.setAttribute('aria-label', t('switchLabel'));
  }

  langSwitch.addEventListener('click', () => {
    state.answers.lang = E.lang(state.answers) === 'id' ? 'en' : 'id';
    save();
    render('none');
  });

  /* ---------- Progress ---------- */
  function questionIds(path) {
    return path.filter((id) => E.isQuestion(B.nodes[id]));
  }

  function updateProgress() {
    const qs = questionIds(E.projectedPath(state.answers));
    const node = B.nodes[state.current];
    let pct;
    if (node.type === 'result') pct = 100;
    else if (!E.isQuestion(node)) pct = 0;
    else {
      // answered questions on the projected path / all questions on it
      const done = qs.filter((id) => E.isAnswered(B.nodes[id], state.answers) && id !== state.current).length;
      pct = Math.round((done / qs.length) * 100);
    }
    progressBar.style.transform = `scaleX(${pct / 100})`;
    progress.setAttribute('aria-valuenow', String(pct));

    const qi = qs.indexOf(state.current);
    stepCount.textContent = qi >= 0 ? `${qi + 1} / ${qs.length}` : node.type === 'result' ? t('done') : '';

    navPrev.disabled = state.history.length === 0;
    navNext.disabled = !canAdvance();
  }

  function canAdvance() {
    const node = B.nodes[state.current];
    if (node.type === 'intro') return true;
    if (node.type === 'result') return false;
    if (node.type === 'multi') return true; // picking nothing is a valid answer
    if (node.optional) return true;
    return E.isAnswered(node, state.answers);
  }

  /* ---------- Navigation ---------- */
  function go(id, dir) {
    state.current = id;
    if (B.nodes[id].key === 'features' && !state.answers._featuresTouched) {
      state.answers.features = E.suggestedFeatures(state.answers);
    }
    save();
    render(dir);
  }

  function next() {
    if (!canAdvance()) {
      shake();
      return;
    }
    const node = B.nodes[state.current];
    if (node.type === 'multi' && !Array.isArray(state.answers[node.key])) state.answers[node.key] = [];
    const to = E.resolveNext(node, state.answers);
    if (!to) return;
    state.history.push(state.current);
    go(to, 'up');
  }

  function prev() {
    if (!state.history.length) return;
    go(state.history.pop(), 'down');
  }

  function restart() {
    // keep the language; everything else starts again
    state = { answers: { lang: state.answers.lang }, history: [B.start], current: 'intro' };
    clearSave();
    save();
    render('down');
  }

  function shake() {
    const s = stage.querySelector('.bf-screen:not(.is-leaving)');
    if (!s || reducedMotion) return;
    s.classList.remove('is-shake');
    void s.offsetWidth;
    s.classList.add('is-shake');
  }

  navPrev.addEventListener('click', prev);
  navNext.addEventListener('click', next);

  /* ---------- Rendering ---------- */
  function render(dir) {
    const node = current();
    const screen = el('section', `bf-screen bf-screen--${node.type}${node.meta ? ' bf-screen--meta' : ''}`);
    screen.setAttribute('aria-labelledby', 'q-title');

    const builders = { intro: buildIntro, text: buildText, choice: buildChoice, multi: buildMulti, result: buildResult };
    builders[node.type](screen, node);

    const animate = dir !== 'none' && !reducedMotion;
    stage.querySelectorAll('.bf-screen').forEach((o) => {
      o.removeAttribute('aria-labelledby');
      o.querySelectorAll('[id="q-title"]').forEach((x) => x.removeAttribute('id'));
      o.setAttribute('aria-hidden', 'true');
      o.inert = true;
      if (!animate) return o.remove();
      o.classList.add('is-leaving', `is-leave-${dir}`);
      setTimeout(() => o.remove(), 520);
    });

    if (animate) screen.classList.add(`is-enter-${dir}`);
    stage.appendChild(screen);
    if (animate) requestAnimationFrame(() => requestAnimationFrame(() => screen.classList.remove(`is-enter-${dir}`)));

    applyLang();
    updateProgress();
    const focusTarget = screen.querySelector('[data-autofocus]') || screen.querySelector('h1');
    setTimeout(() => focusTarget && focusTarget.focus({ preventScroll: true }), animate ? 380 : 0);
  }

  function header(screen, node) {
    const wrap = el('div', 'bf-q');
    if (!node.meta) {
      const n = questionIds(E.projectedPath(state.answers)).indexOf(state.current) + 1;
      wrap.appendChild(el('span', 'bf-q__num', `${n}<span aria-hidden="true"> →</span>`));
    }
    const h = el('h1', 'bf-q__title', esc(E.fill(node.title, state.answers)));
    h.id = 'q-title';
    h.tabIndex = -1;
    wrap.appendChild(h);
    if (node.hint) wrap.appendChild(el('p', 'bf-q__hint', esc(node.hint)));
    else if (node.optional) wrap.appendChild(el('p', 'bf-q__hint', esc(t('optional'))));
    screen.appendChild(wrap);
    return wrap;
  }

  function okButton(label) {
    const row = el('div', 'bf-ok');
    const btn = el('button', 'bf-btn', `${esc(label || t('ok'))} <span aria-hidden="true">✓</span>`);
    btn.type = 'button';
    btn.addEventListener('click', next);
    row.appendChild(btn);
    row.appendChild(el('span', 'bf-ok__hint', t('pressEnter')));
    return row;
  }

  function buildIntro(screen, node) {
    screen.appendChild(el('p', 'bf-eyebrow', esc(t('eyebrowIntro'))));
    const h = el('h1', 'bf-intro__title', esc(node.title));
    h.id = 'q-title';
    h.tabIndex = -1;
    screen.appendChild(h);
    screen.appendChild(el('p', 'bf-intro__body', esc(node.body)));

    const row = el('div', 'bf-ok');
    const start = el('button', 'bf-btn bf-btn--big', `${esc(node.cta)} <span aria-hidden="true">→</span>`);
    start.type = 'button';
    start.dataset.autofocus = '';
    start.addEventListener('click', () => {
      state = { answers: { lang: state.answers.lang }, history: state.history.slice(), current: 'intro' };
      next();
    });
    row.appendChild(start);
    if (canResume && saved) {
      const cont = el('button', 'bf-btn bf-btn--ghost', esc(t('continue')));
      cont.type = 'button';
      cont.addEventListener('click', () => {
        const lang = state.answers.lang;
        state = saved;
        state.answers.lang = lang; // the language picked just now wins
        saved = null;
        render('up');
      });
      row.appendChild(cont);
    } else {
      row.appendChild(el('span', 'bf-ok__hint', t('pressEnter')));
    }
    screen.appendChild(row);
  }

  function buildText(screen, node) {
    header(screen, node);
    const form = el('form', 'bf-text');
    form.noValidate = true;
    const input = el('input', 'bf-text__input');
    input.type = 'text';
    input.name = node.key;
    input.placeholder = node.placeholder || t('typeHere');
    input.autocomplete = node.key === 'name' ? 'organization' : 'off';
    input.maxLength = 80;
    input.value = state.answers[node.key] || '';
    input.dataset.autofocus = '';
    input.setAttribute('aria-labelledby', 'q-title');
    input.addEventListener('input', () => {
      state.answers[node.key] = input.value.trim() ? input.value : undefined;
      save();
      updateProgress();
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      next();
    });
    form.appendChild(input);
    screen.appendChild(form);
    screen.appendChild(okButton());
  }

  function optionButton(o, i, selected, extra) {
    const btn = el('button', 'bf-opt');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(selected));
    btn.dataset.key = LETTERS[i];
    btn.dataset.id = o.id;
    btn.innerHTML =
      `<kbd class="bf-opt__key" aria-hidden="true">${LETTERS[i]}</kbd>` +
      `<span class="bf-opt__text"><span class="bf-opt__label">${esc(o.label)}</span>` +
      (o.desc ? `<span class="bf-opt__desc">${esc(o.desc)}</span>` : '') +
      `</span>` +
      (extra || '') +
      `<span class="bf-opt__check" aria-hidden="true">✓</span>`;
    return btn;
  }

  function tipBox() {
    const box = el('div', 'bf-tips');
    box.setAttribute('aria-live', 'polite');
    return box;
  }

  function showTip(box, option, single) {
    if (single) box.innerHTML = '';
    if (!option || !option.tip) return;
    const card = el('div', 'bf-tip');
    card.dataset.for = option.id;
    card.innerHTML = `<span class="bf-tip__label">${esc(t('idea'))}</span><p>${esc(option.tip)}</p>`;
    box.prepend(card);
  }

  const badge = () => `<span class="bf-badge">${esc(t('suggested'))}</span>`;

  function buildChoice(screen, node) {
    header(screen, node);
    const options = E.getOptions(node, state.answers);
    const list = el('div', 'bf-opts');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', 'q-title');
    const picked = E.getAnswer(node, state.answers);
    const suggested = node.suggestBy ? E.suggestedSiteType(state.answers) : null;
    const tips = tipBox();

    options.forEach((o, i) => {
      const btn = optionButton(o, i, picked === o.id, o.id === suggested ? badge() : '');
      if (i === 0) btn.dataset.autofocus = '';
      btn.addEventListener('click', () => pickChoice(node, o, list, tips));
      list.appendChild(btn);
    });
    screen.appendChild(list);
    screen.appendChild(tips);
    if (picked) showTip(tips, options.find((o) => o.id === picked), true);
    if (node.optional) screen.appendChild(okButton(t('skip')));
  }

  let advanceTimer;
  function pickChoice(node, option, list, tips) {
    state.answers[node.key] = option.id;
    save();
    list.querySelectorAll('.bf-opt').forEach((b) => {
      const on = b.dataset.id === option.id;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-blink', on && !reducedMotion);
    });
    clearTimeout(advanceTimer);

    // the language screen switches the page language straight away
    if (node.key === 'lang') {
      applyLang();
      advanceTimer = setTimeout(next, reducedMotion ? 150 : 420);
      return;
    }
    updateProgress();
    // an option with an idea waits so the idea can be read; OK moves on
    if (option.tip) {
      showTip(tips, option, true);
      if (!list.parentElement.querySelector('.bf-ok')) list.parentElement.appendChild(okButton());
      return;
    }
    tips.innerHTML = '';
    advanceTimer = setTimeout(next, reducedMotion ? 150 : 480);
  }

  function buildMulti(screen, node) {
    header(screen, node);
    const options = E.getOptions(node, state.answers);
    const list = el('div', 'bf-opts bf-opts--multi');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', 'q-title');
    const picked = new Set(E.getAnswer(node, state.answers) || []);
    const suggested = node.prefillFrom ? new Set(E.suggestedFeatures(state.answers)) : new Set();
    const tips = tipBox();

    options.forEach((o, i) => {
      const btn = optionButton(o, i, picked.has(o.id), suggested.has(o.id) ? badge() : '');
      if (i === 0) btn.dataset.autofocus = '';
      btn.addEventListener('click', () => {
        const set = new Set(E.getAnswer(node, state.answers) || []);
        const on = !set.has(o.id);
        if (on) set.add(o.id);
        else set.delete(o.id);
        state.answers[node.key] = options.map((x) => x.id).filter((id) => set.has(id));
        if (node.key === 'features') state.answers._featuresTouched = true;
        btn.setAttribute('aria-pressed', String(on));
        if (on) showTip(tips, o, false);
        else tips.querySelectorAll(`[data-for="${o.id}"]`).forEach((x) => x.remove());
        save();
        updateProgress();
      });
      list.appendChild(btn);
    });
    screen.appendChild(list);
    screen.appendChild(tips);
    options.filter((o) => picked.has(o.id)).reverse().forEach((o) => showTip(tips, o, false));
    screen.appendChild(okButton());
  }

  function buildResult(screen) {
    const a = state.answers;
    const est = E.estimate(a);
    const ideas = E.suggestions(a);
    const name = a.name ? a.name.trim() : t('yourBusiness');

    screen.appendChild(el('p', 'bf-eyebrow', esc(t('estimateFor', { name }))));
    const h = el('h1', 'bf-price', esc(E.fmtPrice(est.price)));
    h.id = 'q-title';
    h.tabIndex = -1;
    screen.appendChild(h);
    screen.appendChild(el('p', 'bf-result__meta', `${esc(E.siteTypeLabel(est.type, a))} · ${esc(t('about', { weeks: E.fmtWeeks(est.weeks, a) }))}`));

    if (!est.confirmed) screen.appendChild(el('p', 'bf-notice', t('sample')));

    // the hand-off sits right under the price, before the details
    const actions = el('div', 'bf-result__actions');
    const wa = el('a', 'bf-btn bf-btn--big bf-btn--wa', `${esc(t('send'))} <span aria-hidden="true">↗</span>`);
    wa.href = E.waLink(a);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.dataset.autofocus = '';
    actions.appendChild(wa);
    actions.appendChild(el('p', 'bf-result__hint', esc(t('sendHint'))));
    screen.appendChild(actions);

    const grid = el('div', 'bf-result__grid');
    const left = el('div', 'bf-card');
    left.appendChild(el('h2', 'bf-card__title', esc(t('inIt'))));
    const ul = el('ul', 'bf-lines');
    est.lines.forEach((l) => {
      const li = el('li');
      li.innerHTML = `<span>${esc(l.label)}</span><span>${l.price[1] === 0 ? esc(t('included')) : esc(E.fmtPrice(l.price))}</span>`;
      ul.appendChild(li);
    });
    left.appendChild(ul);
    left.appendChild(el('p', 'bf-card__note', esc(t('rangeNote'))));
    grid.appendChild(left);

    const right = el('div', 'bf-card bf-card--ideas');
    right.appendChild(el('h2', 'bf-card__title', esc(t('ideasFor', { name }))));
    if (ideas.length) {
      const ol = el('ol', 'bf-ideas');
      ideas.forEach((s) => ol.appendChild(el('li', `bf-ideas__item bf-ideas__item--${s.kind}`, esc(s.text))));
      right.appendChild(ol);
    } else {
      right.appendChild(el('p', 'bf-card__note', esc(t('noIdeas'))));
    }
    grid.appendChild(right);
    screen.appendChild(grid);

    const details = el('details', 'bf-msg');
    details.appendChild(el('summary', '', esc(t('seeMsg'))));
    details.appendChild(el('pre', 'bf-msg__body', esc(E.waMessage(a))));
    screen.appendChild(details);

    const again = el('div', 'bf-result__again');
    const back = el('button', 'bf-btn bf-btn--ghost', esc(t('change')));
    back.type = 'button';
    back.addEventListener('click', prev);
    const reset = el('button', 'bf-btn bf-btn--ghost', esc(t('restart')));
    reset.type = 'button';
    reset.addEventListener('click', restart);
    again.append(back, reset);
    screen.appendChild(again);
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const node = B.nodes[state.current];
    const tag = e.target.tagName;
    const typing = tag === 'INPUT' || tag === 'TEXTAREA';
    const onControl = tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY';

    // Enter on an option: in a multi-select it means OK (Space toggles);
    // on an already-picked single option it moves on
    const opt = e.target.closest && e.target.closest('.bf-opt');
    if (e.key === 'Enter' && opt && (node.type === 'multi' || opt.getAttribute('aria-pressed') === 'true')) {
      e.preventDefault();
      next();
      return;
    }

    if (e.key === 'Enter' && !typing && !onControl) {
      e.preventDefault();
      if (node.type !== 'result') next();
      return;
    }
    if (typing) return;

    if ((node.type === 'choice' || node.type === 'multi') && /^[a-z]$/i.test(e.key)) {
      const btn = stage.querySelector(`.bf-screen:not(.is-leaving) .bf-opt[data-key="${e.key.toUpperCase()}"]`);
      if (btn) {
        e.preventDefault();
        btn.click();
        btn.focus({ preventScroll: true });
      }
    }
  });

  render('up');
})();
