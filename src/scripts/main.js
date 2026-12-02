// IVT Hausverwaltung – kleines Vanilla-JS für Menü, Modal, Fristen-Check, Formulare und Tracking.
// Inhalte funktionieren auch ohne JS; alles hier ist progressive Verbesserung.

const SHOW_TRACKING_LOG = true; // Demo-Panel für Pitch. BEI GO-LIVE auf false setzen.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat/gesperrt */ } },
};

/* ---------- Tracking (dataLayer, GTM-bereit) ---------- */
window.dataLayer = window.dataLayer || [];
const tlog = $('[data-tlog]');
let tcount = 0;
export function track(event, params = {}) {
  window.dataLayer.push({ event, ...params });
  if (!SHOW_TRACKING_LOG || !tlog) return;
  tcount += 1;
  $('[data-tlog-count]').textContent = String(tcount);
  const li = document.createElement('li');
  const t = document.createElement('time');
  t.textContent = new Date().toLocaleTimeString('de-AT');
  li.append(t, `${event}${params.label ? ' · ' + params.label : ''}`);
  $('[data-tlog-list]').prepend(li);
}
if (SHOW_TRACKING_LOG && tlog) {
  tlog.hidden = false;
  $('[data-tlog-toggle]').addEventListener('click', () => tlog.classList.toggle('is-open'));
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-track]');
  if (!el || el.tagName === 'DETAILS') return;
  track(el.dataset.track, { label: el.dataset.trackLabel || el.textContent.trim().slice(0, 60) });
});
$$('details[data-track]').forEach((d) =>
  d.addEventListener('toggle', () => d.open && track(d.dataset.track, { label: d.dataset.trackLabel })),
);
const depths = [25, 50, 75, 100];
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const pct = max > 0 ? (scrollY / max) * 100 : 100;
    while (depths.length && pct >= depths[0]) track('scroll_depth', { label: depths.shift() + ' %' });
    hdr?.classList.toggle('is-small', scrollY > 40);
    if (sbar) sbar.classList.toggle('is-on', scrollY > (hero ? hero.offsetHeight * 0.8 : 300));
    ticking = false;
  });
}, { passive: true });

/* ---------- Header, Menü, Announcement ---------- */
const hdr = $('[data-hdr]');
const sbar = $('[data-sbar]');
const hero = $('.hero, .phero');
const mnav = $('[data-mnav]');
const burger = $('[data-menu-open]');
const setMenu = (open) => {
  mnav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('modal-open', open);
  if (open) $('[data-menu-close]').focus(); else burger.focus();
};
burger?.addEventListener('click', () => setMenu(true));
$('[data-menu-close]')?.addEventListener('click', () => setMenu(false));
$$('a', mnav).forEach((a) => a.addEventListener('click', () => mnav.classList.remove('is-open') || document.body.classList.remove('modal-open')));

const ann = $('[data-ann]');
if (ann) {
  const until = store.get('ivt_ann_closed');
  if (until && until > Date.now()) ann.remove();
  else {
    const msgs = $$('.ann__msg', ann);
    let i = 0, paused = false;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (msgs.length > 1 && !reduce) {
      setInterval(() => {
        if (paused) return;
        msgs[i].classList.remove('is-on');
        i = (i + 1) % msgs.length;
        msgs[i].classList.add('is-on');
      }, 5000);
      ['mouseenter', 'focusin'].forEach((ev) => ann.addEventListener(ev, () => (paused = true)));
      ['mouseleave', 'focusout'].forEach((ev) => ann.addEventListener(ev, () => (paused = false)));
    }
    $('[data-ann-close]').addEventListener('click', () => { store.set('ivt_ann_closed', Date.now() + 7 * 864e5); ann.remove(); });
  }
}

