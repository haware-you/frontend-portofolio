/* ============================================================
   Brief engine: routing, progress, estimate, suggestions and the
   WhatsApp message. Pure functions over window.BRIEF and an
   `answers` object; used by the questionnaire and the flow canvas.
   ============================================================ */

(function () {
  const B = window.BRIEF;

  /* Options for a node, including ones built from a shared list */
  function getOptions(node) {
    if (node.options) return node.options;
    if (node.optionsFrom) {
      return Object.entries(B[node.optionsFrom]).map(([id, o]) => ({
        id,
        label: o.label,
        wa: o.wa,
        desc: node.descriptions ? node.descriptions[id] : undefined,
      }));
    }
    return [];
  }

  /* An answer is only valid if it still matches this node's options
     (the five `problems_*` nodes share one key). */
  function getAnswer(node, answers) {
    const v = answers[node.key];
    if (v === undefined || v === null) return v;
    if (node.type === 'text') return v;
    const ids = getOptions(node).map((o) => o.id);
    if (node.type === 'multi') return Array.isArray(v) ? v.filter((x) => ids.includes(x)) : undefined;
    return ids.includes(v) ? v : undefined;
  }

  function isAnswered(node, answers) {
    if (node.type === 'intro' || node.type === 'result') return false;
    const v = getAnswer(node, answers);
    if (node.type === 'multi') return Array.isArray(v); // an empty pick still counts
    return v !== undefined && v !== '';
  }

  function matches(when, answers) {
    return Object.entries(when).every(([key, values]) => {
      const v = answers[key];
      return Array.isArray(v) ? v.some((x) => values.includes(x)) : values.includes(v);
    });
  }

  /* Next node id. Rules are checked in order; a rule without `when`
     is the default. */
  function resolveNext(node, answers) {
    if (!node.next) return null;
    if (typeof node.next === 'string') return node.next;
    for (const rule of node.next) {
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
      const node = B.nodes[id];
      if (node.type === 'result') break;
      id = resolveNext(node, answers);
    }
    return path;
  }

  /* Option objects picked on the current path */
  function pickedOptions(answers) {
    const out = [];
    projectedPath(answers).forEach((id) => {
      const node = B.nodes[id];
      if (!node.key || node.type === 'text') return;
      const v = getAnswer(node, answers);
      const ids = Array.isArray(v) ? v : v ? [v] : [];
      getOptions(node).forEach((o) => {
        if (ids.includes(o.id)) out.push({ node, option: o });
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
    const lines = [{ label: B.siteTypes[type].label, price: base.price }];
    let price = base.price.slice();
    let weeks = base.weeks.slice();

    const inPath = projectedPath(answers);
    if (inPath.includes('pages') && answers.pages && P.size.pages[answers.pages][1] > 0) {
      const p = P.size.pages[answers.pages];
      lines.push({ label: 'Extra pages', price: p });
      price = add(price, p);
      weeks = add(weeks, [1, 1]);
    }
    if (inPath.includes('products') && answers.products && P.size.products[answers.products][1] > 0) {
      const p = P.size.products[answers.products];
      lines.push({ label: 'Larger menu or catalog', price: p });
      price = add(price, p);
      weeks = add(weeks, [0, 1]);
    }

    let featureWeeks = 0;
    (answers.features || []).forEach((f) => {
      const cfg = P.features[f];
      if (!cfg) return;
      featureWeeks += cfg.weeks;
      if (cfg.price[1] === 0) return;
      lines.push({ label: B.featureList[f].label, price: cfg.price });
      price = add(price, cfg.price);
    });
    weeks = add(weeks, [Math.floor(featureWeeks), Math.ceil(featureWeeks)]);

    const rush = answers.deadline === 'rush';
    if (rush) {
      const extra = mul(price, P.rush - 1);
      lines.push({ label: 'Rush (live within 2 weeks)', price: extra });
      price = add(price, extra);
    }

    if (answers.content === 'none') weeks = add(weeks, P.contentMissingWeeks);
    if (answers.content === 'some') weeks = add(weeks, [0, 1]);

    let domain = null;
    if (answers.domain === 'no' || answers.domain === 'unsure') {
      domain = P.domain.price;
      lines.push({
        label: answers.domain === 'unsure' ? 'Domain + hosting, first year (if needed)' : 'Domain + hosting, first year',
        price: domain,
      });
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
      const s = B.siteTypes[suggestedSiteType(answers)].label.toLowerCase();
      out.push({ kind: 'plan', text: `Most businesses like yours start with a ${s}. Your choice works too; it's worth a quick talk about which fits first.` });
    }

    if (est.rush && est.weeks[0] > 2) {
      out.push({ kind: 'warn', text: `Two weeks is tight for this scope (usually ${fmtWeeks(est.weeks)}). Launch the core pages first and add the rest after.` });
    }

    const budget = getOptions(B.nodes.budget).find((o) => o.id === answers.budget);
    if (budget && budget.max && est.price[0] > budget.max) {
      const core = estimate(Object.assign({}, answers, { features: (answers.features || []).filter((f) => B.pricing.features[f].price[1] === 0), deadline: 'flex' }));
      if (core.price[0] <= budget.max) {
        out.push({ kind: 'plan', text: `This is above your budget. Build it in two steps: launch the core site first (about ${fmtPrice(core.price)}) and add features later.` });
      } else {
        const lp = estimate(Object.assign({}, answers, { siteType: 'landing', features: [], deadline: 'flex' }));
        out.push({ kind: 'plan', text: `This is above your budget. A one-page site (about ${fmtPrice(lp.price)}) is a solid start and can grow into the full site later.` });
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
  function fmtWeeks(w) {
    return w[0] === w[1] ? `${w[0]} week${w[0] === 1 ? '' : 's'}` : `${w[0]}–${w[1]} weeks`;
  }
  function fill(text, answers) {
    return text.replace(/\{(\w+)\}/g, (_, k) => (answers[k] ? String(answers[k]).trim() : 'your business'));
  }

  /* ---------- WhatsApp hand-off (Indonesian, per DESIGN.md) ---------- */
  function waMessage(answers) {
    const lines = ['Halo Hawaree, saya sudah isi form estimasi website.', ''];
    projectedPath(answers).forEach((id) => {
      const node = B.nodes[id];
      if (!node.waLabel) return;
      const v = getAnswer(node, answers);
      let text;
      if (node.type === 'text') text = v;
      else {
        const ids = Array.isArray(v) ? v : v ? [v] : [];
        text = getOptions(node).filter((o) => ids.includes(o.id)).map((o) => o.wa).join(', ');
      }
      lines.push(`${node.waLabel}: ${text || '-'}`);
    });
    const est = estimate(answers);
    lines.push('', `Estimasi dari form: ${fmtPrice(est.price)}, sekitar ${est.weeks[0]}–${est.weeks[1]} minggu`);
    return lines.join('\n');
  }

  function waLink(answers) {
    return `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(waMessage(answers))}`;
  }

  window.BriefEngine = {
    getOptions, getAnswer, isAnswered, resolveNext, projectedPath, matches,
    suggestedFeatures, suggestedSiteType, estimate, suggestions,
    fmtPrice, fmtWeeks, fill, waMessage, waLink,
  };
})();
