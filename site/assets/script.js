/* =========================================================
   Oman German — site behaviour
   >>> EDIT THE SETTINGS BELOW — everything else updates itself <<<
   ========================================================= */
const SITE = {
  // Contact details (phone/WhatsApp updated; email and address still to be confirmed)
  phoneDisplay: '+968 9603 1963',
  phoneTel:     '+96896031963',      // digits with country code, used for tap-to-call
  whatsapp:     '96896031963',       // digits only, country code first, no + sign
  email:        'info@omangerman.com',
  address:      'Sohar Industrial Estate, Sultanate of Oman',

  // Quote form delivery.
  // Leave web3formsKey empty and the form opens WhatsApp with the request pre-filled.
  // Paste a free access key from https://web3forms.com (sent to the company email) to
  // have the form deliver straight to the inbox instead.
  web3formsKey: '956dc4d1-423c-415a-8958-867d07c94ff5'   // quote requests are emailed to info@omangerman.com
};

/* ------------------ helpers ------------------ */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* ------------------ bind contact details ------------------ */
function waLink(text) {
  const base = 'https://wa.me/' + SITE.whatsapp;
  return text ? base + '?text=' + encodeURIComponent(text) : base +
    '?text=' + encodeURIComponent('Hello Oman German, I would like to know more about your products.');
}
$$('[data-bind="phone"]').forEach(el => el.textContent = SITE.phoneDisplay);
$$('[data-bind="email"]').forEach(el => el.textContent = SITE.email);
$$('[data-bind="address"]').forEach(el => el.textContent = SITE.address);
$$('a[data-bind="tel"]').forEach(el => el.href = 'tel:' + SITE.phoneTel);
$$('a[data-bind="mailto"]').forEach(el => el.href = 'mailto:' + SITE.email);
$$('a[data-wa]').forEach(el => el.href = waLink());
$('#yr').textContent = new Date().getFullYear();

/* ------------------ header & mobile nav ------------------ */
const header = $('.site-header');
const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 8);
onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

const burger = $('#burger'), nav = $('#nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
$$('#nav a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
}));

/* ------------------ reveal on scroll ------------------ */
const revealEls = $$('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
} else { revealEls.forEach(el => el.classList.add('in')); }

/* ------------------ product detail dialog ------------------ */
const pDialog = $('#pDialog'), pTitle = $('#pTitle'), pBody = $('#pBody');
let currentProduct = '';
function openProduct(key) {
  const tpl = $('#tpl-' + key);
  if (!tpl) return;
  currentProduct = key;
  pTitle.innerHTML = tpl.dataset.title;
  pBody.innerHTML = '';
  pBody.appendChild(tpl.content.cloneNode(true));
  const cta = document.createElement('div');
  cta.className = 'pd-cta';
  cta.innerHTML = '<a class="btn btn-grad" href="#quote" data-quote>Request a quote for this product</a>' +
                  '<a class="btn btn-ghost" target="_blank" rel="noopener" href="' +
                  waLink('Hello Oman German, I would like details about: ' + tpl.dataset.title.replace(/&amp;/g, '&')) +
                  '">Ask on WhatsApp</a>';
  pBody.appendChild(cta);
  pBody.scrollTop = 0;
  if (typeof pDialog.showModal === 'function') pDialog.showModal(); else pDialog.setAttribute('open', '');
  history.replaceState(null, '', '#product-' + key);
}
function closeProduct() {
  if (pDialog.open) pDialog.close();
}
pDialog.addEventListener('close', () => {
  if (location.hash.startsWith('#product-')) history.replaceState(null, '', '#products');
});
$('#pClose').addEventListener('click', closeProduct);
pDialog.addEventListener('click', e => { if (e.target === pDialog) closeProduct(); });
document.addEventListener('click', e => {
  const opener = e.target.closest('[data-open]');
  if (opener) { e.preventDefault(); openProduct(opener.dataset.open); return; }
  const card = e.target.closest('.pcard');
  if (card && !e.target.closest('a')) { openProduct(card.dataset.product); return; }
  const q = e.target.closest('[data-quote]');
  if (q) {
    e.preventDefault();
    const label = pTitle.textContent.trim();
    closeProduct();
    const sel = $('#fProduct');
    const opt = Array.from(sel.options).find(o => o.textContent.trim() === label);
    if (opt) sel.value = opt.value || opt.textContent;
    $('#quote').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => $('#quoteForm [name="name"]').focus({ preventScroll: true }), 700);
  }
});
if (location.hash.startsWith('#product-')) openProduct(location.hash.replace('#product-', ''));

/* ------------------ technical tabs ------------------ */
$$('.tab').forEach(tab => tab.addEventListener('click', () => {
  $$('.tab').forEach(t => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
  $$('.tabpanel').forEach(p => p.classList.remove('is-active'));
  tab.classList.add('is-active'); tab.setAttribute('aria-selected', 'true');
  $('#' + tab.dataset.tab).classList.add('is-active');
}));

/* ------------------ gallery lightbox ------------------ */
const lb = $('#lightbox'), lbImg = $('#lbImg');
$$('.shot').forEach(btn => btn.addEventListener('click', () => {
  const img = $('img', btn);
  lbImg.src = img.src; lbImg.alt = img.alt;
  if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
}));
$('#lbClose').addEventListener('click', () => lb.close());
lb.addEventListener('click', e => { if (e.target === lb || e.target === lbImg) lb.close(); });

/* ------------------ quote form ------------------ */
const form = $('#quoteForm'), statusEl = $('#formStatus');
function setStatus(msg, kind) { statusEl.textContent = msg; statusEl.className = 'form-status ' + (kind || ''); }

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  setStatus('');
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.botcheck) return; // honeypot
  let bad = false;
  ['name', 'phone', 'product'].forEach(n => {
    const el = form.elements[n];
    const empty = !String(data[n] || '').trim();
    el.classList.toggle('err', empty);
    if (empty) bad = true;
  });
  if (bad) { setStatus('Please fill in the required fields.', 'bad'); return; }

  const lines = [
    'New quote request — Oman German website',
    'Name: ' + data.name,
    data.company ? 'Company: ' + data.company : '',
    'Phone: ' + data.phone,
    data.email ? 'Email: ' + data.email : '',
    'Product: ' + data.product,
    data.quantity ? 'Quantity: ' + data.quantity : '',
    data.location ? 'Location: ' + data.location : '',
    data.message ? 'Details: ' + data.message : ''
  ].filter(Boolean);

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;

  if (SITE.web3formsKey) {
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: SITE.web3formsKey,
          subject: 'Quote request: ' + data.product + ' — ' + data.name,
          from_name: 'Oman German website',
          name: data.name, email: data.email || undefined, phone: data.phone,
          company: data.company, product: data.product, quantity: data.quantity,
          location: data.location, message: data.message
        })
      });
      const json = await res.json();
      if (json.success) { setStatus('Thank you! Your request has been sent — our team will contact you shortly.', 'ok'); form.reset(); }
      else throw new Error(json.message || 'Failed');
    } catch (err) {
      setStatus('Sorry, we could not send your request. Please message us on WhatsApp or call us.', 'bad');
    }
  } else {
    // No form service configured yet: hand the request to WhatsApp, pre-filled.
    window.open(waLink(lines.join('\n')), '_blank', 'noopener');
    setStatus('Opening WhatsApp with your request — just press send. You can also email us at ' + SITE.email + '.', 'ok');
  }
  btn.disabled = false;
});
$$('#quoteForm input, #quoteForm select').forEach(el => el.addEventListener('input', () => el.classList.remove('err')));