/* ---------- Beratungs-Modal ---------- */
const modal = $('#modal');
if (modal) {
  const form = $('#modal-form');
  const steps = $$('.mstep[data-step]', modal).filter((s) => s.dataset.step !== 'done');
  const done = $('[data-step="done"]', modal);
  const next = $('[data-next]', modal);
  const back = $('[data-back]', modal);
  const bar = $('.modal__bar', modal);
  let cur = 0, lastFocus = null;

  const valid = (n) => {
    const s = steps[n];
    if (n === 0) return !!$('input[name="rolle"]:checked', s);
    if (n === 1) return $$('input[name="anliegen"]:checked', s).length > 0;
    if (n === 2) return !!$('input[name="einheiten"]:checked', s) && !!$('input[name="zeitpunkt"]:checked', s);
    if (n === 4) return $$('[required]', s).every((f) => (f.type === 'checkbox' ? f.checked : f.value.trim().length > 1));
    return true;
  };
  const show = (n, focus = true) => {
    cur = n;
    steps.forEach((s, i) => s.classList.toggle('is-on', i === n));
    done.classList.remove('is-on');
    $('[data-step-name]', modal).textContent = steps[n].dataset.name;
    $('[data-step-count]', modal).textContent = `Schritt ${n + 1} von ${steps.length}`;
    $('i', bar).style.width = `${((n + 1) / steps.length) * 100}%`;
    bar.setAttribute('aria-valuenow', String(n + 1));
    back.hidden = n === 0;
    next.firstChild.textContent = n === steps.length - 1 ? 'Anfrage senden ' : 'Weiter ';
    next.disabled = !valid(n);
    $('.modal__body', modal).scrollTop = 0;
    if (focus) (steps[n].querySelector('input:not([type=hidden]), textarea, select') || next).focus({ preventScroll: true });
    track('modal_step', { label: `${n + 1} – ${steps[n].dataset.name}` });
  };
  const open = (btn) => {
    lastFocus = document.activeElement;
    mnav?.classList.remove('is-open');
    modal.hidden = false;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    $('[data-source]', form).value = location.pathname + (btn?.dataset.trackLabel ? ` | ${btn.dataset.trackLabel}` : '');
    $('[data-prog]', modal).hidden = false;
    $('[data-foot]', modal).hidden = false;
    // Vorausfüllung über data-who / data-topic
    const who = btn?.dataset.who, topic = btn?.dataset.topic;
    if (who) $$('input[name="rolle"]', form).forEach((r) => (r.checked = r.value === who));
    if (topic) $$('input[name="anliegen"]', form).forEach((c) => { if (c.value === topic) c.checked = true; });
    track('modal_open', { label: btn?.dataset.trackLabel || '' });
    show(who && valid(0) ? 1 : 0);
  };
  const close = () => {
    modal.classList.remove('is-open');
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    lastFocus?.focus?.();
  };
  document.addEventListener('click', (e) => {
    const o = e.target.closest('[data-modal-open]');
    if (o) { e.preventDefault(); open(o); }
    if (e.target.closest('[data-modal-close]')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (modal.classList.contains('is-open')) close(); else if (mnav?.classList.contains('is-open')) setMenu(false); }
    if (e.key === 'Tab' && modal.classList.contains('is-open')) {
      const f = $$('button, a[href], input:not([type=hidden]):not([tabindex="-1"]), select, textarea', modal).filter((el) => el.offsetParent !== null && !el.disabled);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  form.addEventListener('input', () => (next.disabled = !valid(cur)));
  form.addEventListener('change', (e) => {
    next.disabled = !valid(cur);
    if (e.target.matches('[data-auto]') && valid(cur)) setTimeout(() => show(cur + 1), 180);
  });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); if (!next.disabled) next.click(); }
  });
  back.addEventListener('click', () => show(Math.max(0, cur - 1)));
  next.addEventListener('click', async () => {
    if (!valid(cur)) return;
    if (cur < steps.length - 1) return show(cur + 1);
    const msg = $('[data-msg]', form);
    const mail = form.elements.email;
    if (mail.value && !mail.checkValidity()) { msg.textContent = 'Bitte prüfen Sie die E-Mail-Adresse.'; mail.focus(); return; }
    next.disabled = true; msg.textContent = '';
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!res.ok && location.hostname !== 'localhost') throw new Error(String(res.status));
      steps.forEach((s) => s.classList.remove('is-on'));
      done.classList.add('is-on');
      $('[data-prog]', modal).hidden = true;
      $('[data-foot]', modal).hidden = true;
      done.focus();
      track('generate_lead', { label: `angebot · ${form.elements.rolle.value}` });
      form.reset();
    } catch {
      msg.textContent = 'Das Senden hat nicht geklappt. Bitte versuchen Sie es erneut oder rufen Sie uns an.';
      next.disabled = false;
    }
  });
}

