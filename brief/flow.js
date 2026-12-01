/* ============================================================
   Brief flow canvas (n8n-style). Built from window.BRIEF, so it
   always matches the questionnaire. Each routing rule is an output
   port. Click a node to inspect it; click answers in the panel to
   run a what-if and see which path a client would take.
   ============================================================ */

(function () {
  const B = window.BRIEF;
  const E = window.BriefEngine;

  const canvas = document.getElementById('canvas');
  const world = document.getElementById('world');
  const svg = document.getElementById('edges');
  const nodesLayer = document.getElementById('nodes');
  const panel = document.getElementById('panel');
  const simBox = document.getElementById('sim');

  const W = 250; // node width
  const HEAD = 84; // header height
  const ROW = 28; // output port row
  const COL = 340; // column spacing
  const GAP = 44; // vertical gap between nodes

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TYPE_LABEL = { intro: 'Start', text: 'Text answer', choice: 'Pick one', multi: 'Pick many', result: 'Result', send: 'Hand-off' };
  const TYPE_ICON = { intro: '▶', text: 'Aa', choice: '◉', multi: '☑', result: 'Rp', send: '↗' };

  /* ---------- Graph from the flow data ---------- */
  const graph = { nodes: {}, edges: [] };

  function optionLabel(key, value) {
    for (const id in B.nodes) {
      const n = B.nodes[id];
      if (n.key !== key) continue;
      const o = E.getOptions(n).find((x) => x.id === value);
      if (o) return o.label;
    }
    return value;
  }
  function short(s, n = 26) {
    return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
  }
  function ruleLabel(rule, nodeKey) {
    if (!rule.when) return 'otherwise';
    return Object.entries(rule.when)
      .map(([k, vals]) => {
        const names = vals.map((v) => short(optionLabel(k, v), 22)).join(' / ');
        return k === nodeKey ? names : `${k}: ${names}`;
      })
      .join(' & ');
  }

  Object.entries(B.nodes).forEach(([id, n]) => {
    let outs;
    if (n.type === 'result') outs = [{ label: '', to: 'send' }];
    else if (typeof n.next === 'string') outs = [{ label: '', to: n.next }];
    else outs = n.next.map((r) => ({ label: ruleLabel(r, n.key), to: r.to, rule: r }));
    graph.nodes[id] = { id, data: n, type: n.type, outs, x: 0, y: 0 };
  });
  graph.nodes.send = {
    id: 'send',
    type: 'send',
    data: { title: 'Client sends the brief on WhatsApp', type: 'send' },
    outs: [],
    x: 0,
    y: 0,
  };
  Object.values(graph.nodes).forEach((g) => {
    g.outs.forEach((o, i) => graph.edges.push({ from: g.id, port: i, to: o.to }));
    g.h = HEAD + Math.max(1, g.outs.length) * ROW + 12;
  });

  /* ---------- Layout: longest-path columns, rows by predecessors ---------- */
  function layout() {
    const depth = {};
    const visit = (id, d) => {
      if (depth[id] !== undefined && depth[id] >= d) return;
      depth[id] = d;
      graph.nodes[id].outs.forEach((o) => visit(o.to, d + 1));
    };
    visit(B.start, 0);

    const cols = [];
    Object.keys(graph.nodes).forEach((id) => {
      const d = depth[id] ?? 0;
      (cols[d] = cols[d] || []).push(graph.nodes[id]);
    });

    cols.forEach((col, c) => {
      col.forEach((n) => {
        const ins = graph.edges.filter((e) => e.to === n.id && depth[e.from] < c);
        n.want = ins.length
          ? ins.reduce((s, e) => s + portY(graph.nodes[e.from], e.port), 0) / ins.length - HEAD / 2 - ROW / 2
          : 0;
      });
      col.sort((a, b) => a.want - b.want);
      let bottom = -Infinity;
      col.forEach((n) => {
        n.y = Math.max(n.want, bottom + GAP);
        bottom = n.y + n.h;
        n.x = c * COL;
      });
      const shift = col.reduce((s, n) => s + (n.want - n.y), 0) / col.length;
      col.forEach((n) => (n.y += shift));
    });
  }

  function portY(n, i) {
    return n.y + HEAD + i * ROW + ROW / 2;
  }
  function inY(n) {
    return n.y + HEAD / 2;
  }

  /* ---------- What-if state ---------- */
  let sim = {};
  let selected = null;

  function takenPorts(answers) {
    const path = E.projectedPath(answers);
    const taken = new Set();
    path.forEach((id, i) => {
      const n = graph.nodes[id];
      if (!n) return;
      if (n.type === 'result') {
        taken.add(`${id}:0`);
        return;
      }
      const next = path[i + 1];
      if (!next) return;
      const idx = Array.isArray(n.data.next)
        ? n.data.next.findIndex((r) => !r.when || E.matches(r.when, answers))
        : 0;
      if (idx >= 0) taken.add(`${id}:${idx}`);
    });
    return { path: new Set(path.concat(path.includes('result') ? ['send'] : [])), taken };
  }

  /* ---------- Render nodes ---------- */
  function nodeTitle(n) {
    const t = n.data.title || '';
    return esc(t.replace(/\{(\w+)\}/g, (_, k) => (k === 'name' ? (sim.name || 'the business') : k)));
  }

  function nodeMeta(n) {
    const d = n.data;
    const bits = [];
    if (d.type === 'choice' || d.type === 'multi') bits.push(`${E.getOptions(d).length} options`);
    const tips = E.getOptions(d).filter((o) => o.tip).length;
    if (tips) bits.push(`${tips} idea${tips > 1 ? 's' : ''}`);
    if (pricedKeys.includes(d.key)) bits.push('affects price');
    if (d.optional) bits.push('optional');
    return bits.join(' · ');
  }
  const pricedKeys = ['siteType', 'pages', 'products', 'features', 'domain', 'deadline', 'content'];

  function renderNodes() {
    nodesLayer.innerHTML = '';
    Object.values(graph.nodes).forEach((n) => {
      const card = document.createElement('div');
      card.className = `fl-node t-${n.type}`;
      card.dataset.id = n.id;
      card.style.width = W + 'px';
      card.style.height = n.h + 'px';
      card.style.transform = `translate(${n.x}px, ${n.y}px)`;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${TYPE_LABEL[n.type]}: ${n.data.title || n.id}`);

      let html =
        `<div class="fl-node__head">` +
        `<span class="fl-node__icon">${TYPE_ICON[n.type]}</span>` +
        `<span class="fl-node__text"><span class="fl-node__type">${TYPE_LABEL[n.type]}${n.data.key ? ` · ${esc(n.data.key)}` : ''}</span>` +
        `<span class="fl-node__title">${nodeTitle(n)}</span></span></div>` +
        `<span class="fl-node__meta">${esc(nodeMeta(n))}</span>`;
      if (n.id !== B.start) html += `<span class="fl-port fl-port--in" style="top:${HEAD / 2 - 6}px"></span>`;
      n.outs.forEach((o, i) => {
        const top = HEAD + i * ROW;
        html +=
          `<span class="fl-out" style="top:${top}px;height:${ROW}px" data-port="${i}">` +
          `<span class="fl-out__label">${esc(o.label)}</span>` +
          `<span class="fl-port fl-port--out"></span></span>`;
      });
      card.innerHTML = html;
      nodesLayer.appendChild(card);
      bindNode(card, n);
    });
  }

  /* ---------- Render edges ---------- */
  function edgePath(a, i, b) {
    const x1 = a.x + W, y1 = portY(a, i);
    const x2 = b.x, y2 = inY(b);
    const dx = Math.max(70, Math.abs(x2 - x1) * 0.45);
    return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
  }

  function renderEdges() {
    const all = Object.values(graph.nodes);
    const minX = Math.min(...all.map((n) => n.x)) - 200;
    const minY = Math.min(...all.map((n) => n.y)) - 200;
    const maxX = Math.max(...all.map((n) => n.x + W)) + 200;
    const maxY = Math.max(...all.map((n) => n.y + n.h)) + 200;
    svg.setAttribute('viewBox', `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
    svg.style.left = minX + 'px';
    svg.style.top = minY + 'px';
    svg.setAttribute('width', maxX - minX);
    svg.setAttribute('height', maxY - minY);

    const { taken } = takenPorts(sim);
    const simOn = Object.keys(sim).length > 0;
    svg.innerHTML = graph.edges
      .map((e) => {
        const a = graph.nodes[e.from], b = graph.nodes[e.to];
        const on = taken.has(`${e.from}:${e.port}`);
        const sel = selected && (e.from === selected || e.to === selected);
        const cls = ['fl-edge', on && simOn ? 'is-on' : '', simOn && !on ? 'is-dim' : '', sel ? 'is-sel' : ''].join(' ');
        return `<path class="${cls}" d="${edgePath(a, e.port, b)}" />`;
      })
      .join('');
  }

  function paintState() {
    const { path, taken } = takenPorts(sim);
    const simOn = Object.keys(sim).length > 0;
    nodesLayer.querySelectorAll('.fl-node').forEach((card) => {
      const id = card.dataset.id;
      card.classList.toggle('is-on', simOn && path.has(id));
      card.classList.toggle('is-dim', simOn && !path.has(id));
      card.classList.toggle('is-sel', id === selected);
      card.querySelectorAll('.fl-out').forEach((p) => p.classList.toggle('is-on', simOn && taken.has(`${id}:${p.dataset.port}`)));
    });
    renderEdges();
    renderSim(simOn, path);
  }

  /* ---------- Pan / zoom ---------- */
  const view = { x: 40, y: 0, k: 0.8 };
  function applyView() {
    world.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.k})`;
    canvas.style.setProperty('--grid', `${24 * view.k}px`);
    canvas.style.backgroundPosition = `${view.x}px ${view.y}px`;
  }
  function zoomAt(k, cx, cy) {
    k = Math.min(2, Math.max(0.2, k));
    view.x = cx - ((cx - view.x) * k) / view.k;
    view.y = cy - ((cy - view.y) * k) / view.k;
    view.k = k;
    applyView();
  }
  function fit() {
    const all = Object.values(graph.nodes);
    const minX = Math.min(...all.map((n) => n.x)), maxX = Math.max(...all.map((n) => n.x + W));
    const minY = Math.min(...all.map((n) => n.y)), maxY = Math.max(...all.map((n) => n.y + n.h));
    const { w, h, top } = freeArea();
    const pad = 40;
    const k = Math.min((w - pad * 2) / (maxX - minX), (h - pad * 2) / (maxY - minY), 1);
    view.k = Math.max(0.2, k);
    view.x = (w - (maxX - minX) * view.k) / 2 - minX * view.k;
    view.y = top + (h - (maxY - minY) * view.k) / 2 - minY * view.k;
    applyView();
  }

  /* Canvas area not covered by the top bar and the side panel */
  function freeArea() {
    const r = canvas.getBoundingClientRect();
    const top = document.querySelector('.fl-bar').getBoundingClientRect().bottom;
    const pr = panel.getBoundingClientRect();
    const side = window.innerWidth > 760 && pr.width ? pr.width + 24 : 0;
    return { w: r.width - side, h: r.height - top, top };
  }

  /* First view: readable zoom, start of the flow on the left */
  function home() {
    const all = Object.values(graph.nodes);
    const minY = Math.min(...all.map((n) => n.y)), maxY = Math.max(...all.map((n) => n.y + n.h));
    const { h, top } = freeArea();
    view.k = window.innerWidth > 760 ? 0.85 : 0.6;
    view.x = 32;
    view.y = top + h / 2 - ((minY + maxY) / 2) * view.k;
    applyView();
  }

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const cx = e.clientX - r.left, cy = e.clientY - r.top;
    // pinch on a trackpad arrives as wheel + ctrlKey
    const pinch = e.ctrlKey || e.metaKey;
    // a mouse wheel moves in lines, or in big whole steps with no sideways part
    const mouseWheel = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 50 && Number.isInteger(e.deltaY));
    if (pinch) {
      zoomAt(view.k * Math.exp(-e.deltaY * 0.01), cx, cy);
    } else if (mouseWheel && !e.shiftKey) {
      zoomAt(view.k * Math.exp(-Math.sign(e.deltaY) * 0.15), cx, cy);
    } else {
      // trackpad two-finger scroll: pan
      view.x -= e.deltaX;
      view.y -= e.deltaY;
      applyView();
    }
  }, { passive: false });

  let pan = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.fl-node')) return;
    pan = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('is-panning');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!pan) return;
    const dx = e.clientX - pan.x, dy = e.clientY - pan.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) pan.moved = true;
    view.x = pan.vx + dx;
    view.y = pan.vy + dy;
    applyView();
  });
  canvas.addEventListener('pointerup', () => {
    if (pan && !pan.moved) select(null);
    pan = null;
    canvas.classList.remove('is-panning');
  });

  document.getElementById('zoomIn').addEventListener('click', () => {
    const r = canvas.getBoundingClientRect();
    zoomAt(view.k * 1.2, r.width / 2, r.height / 2);
  });
  document.getElementById('zoomOut').addEventListener('click', () => {
    const r = canvas.getBoundingClientRect();
    zoomAt(view.k / 1.2, r.width / 2, r.height / 2);
  });
  document.getElementById('fit').addEventListener('click', fit);
  document.getElementById('relayout').addEventListener('click', () => {
    layout();
    renderNodes();
    paintState();
  });
  document.getElementById('resetSim').addEventListener('click', () => {
    sim = {};
    renderNodes();
    paintState();
    renderPanel();
  });

  /* ---------- Node drag + select ---------- */
  function bindNode(card, n) {
    let drag = null;
    card.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      drag = { x: e.clientX, y: e.clientY, nx: n.x, ny: n.y, moved: false };
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = (e.clientX - drag.x) / view.k, dy = (e.clientY - drag.y) / view.k;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      if (!drag.moved) return;
      n.x = drag.nx + dx;
      n.y = drag.ny + dy;
      card.style.transform = `translate(${n.x}px, ${n.y}px)`;
      card.classList.add('is-drag');
      renderEdges();
    });
    card.addEventListener('pointerup', () => {
      if (drag && !drag.moved) select(n.id);
      card.classList.remove('is-drag');
      drag = null;
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(n.id);
      }
    });
  }

  function select(id) {
    selected = id;
    paintState();
    renderPanel();
  }

  /* ---------- Inspector + what-if panel ---------- */
  const P = B.pricing;
  function priceNote(node, o) {
    const f = (p) => (p[1] === 0 ? 'included' : '+' + E.fmtPrice(p));
    switch (node.key) {
      case 'siteType': return `base ${E.fmtPrice(P.base[o.id].price)}, ${E.fmtWeeks(P.base[o.id].weeks)}`;
      case 'pages': return f(P.size.pages[o.id]);
      case 'products': return f(P.size.products[o.id]);
      case 'features': return f(P.features[o.id].price);
      case 'domain': return o.id === 'yes' ? 'no cost' : `+${E.fmtPrice(P.domain.price)} first year`;
      case 'deadline': return o.id === 'rush' ? `×${P.rush} on build` : 'no change';
      case 'content': return o.id === 'none' ? `+${P.contentMissingWeeks.join('–')} weeks` : o.id === 'some' ? '+0–1 week' : 'no change';
      default: return '';
    }
  }

  function renderPanel() {
    if (!selected) {
      panel.innerHTML =
        `<h2 class="fl-panel__title">How to use</h2>` +
        `<ol class="fl-help">` +
        `<li>Click a node to see its question, options, ideas and price effect.</li>` +
        `<li>Click an answer in this panel to run a <strong>what-if</strong>. The path a client would take lights up and the estimate updates below.</li>` +
        `<li>Drag empty space to pan, scroll or pinch to zoom, drag a node to move it. <em>Tidy</em> puts everything back.</li>` +
        `</ol>` +
        `<p class="fl-panel__note">Edit <code>brief/flow-data.js</code> to change questions, branches or prices. This canvas and the questionnaire both update.</p>`;
      panel.classList.remove('is-open');
      return;
    }
    panel.classList.add('is-open');
    const g = graph.nodes[selected];
    const d = g.data;
    let html = `<button type="button" class="fl-panel__close" aria-label="Close">×</button>`;
    html += `<p class="fl-panel__type t-${g.type}">${TYPE_LABEL[g.type]}${d.key ? ` · <code>${esc(d.key)}</code>` : ''}${d.key !== g.id ? ` · <code>${esc(g.id)}</code>` : ''}</p>`;
    html += `<h2 class="fl-panel__title">${esc(d.title || '')}</h2>`;
    if (d.hint) html += `<p class="fl-panel__hint">${esc(d.hint)}</p>`;
    if (d.body) html += `<p class="fl-panel__hint">${esc(d.body)}</p>`;
    // Indonesian text from i18n.js, so translations can be checked here
    const idn = g.type === 'send' ? null : E.node(g.id, { lang: 'id' });
    const idOpts = idn ? E.getOptions(idn, { lang: 'id' }) : [];
    if (idn && idn.title !== d.title) html += `<p class="fl-panel__id"><b>ID</b> ${esc(idn.title)}${idn.hint && idn.hint !== d.hint ? `<br /><i>${esc(idn.hint)}</i>` : ''}</p>`;

    if (d.type === 'text') {
      html += `<label class="fl-field">What-if answer<input type="text" id="simText" value="${esc(sim[d.key] || '')}" placeholder="${esc(d.placeholder || '')}" /></label>`;
    }

    const opts = E.getOptions(d);
    if (opts.length) {
      const cur = sim[d.key];
      const isOn = (id) => (Array.isArray(cur) ? cur.includes(id) : cur === id);
      html += `<p class="fl-panel__sub">${d.type === 'multi' ? 'Toggle answers' : 'Pick an answer'} for the what-if</p><ul class="fl-opts">`;
      opts.forEach((o) => {
        const pn = priceNote(d, o);
        html +=
          `<li><button type="button" class="fl-opt${isOn(o.id) ? ' is-on' : ''}" data-opt="${esc(o.id)}">` +
          `<span class="fl-opt__label">${esc(o.label)}</span>` +
          (pn ? `<span class="fl-opt__price">${esc(pn)}</span>` : '') +
          (o.tip ? `<span class="fl-opt__tip"><b>Idea:</b> ${esc(o.tip)}</span>` : '') +
          (o.adds ? `<span class="fl-opt__adds">pre-ticks: ${o.adds.map((f) => esc(B.featureList[f].label)).join(', ')}</span>` : '') +
          (() => {
            const io = idOpts.find((x) => x.id === o.id);
            if (!io || (io.label === o.label && io.tip === o.tip)) return '';
            return `<span class="fl-opt__idn"><b>ID</b> ${esc(io.label)}${io.tip && io.tip !== o.tip ? ` · ${esc(io.tip)}` : ''}</span>`;
          })() +
          `<span class="fl-opt__wa">WhatsApp: ${esc(o.wa)}</span>` +
          `</button></li>`;
      });
      html += `</ul>`;
    }

    if (g.outs.length) {
      html += `<p class="fl-panel__sub">Routing</p><ul class="fl-routes">`;
      g.outs.forEach((o) => {
        const to = graph.nodes[o.to];
        html += `<li><span>${esc(o.label || 'always')}</span><button type="button" class="fl-link" data-go="${esc(o.to)}">→ ${esc(short(to.data.title || o.to, 34))}</button></li>`;
      });
      html += `</ul>`;
    }
    panel.innerHTML = html;

    panel.querySelector('.fl-panel__close').addEventListener('click', () => select(null));
    panel.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
      select(b.dataset.go);
      centerOn(b.dataset.go);
    }));
    const text = panel.querySelector('#simText');
    if (text) text.addEventListener('input', () => {
      if (text.value.trim()) sim[d.key] = text.value;
      else delete sim[d.key];
      renderNodes();
      paintState();
    });
    panel.querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.opt;
      if (d.type === 'multi') {
        const set = new Set(Array.isArray(sim[d.key]) ? sim[d.key] : []);
        set.has(id) ? set.delete(id) : set.add(id);
        sim[d.key] = opts.map((o) => o.id).filter((x) => set.has(x));
      } else {
        sim[d.key] = sim[d.key] === id ? undefined : id;
        if (sim[d.key] === undefined) delete sim[d.key];
      }
      paintState();
      renderPanel();
    }));
  }

  function centerOn(id) {
    const n = graph.nodes[id];
    const r = canvas.getBoundingClientRect();
    view.x = r.width / 2 - (n.x + W / 2) * view.k;
    view.y = r.height / 2 - (n.y + n.h / 2) * view.k;
    world.style.transition = 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)';
    applyView();
    setTimeout(() => (world.style.transition = ''), 460);
  }

  /* ---------- Live estimate for the what-if ---------- */
  function renderSim(simOn, path) {
    if (!simOn) {
      simBox.innerHTML = `<p class="fl-sim__label">What-if</p><p class="fl-sim__empty">Pick answers to see the path and the estimate.</p>`;
      return;
    }
    const answers = Object.assign({}, sim);
    if (!answers.features) answers.features = E.suggestedFeatures(answers);
    const est = E.estimate(answers);
    const ideas = E.suggestions(answers);
    const qs = [...path].filter((id) => B.nodes[id] && E.isQuestion(B.nodes[id]));
    simBox.innerHTML =
      `<p class="fl-sim__label">What-if${P.confirmed ? '' : ' · placeholder prices'}</p>` +
      `<p class="fl-sim__price">${esc(E.fmtPrice(est.price))}</p>` +
      `<p class="fl-sim__meta">${esc(E.siteTypeLabel(est.type, answers))} · ${esc(E.fmtWeeks(est.weeks, answers))} · ${qs.length} questions on this path · ${ideas.length} idea${ideas.length === 1 ? "" : "s"}</p>` +
      (sim.features ? '' : `<p class="fl-sim__meta">Features: pre-ticked from answers</p>`);
  }

  /* ---------- Go ---------- */
  layout();
  renderNodes();
  paintState();
  renderPanel();
  home();
})();
