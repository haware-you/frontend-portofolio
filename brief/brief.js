/* ============================================================
   Brief questionnaire: one question per screen, progress bar,
   keyboard shortcuts, live suggestions, estimate at the end.
   Flow and prices live in flow-data.js; logic in engine.js.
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
  const navPrev = document.getElementById('navPrev');
  const navNext = document.getElementById('navNext');

  let state = { answers: {}, history: [], current: B.start };
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORE));
  } catch (e) { /* storage blocked: start fresh */ }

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

  /* ---------- Progress ---------- */
  function questionIds(path) {
    return path.filter((id) => !['intro', 'result'].includes(B.nodes[id].type));
  }

  function updateProgress() {
    const path = E.projectedPath(state.answers);
    const qs = questionIds(path);
    const node = B.nodes[state.current];
    let pct;
    if (node.type === 'intro') pct = 0;
    else if (node.type === 'result') pct = 100;
    else {
      // answered questions on the projected path / all questions on it
      const done = qs.filter((id) => E.isAnswered(B.nodes[id], state.answers) && id !== state.current).length;
      pct = Math.round((done / qs.length) * 100);
    }
    progressBar.style.transform = `scaleX(${pct / 100})`;
    progress.setAttribute('aria-valuenow', String(pct));

    const qi = qs.indexOf(state.current);
    stepCount.textContent = qi >= 0 ? `${qi + 1} / ${qs.length}` : node.type === 'result' ? 'Done' : '';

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
    const node = B.nodes[id];
    if (node.key === 'features' && !state.answers._featuresTouched) {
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
    state = { answers: {}, history: [], current: B.start };
    clearSave();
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
    const node = B.nodes[state.current];
    const screen = el('section', `bf-screen bf-screen--${node.type}`);
    screen.setAttribute('aria-labelledby', 'q-title');

    const builders = { intro: buildIntro, text: buildText, choice: buildChoice, multi: buildMulti, result: buildResult };
    builders[node.type](screen, node);

    const old = stage.querySelectorAll('.bf-screen');
    old.forEach((o) => {
      o.removeAttribute('aria-labelledby');
      o.querySelectorAll('[id="q-title"]').forEach((t) => t.removeAttribute('id'));
      o.classList.add('is-leaving', `is-leave-${dir}`);
      o.setAttribute('aria-hidden', 'true');
      o.inert = true;
      setTimeout(() => o.remove(), reducedMotion ? 0 : 520);
    });

    screen.classList.add(`is-enter-${dir}`);
    stage.appendChild(screen);
    requestAnimationFrame(() => requestAnimationFrame(() => screen.classList.remove(`is-enter-${dir}`)));

    updateProgress();
    const focusTarget = screen.querySelector('[data-autofocus]') || screen.querySelector('h1');
    setTimeout(() => focusTarget && focusTarget.focus({ preventScroll: true }), reducedMotion ? 0 : 380);
  }

  function header(screen, node) {
    const qs = questionIds(E.projectedPath(state.answers));
    const n = qs.indexOf(state.current) + 1;
    const wrap = el('div', 'bf-q');
    wrap.appendChild(el('span', 'bf-q__num', `${n}<span aria-hidden="true"> →</span>`));
    const h = el('h1', 'bf-q__title', esc(E.fill(node.title, state.answers)));
    h.id = 'q-title';
    h.tabIndex = -1;
    wrap.appendChild(h);
    if (node.hint) wrap.appendChild(el('p', 'bf-q__hint', esc(node.hint)));
    if (node.optional) wrap.querySelector('.bf-q__hint') || wrap.appendChild(el('p', 'bf-q__hint', 'Optional.'));
    screen.appendChild(wrap);
    return wrap;
  }

  function okButton(label = 'OK') {
    const row = el('div', 'bf-ok');
    const btn = el('button', 'bf-btn', `${esc(label)} <span aria-hidden="true">✓</span>`);
    btn.type = 'button';
    btn.addEventListener('click', next);
    row.appendChild(btn);
    row.appendChild(el('span', 'bf-ok__hint', 'press <strong>Enter ↵</strong>'));
    return row;
  }

  function buildIntro(screen, node) {
    screen.appendChild(el('p', 'bf-eyebrow', 'Website estimate'));
    const h = el('h1', 'bf-intro__title', esc(node.title));
    h.id = 'q-title';
    h.tabIndex = -1;
    screen.appendChild(h);
    screen.appendChild(el('p', 'bf-intro__body', esc(node.body)));

    const row = el('div', 'bf-ok');
    const resume = saved && saved.current && saved.current !== B.start && B.nodes[saved.current];
    const start = el('button', 'bf-btn bf-btn--big', `${esc(node.cta)} <span aria-hidden="true">→</span>`);
    start.type = 'button';
    start.dataset.autofocus = '';
    start.addEventListener('click', () => {
      state = { answers: {}, history: [], current: B.start };
      next();
    });
    row.appendChild(start);
    if (resume) {
      const cont = el('button', 'bf-btn bf-btn--ghost', 'Continue where I left off');
      cont.type = 'button';
      cont.addEventListener('click', () => {
        state = saved;
        saved = null;
        render('up');
      });
      row.appendChild(cont);
    } else {
      row.appendChild(el('span', 'bf-ok__hint', 'press <strong>Enter ↵</strong>'));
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
    input.placeholder = node.placeholder || 'Type your answer here…';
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
    card.innerHTML = `<span class="bf-tip__label">Idea</span><p>${esc(option.tip)}</p>`;
    box.prepend(card);
  }

  function buildChoice(screen, node) {
    header(screen, node);
    const options = E.getOptions(node);
    const list = el('div', 'bf-opts');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', 'q-title');
    const current = E.getAnswer(node, state.answers);
    const suggested = node.suggestBy ? E.suggestedSiteType(state.answers) : null;
    const tips = tipBox();

    options.forEach((o, i) => {
      const badge = o.id === suggested ? '<span class="bf-badge">Suggested</span>' : '';
      const btn = optionButton(o, i, current === o.id, badge);
      if (i === 0) btn.dataset.autofocus = '';
      btn.addEventListener('click', () => pickChoice(node, o, list, tips));
      list.appendChild(btn);
    });
    screen.appendChild(list);
    screen.appendChild(tips);
    if (current) showTip(tips, options.find((o) => o.id === current), true);
    if (node.optional) screen.appendChild(okButton('Skip'));
  }

  let advanceTimer;
  function pickChoice(node, option, list, tips) {
    state.answers[node.key] = option.id;
    save();
    list.querySelectorAll('.bf-opt').forEach((b) => {
      const on = b.dataset.key === LETTERS[E.getOptions(node).indexOf(option)];
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('is-blink', on && !reducedMotion);
    });
    updateProgress();
    clearTimeout(advanceTimer);
    // an option with an idea waits a moment longer so it can be read,
    // and the client moves on with OK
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
    const options = E.getOptions(node);
    const list = el('div', 'bf-opts bf-opts--multi');
    list.setAttribute('role', 'group');
    list.setAttribute('aria-labelledby', 'q-title');
    const current = new Set(E.getAnswer(node, state.answers) || []);
    const suggested = node.prefillFrom ? new Set(E.suggestedFeatures(state.answers)) : new Set();
    const tips = tipBox();

    options.forEach((o, i) => {
      const badge = suggested.has(o.id) ? '<span class="bf-badge">Suggested</span>' : '';
      const btn = optionButton(o, i, current.has(o.id), badge);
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
        else tips.querySelectorAll(`[data-for="${o.id}"]`).forEach((t) => t.remove());
        save();
        updateProgress();
      });
      list.appendChild(btn);
    });
    screen.appendChild(list);
    screen.appendChild(tips);
    options.filter((o) => current.has(o.id)).reverse().forEach((o) => showTip(tips, o, false));
    screen.appendChild(okButton());
  }

  function buildResult(screen, node) {
    const a = state.answers;
    const est = E.estimate(a);
    const ideas = E.suggestions(a);
    const name = a.name ? a.name.trim() : 'your business';

    screen.appendChild(el('p', 'bf-eyebrow', `Estimate for ${esc(name)}`));
    const h = el('h1', 'bf-price', esc(E.fmtPrice(est.price)));
    h.id = 'q-title';
    h.tabIndex = -1;
    screen.appendChild(h);
    screen.appendChild(el('p', 'bf-result__meta', `${esc(B.siteTypes[est.type].label)} · about ${esc(E.fmtWeeks(est.weeks))}`));

    if (!est.confirmed) {
      screen.appendChild(el('p', 'bf-notice', '<strong>Sample numbers.</strong> The prices on this page are placeholders and not final yet.'));
    }

    const grid = el('div', 'bf-result__grid');

    const left = el('div', 'bf-card');
    left.appendChild(el('h2', 'bf-card__title', "What's in it"));
    const ul = el('ul', 'bf-lines');
    est.lines.forEach((l) => {
      const li = el('li');
      li.innerHTML = `<span>${esc(l.label)}</span><span>${l.price[1] === 0 ? 'included' : esc(E.fmtPrice(l.price))}</span>`;
      ul.appendChild(li);
    });
    left.appendChild(ul);
    left.appendChild(el('p', 'bf-card__note', 'This is a range, not a quote. You get the exact price and timeline on WhatsApp before any work starts.'));
    grid.appendChild(left);

    const right = el('div', 'bf-card bf-card--ideas');
    right.appendChild(el('h2', 'bf-card__title', `Ideas for ${esc(name)}`));
    if (ideas.length) {
      const ol = el('ol', 'bf-ideas');
      ideas.forEach((s) => ol.appendChild(el('li', `bf-ideas__item bf-ideas__item--${s.kind}`, esc(s.text))));
      right.appendChild(ol);
    } else {
      right.appendChild(el('p', 'bf-card__note', 'Tell me more on WhatsApp and I will suggest where to start.'));
    }
    grid.appendChild(right);

    // the hand-off sits right under the price, before the details
    const actions = el('div', 'bf-result__actions');
    const wa = el('a', 'bf-btn bf-btn--big bf-btn--wa', 'Send this brief on WhatsApp <span aria-hidden="true">↗</span>');
    wa.href = E.waLink(a);
    wa.target = '_blank';
    wa.rel = 'noopener';
    wa.dataset.autofocus = '';
    actions.appendChild(wa);
    actions.appendChild(el('p', 'bf-result__hint', 'WhatsApp opens with your answers already written. Nothing is sent until you press send.'));
    screen.appendChild(actions);
    screen.appendChild(grid);

    const details = el('details', 'bf-msg');
    details.appendChild(el('summary', '', 'See the message'));
    details.appendChild(el('pre', 'bf-msg__body', esc(E.waMessage(a))));
    screen.appendChild(details);

    const again = el('div', 'bf-result__again');
    const back = el('button', 'bf-btn bf-btn--ghost', 'Change answers');
    back.type = 'button';
    back.addEventListener('click', prev);
    const reset = el('button', 'bf-btn bf-btn--ghost', 'Start over');
    reset.type = 'button';
    reset.addEventListener('click', restart);
    again.append(back, reset);
    screen.appendChild(again);
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const node = B.nodes[state.current];
    const typing = e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA';
    const onControl = e.target.tagName === 'BUTTON' || e.target.tagName === 'A' || e.target.tagName === 'SUMMARY';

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