/* ---------- Normale Formulare (Kontakt, Karriere) per AJAX ---------- */
$$('form[data-ajax]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('[data-msg]', form);
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const btn = $('button[type=submit]', form);
    btn.disabled = true;
    try {
      const res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!res.ok && location.hostname !== 'localhost') throw new Error(String(res.status));
      track('generate_lead', { label: form.getAttribute('name') });
      location.href = '/danke/';
    } catch {
      if (msg) msg.textContent = 'Das Senden hat nicht geklappt. Bitte versuchen Sie es erneut oder rufen Sie uns an.';
      btn.disabled = false;
    }
  });
});

/* ---------- Fristen-Check (Lead-Magnet) ---------- */
const tool = $('[data-fristen]');
if (tool) {
  const out = $('[data-fristen-out]', tool);
  const fmt = (d) => d.toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });
  const calc = (interacted) => {
    const art = $('input[name="f-art"]:checked', tool).value;
    const vertrag = $('input[name="f-vertrag"]:checked', tool).value;
    const m = Number($('select[name="f-monat"]', tool).value); // 0–11, Monatsende
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let html = '';
    if (art === 'zinshaus') {
      html = `<span class="badge">Zinshaus</span><p class="tool__date">Es gilt Ihr Verwaltungsvertrag</p>
        <p>Bei Zinshäusern im Allein- oder schlichten Miteigentum richtet sich die Kündigung nach dem Vertrag mit der bisherigen Verwaltung. Wir sehen uns Ihren Vertrag kostenlos an und nennen den frühestmöglichen Übernahmetermin.</p>`;
    } else {
      let y = today.getFullYear();
      let end = new Date(y, m + 1, 0);
      let deadline = new Date(y, m - 2, 0);
      if (deadline < today) { y += 1; end = new Date(y, m + 1, 0); deadline = new Date(y, m - 2, 0); }
      const days = Math.round((deadline - today) / 864e5);
      const intro = vertrag === 'befristet'
        ? 'Befristete Verträge über mehr als drei Jahre können nach Ablauf von drei Jahren mit derselben Frist gekündigt werden. Ist diese Zeit um, gilt:'
        : vertrag === 'unklar' ? 'Wenn Ihr Vertrag unbefristet ist, gilt:' : 'Für Ihren unbefristeten Vertrag gilt:';
      html = `<span class="badge">Wohnungseigentum · § 21 WEG 2002</span>
        <p style="margin-top:12px">${intro}</p>
        <p class="tool__date">Kündigung bis ${fmt(deadline)}</p>
        <p>Die Kündigung muss bis dahin bei der bisherigen Verwaltung einlangen. Der Wechsel wirkt zum <b>${fmt(end)}</b>. Sie haben noch <b>${days} Tage</b> für Angebot und Mehrheitsbeschluss.</p>`;
    }
    out.innerHTML = `${html}
      <button class="btn btn--primary btn--block" type="button" data-modal-open data-who="${art === 'zinshaus' ? 'Zinshaus-Eigentümer' : 'Wohnungseigentümer / WEG'}" data-topic="Verwalterwechsel" data-track="cta_click" data-track-label="fristen-check: Wechsel begleiten lassen">Wechsel kostenlos begleiten lassen</button>
      <p class="tool__note">Orientierungshilfe, keine Rechtsberatung. Aus wichtigem Grund ist eine Auflösung auch außerhalb dieser Frist möglich.</p>`;
    if (interacted) track('tool_use', { label: `fristen-check · ${art} · ${vertrag}` });
  };
  tool.addEventListener('change', () => calc(true));
  calc(false);
}

/* ---------- FAQ-Suche ---------- */
const fs = $('[data-faq-search]');
if (fs) {
  fs.addEventListener('input', () => {
    const q = fs.value.trim().toLowerCase();
    $$('.faq details').forEach((d) => (d.hidden = !!q && !d.textContent.toLowerCase().includes(q)));
    $$('.faq-group').forEach((g) => (g.hidden = !$$('details:not([hidden])', g).length));
    const empty = $('[data-faq-empty]');
    if (empty) empty.hidden = $$('.faq details:not([hidden])').length > 0;
  });
}

