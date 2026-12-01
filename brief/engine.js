/* ============================================================
   Brief engine: routing, progress, estimate, suggestions and the
   WhatsApp message. Pure functions over window.BRIEF and an
   `answers` object; used by the questionnaire and the flow canvas.
   The language comes from answers.lang ('en' or 'id'); texts for
   it are overlaid from i18n.js, falling back to English.
   ============================================================ */

(function () {
  const B = window.BRIEF;

  /* ---------- Language ---------- */
  function lang(answers) {
    return answers && answers.lang === 'id' ? 'id' : 'en';
  }
  function pack(answers) {
    return (B.i18n && B.i18n[lang(answers)]) || {};
  }
  function ui(answers, key, vars) {
    const en = (B.i18n && B.i18n.en.ui) || {};
    let s = (pack(answers).ui || {})[key];
    if (s === undefined) s = en[key] !== undefined ? en[key] : key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    return s;
  }

  /* A node with its texts in the answers' language */
  function node(id, answers) {
    const base = B.nodes[id];
    const over = (pack(answers).nodes || {})[id];
    const n = Object.assign({ id }, base);
    if (!over) return n;
    Object.keys(over).forEach((k) => {
      if (k === 'options' || k === 'descriptions') return;
      n[k] = over[k];
    });
    if (base.options && over.options) {
      n.options = base.options.map((o) => Object.assign({}, o, over.options[o.id]));
    }
    if (over.descriptions) n.descriptions = Object.assign({}, base.descriptions, over.descriptions);
    return n;
  }

  function listLabel(list, id, answers) {
    const over = (pack(answers)[list] || {})[id];
    return (over && over.label) || B[list][id].label;
  }
  const siteTypeLabel = (id, answers) => listLabel('siteTypes', id, answers);
  const featureLabel = (id, answers) => listLabel('featureList', id, answers);

  /* Options for a node, including ones built from a shared list */
  function getOptions(n, answers) {
    if (n.options) return n.options;
    if (n.optionsFrom) {
      return Object.entries(B[n.optionsFrom]).map(([id, o]) => ({
        id,
        label: listLabel(n.optionsFrom, id, answers),
        enLabel: o.label,
        wa: o.wa,
        desc: n.descriptions ? n.descriptions[id] : undefined,
      }));
    }
    return [];
  }

  /* An answer is only valid if it still matches this node's options
     (the five `problems_*` nodes share one key). */
  function getAnswer(n, answers) {
    const v = answers[n.key];
    if (v === undefined || v === null) return v;
    if (n.type === 'text') return v;
    const ids = getOptions(n).map((o) => o.id);
    if (n.type === 'multi') return Array.isArray(v) ? v.filter((x) => ids.includes(x)) : undefined;
    return ids.includes(v) ? v : undefined;
  }

  function isAnswered(n, answers) {
    if (n.type === 'intro' || n.type === 'result') return false;
    const v = getAnswer(n, answers);
    if (n.type === 'multi') return Array.isArray(v); // an empty pick still counts
    return v !== undefined && v !== '';
  }

  function isQuestion(n) {
    return !['intro', 'result'].includes(n.type) && !n.meta;
  }

  function matches(when, answers) {
    return Object.entries(when).every(([key, values]) => {
      const v = answers[key];
      return Array.isArray(v) ? v.some((x) => values.includes(x)) : values.includes(v);
    });
  }

  /* Next node id. Rules are checked in order; a rule without `when`
     is the default. */
  function resolveNext(n, answers) {
    if (!n.next) return null;
    if (typeof n.next === 'string') return n.next;
    for (const rule of n.next) {
      if (!rule.when || matches(rule.when, answers)) return rule.to;
    }
    return null;
  }

  /* The full path from the start with the answers so far. Unanswered
     branches follow their default rule, so the path (and the progress
     bar) shrinks or grows as answers change it. */
  function projectedPath(answers) {
    const path = [];
    let id = B.start;
    const seen = new Set();
    while (id && !seen.has(id)) {
      seen.add(id);
      path.push(id);
      const n = B.nodes[id];
      if (n.type === 'result') break;
      id = resolveNext(n, answers);
    }
    return path;
  }

  /* Option objects picked on the current path, in the answers' language */
  function pickedOptions(answers) {
    const out = [];
    projectedPath(answers).forEach((id) => {
      const n = node(id, answers);
      if (!n.key || n.type === 'text' || n.meta) return;
      const v = getAnswer(n, answers);
      const ids = Array.isArray(v) ? v : v ? [v] : [];
      getOptions(n, answers).forEach((o) => {
        if (ids.includes(o.id)) out.push({ node: n, option: o });
      });
    });
    return out;
  }

  /* Features pre-ticked from earlier answers */
  function suggestedFeatures(answers) {
    const set = new Set();
    pickedOptions(answers).forEach(({ option }) => (option.adds || []).forEach((f) => set.add(f)));
    if (answers.siteType === 'menu' || answers.siteType === 'catalog') set.add('wa');
    if (answers.siteType === 'school') set.add('register');
    return Object.keys(B.featureList).filter((f) => set.has(f));
  }

  function suggestedSiteType(answers) {
    return B.nodes.siteType.suggestBy[answers.bizType] || 'landing';
  }

  /* ---------- Estimate ---------- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];

  function estimate(answers) {
    const P = B.pricing;
    const type = answers.siteType || suggestedSiteType(answers);
    const base = P.base[type];
    const lines = [{ label: siteTypeLabel(type, answers), price: base.price }];
    let price = base.price.slice();
    let weeks = base.weeks.slice();

    const inPath = projectedPath(answers);
    if (inPath.includes('pages') && answers.pages && P.size.pages[answers.pages][1] > 0) {
      const p = P.size.pages[answers.pages];
      lines.push({ label: ui(answers, 'lineExtraPages'), price: p });
      price = add(price, p);
      weeks = add(weeks, [1, 1]);
    }
    if (inPath.includes('products') && answers.products && P.size.products[answers.products][1] > 0) {
      const p = P.size.products[answers.products];
      lines.push({ label: ui(answers, 'lineBiggerCatalog'), price: p });
      price = add(price, p);
      weeks = add(weeks, [0, 1]);
    }

    let featureWeeks = 0;
    (answers.features || []).forEach((f) => {
      const cfg = P.features[f];
      if (!cfg) return;
      featureWeeks += cfg.weeks;
      if (cfg.price[1] === 0) return;
      lines.push({ label: featureLabel(f, answers), price: cfg.price });
      price = add(price, cfg.price);
    });
    weeks = add(weeks, [Math.floor(featureWeeks), Math.ceil(featureWeeks)]);

    const rush = answers.deadline === 'rush';
    if (rush) {
      const extra = mul(price, P.rush - 1);
      lines.push({ label: ui(answers, 'lineRush'), price: extra });
      price = add(price, extra);
    }

    if (answers.content === 'none') weeks = add(weeks, P.contentMissingWeeks);
    if (answers.content === 'some') weeks = add(weeks, [0, 1]);

    if (answers.domain === 'no' || answers.domain === 'unsure') {
      const domain = P.domain.price;
      lines.push({ label: ui(answers, answers.domain === 'unsure' ? 'lineDomainMaybe' : 'lineDomain'), price: domain });
      price = add(price, domain);
    }

    const r = (n) => Math.round(n / P.roundTo) * P.roundTo;
    return {
      type,
      price: [r(price[0]), r(price[1])],
      weeks,
      rush,
      lines: lines.map((l) => ({ label: l.label, price: [r(l.price[0]), r(l.price[1])] })),
      confirmed: P.confirmed,
    };
  }

  /* ---------- Suggestions ---------- */
  function suggestions(answers) {
    const out = [];
    const seen = new Set();
    pickedOptions(answers).forEach(({ option }) => {
      if (option.tip && !seen.has(option.tip)) {
        seen.add(option.tip);
        out.push({ kind: 'tip', text: option.tip, from: option.label });
      }
    });

    const est = estimate(answers);

    if (answers.siteType && answers.siteType !== suggestedSiteType(answers)) {
      const label = siteTypeLabel(suggestedSiteType(answers), answers);
      const type = label.charAt(0).toLowerCase() + label.slice(1);
      out.push({ kind: 'plan', text: ui(answers, 'sugOtherType', { type }) });
    }

    if (est.rush && est.weeks[0] > 2) {
      out.push({ kind: 'warn', text: ui(answers, 'sugRushTight', { weeks: fmtWeeks(est.weeks, answers) }) });
    }

    const budget = getOptions(B.nodes.budget).find((o) => o.id === answers.budget);
    if (budget && budget.max && est.price[0] > budget.max) {
      const core = estimate(Object.assign({}, answers, { features: (answers.features || []).filter((f) => B.pricing.features[f].price[1] === 0), deadline: 'flex' }));
      if (core.price[0] <= budget.max) {
        out.push({ kind: 'plan', text: ui(answers, 'sugTwoSteps', { price: fmtPrice(core.price) }) });
      } else {
        const lp = estimate(Object.assign({}, answers, { siteType: 'landing', features: [], deadline: 'flex' }));
        out.push({ kind: 'plan', text: ui(answers, 'sugOnePage', { price: fmtPrice(lp.price) }) });
      }
    }
    return out;
  }

  /* ---------- Formatting ---------- */
  function fmtRp(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
  }
  function fmtPrice(p) {
    if (p[0] === p[1]) return fmtRp(p[0]);
    return `${fmtRp(p[0])} – ${fmtRp(p[1])}`;
  }
  function fmtWeeks(w, answers) {
    if (w[0] === w[1]) return `${w[0]} ${ui(answers, w[0] === 1 ? 'week' : 'weeks')}`;
    return `${w[0]}–${w[1]} ${ui(answers, 'weeks')}`;
  }
  function fill(text, answers) {
    return text.replace(/\{(\w+)\}/g, (_, k) => (answers[k] ? String(answers[k]).trim() : ui(answers, 'yourBusiness')));
  }

  /* ---------- WhatsApp hand-off, in the chosen language ---------- */
  function waMessage(answers) {
    const id = lang(answers) === 'id';
    const lines = [ui(answers, 'waIntro'), ''];
    projectedPath(answers).forEach((nid) => {
      const n = node(nid, answers);
      if (!n.waLabel || n.meta) return;
      const v = getAnswer(n, answers);
      let text;
      if (n.type === 'text') text = v;
      else {
        const ids = Array.isArray(v) ? v : v ? [v] : [];
        text = getOptions(n, answers).filter((o) => ids.includes(o.id)).map((o) => (id ? o.wa : o.label)).join(', ');
      }
      lines.push(`${n.waLabel}: ${text || '-'}`);
    });
    const est = estimate(answers);
    lines.push('', ui(answers, 'waEstimate', { price: fmtPrice(est.price), weeks: fmtWeeks(est.weeks, answers) }));
    return lines.join('\n');
  }

  function waLink(answers) {
    return `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(waMessage(answers))}`;
  }

  window.BriefEngine = {
    lang, ui, node, siteTypeLabel, featureLabel,
    getOptions, getAnswer, isAnswered, isQuestion, resolveNext, projectedPath, matches,
    suggestedFeatures, suggestedSiteType, estimate, suggestions,
    fmtPrice, fmtWeeks, fill, waMessage, waLink,
  };
})();
