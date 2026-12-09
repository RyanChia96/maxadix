document.documentElement.classList.add('js');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fade sections in as they scroll into view
const items = document.querySelectorAll('.reveal');
if (reduce || !('IntersectionObserver' in window)) {
  items.forEach(el => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const siblings = [...e.target.parentElement.children].filter(c => c.classList.contains('reveal'));
      e.target.style.transitionDelay = (Math.max(0, siblings.indexOf(e.target)) * 80) + 'ms';
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  items.forEach(el => io.observe(el));
}

// Type the search query in the hero example
const q = document.getElementById('serp-q');
if (q && !reduce) {
  const text = q.textContent;
  q.textContent = '';
  let i = 0;
  setTimeout(function type() {
    q.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(type, 55 + Math.random() * 50);
  }, 600);
}

// Audit form: sends the details to Maxadix on WhatsApp
const form = document.getElementById('audit-form');
const note = document.getElementById('form-note');
form.addEventListener('submit', e => {
  e.preventDefault();
  const d = new FormData(form);
  const name = d.get('name').trim();
  const phone = d.get('phone').trim();
  form.elements.name.classList.toggle('bad', !name);
  form.elements.phone.classList.toggle('bad', !phone);
  if (!name || !phone) {
    note.textContent = 'Please add your name and WhatsApp number.';
    (name ? form.elements.phone : form.elements.name).focus();
    return;
  }
  const msg = [
    'Hi Maxadix, I\'d like a free ad audit.',
    'Name: ' + name,
    'WhatsApp: ' + phone,
    'Website / ad account: ' + (d.get('site').trim() || '-'),
    'Need help with: ' + d.get('need')
  ].join('\n');
  note.textContent = 'Opening WhatsApp with your details…';
  window.open('https://wa.me/60109120418?text=' + encodeURIComponent(msg), '_blank', 'noopener');
});
form.querySelectorAll('input').forEach(i => i.addEventListener('input', () => i.classList.remove('bad')));

document.getElementById('year').textContent = new Date().getFullYear();