/* ---------- Cookie-Banner (Opt-in, gleichwertige Buttons) ---------- */
const cookie = $('[data-cookie]');
if (cookie) {
  const loadGtm = () => { /* GTM-Snippet hier aktivieren: Container-ID eintragen. */ };
  const c = store.get('ivt_consent');
  if (!c) setTimeout(() => cookie.classList.add('is-on'), 1200);
  else if (c === 'yes') loadGtm();
  $$('[data-cookie-set]').forEach((b) => b.addEventListener('click', () => {
    store.set('ivt_consent', b.dataset.cookieSet);
    cookie.classList.remove('is-on');
    track('consent_update', { label: b.dataset.cookieSet });
    if (b.dataset.cookieSet === 'yes') loadGtm();
  }));
  $('[data-cookie-open]')?.addEventListener('click', () => cookie.classList.add('is-on'));
}

/* ---------- Tastatur offen (mobil): Sticky-Leiste ausblenden ---------- */
document.addEventListener('focusin', (e) => document.body.classList.toggle('kb-open', e.target.matches('input, textarea, select')));

/* ---------- Dezente Einblendungen ---------- */
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el) => io.observe(el));
} else $$('.rv').forEach((el) => el.classList.add('is-in'));

/* ---------- Wertsicherungsrechner (VPI) ---------- */
const vpi = $('[data-vpi]');
if (vpi) {
  const D = JSON.parse($('#vpi-data').textContent);
  const MON = ['Jänner', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  const lab = (k) => `${MON[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;
  const eur = (n) => n.toLocaleString('de-AT', { style: 'currency', currency: 'EUR' });
  const [amount, base, from, to, out] = ['#v-amount', '#v-base', '#v-from', '#v-to', '[data-vpi-out]'].map((s) => $(s, vpi));
  const fill = () => {
    const keys = Object.keys(D.series[base.value]).sort();
    const keep = [from.value, to.value];
    [from, to].forEach((sel, i) => {
      sel.innerHTML = keys.slice().reverse().map((k) => `<option value="${k}">${lab(k)} (${String(D.series[base.value][k]).replace('.', ',')})</option>`).join('');
      const want = keep[i] && keys.includes(keep[i]) ? keep[i] : i === 0 ? keys[Math.max(0, keys.length - 13)] : keys.at(-1);
      sel.value = want;
    });
  };
  const calc = (interacted) => {
    const a = Number(String(amount.value).replace(/\./g, '').replace(',', '.'));
    const i0 = D.series[base.value][from.value], i1 = D.series[base.value][to.value];
    if (!(a > 0) || !i0 || !i1) { out.innerHTML = '<p>Bitte einen Betrag größer als 0 eingeben.</p>'; return; }
    const pct = (i1 / i0 - 1) * 100, neu = a * (i1 / i0);
    out.innerHTML = `<span class="badge">VPI ${base.value} · ${lab(from.value)} → ${lab(to.value)}</span>
      <p style="margin-top:12px">Aus ${eur(a)} werden rechnerisch</p>
      <p class="tool__date">${eur(neu)}</p>
      <p>Veränderung: <b>${pct >= 0 ? '+' : ''}${pct.toLocaleString('de-AT', { maximumFractionDigits: 2 })} %</b> (Index ${String(i0).replace('.', ',')} → ${String(i1).replace('.', ',')}), das sind ${eur(neu - a)}.</p>
      <button class="btn btn--primary btn--block" type="button" data-modal-open data-topic="Abrechnung und laufende Kosten" data-track="cta_click" data-track-label="vpi-rechner: Beratung">Wertsicherung prüfen lassen</button>
      <p class="tool__note">Rechnerische Indexveränderung laut Statistik Austria. Ob und wie stark eine Miete erhöht werden darf, hängt vom Vertrag und vom Mieten-Wertsicherungsgesetz ab.</p>`;
    if (interacted) track('tool_use', { label: `vpi-rechner · VPI ${base.value}` });
  };
  base.addEventListener('change', () => { fill(); calc(true); });
  [amount, from, to].forEach((el) => el.addEventListener('input', () => calc(true)));
  fill(); calc(false);
}
