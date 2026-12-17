const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const menuToggle = $('.menu-toggle');
const nav = $('.nav');
menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
});
$$('.nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));



// Polished mobile navigation behaviour: close on Escape and outside interaction.
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
    menuToggle?.focus();
  }
});
document.addEventListener('click', event => {
  if (!nav?.classList.contains('open')) return;
  if (!nav.contains(event.target) && !menuToggle?.contains(event.target)) {
    nav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open menu');
  }
});

// Scroll progress and gentle cinematic depth movement.
const progress = $('.scroll-progress');
const parallaxItems = $$('[data-parallax]');
let scrollTicking = false;
function updateScrollEffects() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.width = (maxScroll > 0 ? window.scrollY / maxScroll * 100 : 0) + '%';
  parallaxItems.forEach(item => {
    const speed = Number(item.dataset.parallax || 0.1);
    const bounds = item.parentElement.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
      item.style.transform = 'translate3d(0,' + (bounds.top * -speed) + 'px,0) scale(1.08)';
    }
  });
  scrollTicking = false;
}
window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    window.requestAnimationFrame(updateScrollEffects);
    scrollTicking = true;
  }
}, { passive: true });
updateScrollEffects();

// Reveal sections as they enter the viewport.
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(item => revealObserver.observe(item));
} else {
  $$('.reveal').forEach(item => item.classList.add('visible'));
}

// Interactive regional flavour journal.
const regions = {
  north: {
    kicker: 'THE NORTH · BOLD & COMFORTING',
    title: 'A little warmth.<br><em>A lot of soul.</em>',
    description: 'Think smoky tandoor breads, slow-simmered gravies, fragrant kebabs and the generous comfort of a Punjabi kitchen.',
    dishes: ['Butter Chicken', 'Paneer Tikka', 'Dal Makhani'],
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1400&q=90',
    alt: 'North Indian curry and traditional accompaniments'
  },
  south: {
    kicker: 'THE SOUTH · FRAGRANT & FULL OF CHARACTER',
    title: 'Coastal soul.<br><em>Spice-kissed stories.</em>',
    description: 'A celebration of curry leaves, coconut, tamarind, crisp dosas and the layered spice traditions of South Indian homes.',
    dishes: ['Hyderabadi Dum Biryani', 'Masala Dosa', 'Chettinad Curry'],
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=1400&q=90',
    alt: 'South Indian dosa served with chutneys'
  },
  west: {
    kicker: 'THE WEST · VIBRANT & GENEROUS',
    title: 'Sweet, savoury.<br><em>Beautifully balanced.</em>',
    description: 'From the rich gravies of the west to delicate snacks and bold street-food favourites, every bite brings a little surprise.',
    dishes: ['Gujarati Thali', 'Pav Bhaji', 'Rajasthani Dal Baati'],
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1400&q=90',
    alt: 'Colourful Indian thali with regional dishes'
  },
  east: {
    kicker: 'THE EAST · SUBTLE & SOULFUL',
    title: 'Gentle flavours.<br><em>Lasting memories.</em>',
    description: 'A world of delicate spice, comforting rice dishes, mustard notes and much-loved Bengali sweets to finish on a beautiful note.',
    dishes: ['Bengali Fish Curry', 'Luchi & Aloo Dum', 'Rasgulla'],
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=1400&q=90',
    alt: 'Traditional Indian curry with herbs and spices'
  }
};
const regionKeys = Object.keys(regions);
let activeRegionIndex = 0;
function showRegion(key) {
  const data = regions[key];
  const image = $('#region-image');
  if (!data || !image) return;
  image.style.opacity = '0.25';
  window.setTimeout(() => {
    image.src = data.image;
    image.alt = data.alt;
    image.onload = () => { image.style.opacity = '1'; };
    if (image.complete) image.style.opacity = '1';
  }, 140);
  $('#region-kicker').textContent = data.kicker;
  $('#region-title').innerHTML = data.title;
  $('#region-description').textContent = data.description;
  $('#region-dishes').replaceChildren(...data.dishes.map(dish => {
    const tag = document.createElement('span');
    tag.textContent = dish;
    return tag;
  }));
  activeRegionIndex = regionKeys.indexOf(key);
  $('#region-count').textContent = String(activeRegionIndex + 1).padStart(2, '0') + ' / 04';
  $$('.region-tab').forEach(tab => {
    const active = tab.dataset.region === key;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
}
$$('.region-tab').forEach(tab => tab.addEventListener('click', () => showRegion(tab.dataset.region)));
$('#region-prev')?.addEventListener('click', () => showRegion(regionKeys[(activeRegionIndex + regionKeys.length - 1) % regionKeys.length]));
$('#region-next')?.addEventListener('click', () => showRegion(regionKeys[(activeRegionIndex + 1) % regionKeys.length]));

// Build-a-thali: selections update the plate, estimate and booking note.
const thaliInputs = $$('[data-price][data-bowl]');
function updateThali() {
  let total = 0;
  const selections = [];
  const activeBowls = new Set();
  thaliInputs.forEach(input => {
    if (input.checked) {
      total += Number(input.dataset.price);
      selections.push(input.value);
      activeBowls.add(input.dataset.bowl);
    }
  });
  $('#thali-total').textContent = '₹' + total.toLocaleString('en-IN');
  $$('.plate-bowl').forEach(bowl => bowl.classList.toggle('selected', activeBowls.has(bowl.dataset.bowl)));
  $('#thali-hint').textContent = selections.length
    ? selections.join(' · ') + ' — your feast is taking shape.'
    : 'Choose a few favourites to begin building your thali.';
  const reserveLink = $('#thali-reserve');
  if (reserveLink) reserveLink.dataset.selection = selections.join(', ');
}
thaliInputs.forEach(input => input.addEventListener('change', updateThali));
$('#thali-reserve')?.addEventListener('click', () => {
  const selection = $('#thali-reserve').dataset.selection;
  const notes = $('textarea[name="notes"]');
  if (notes && selection) notes.value = 'My thali selection: ' + selection;
});

// Date validation and WhatsApp reservation request.
const dateInput = $('input[name="date"]');
if (dateInput) {
  const localDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  dateInput.min = localDate;
}
$('#year').textContent = new Date().getFullYear();
$('#reservation-form')?.addEventListener('submit', event => {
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
  $('#form-note').textContent = 'Opening WhatsApp with your reservation details. Please send the message to request confirmation.';
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
});