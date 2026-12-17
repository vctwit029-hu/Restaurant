const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
toggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle?.setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.menu-tabs button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.menu-tabs button.active')?.classList.remove('active');
    button.classList.add('active');
    const category = button.dataset.filter;
    document.querySelectorAll('.dish-card').forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
    });
  });
});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(element => observer.observe(element));

const dateInput = document.querySelector('input[name="date"]');
if (dateInput) {
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localToday;
}
document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('reservation-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    'Hello The Royal Kitchen! I would like to request a table reservation.',
    '',
    'Name: ' + data.get('name'),
    'Phone: ' + data.get('phone'),
    'Date: ' + data.get('date'),
    'Time: ' + data.get('time'),
    'Guests: ' + data.get('guests'),
    'Notes: ' + (data.get('notes') || 'None')
  ].join('\n');
  const whatsappUrl = 'https://wa.me/919876543210?text=' + encodeURIComponent(message);
  document.getElementById('form-note').textContent = 'Opening WhatsApp with your reservation details. Please send the message to confirm.';
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});