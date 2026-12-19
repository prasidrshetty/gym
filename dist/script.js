const config = window.GYM_CONFIG || {};
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const form = document.querySelector('#booking-form');
const status = document.querySelector('#form-status');

document.querySelector('#year').textContent = new Date().getFullYear();

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  nav.classList.toggle('is-open', !isOpen);
});

nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
  nav.classList.remove('is-open');
}));

document.querySelectorAll('[data-price]').forEach((price) => {
  const key = price.dataset.price;
  price.textContent = config.prices?.[key] || 'Ask for price';
});

document.querySelectorAll('[data-plan]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('#plan').value = button.dataset.plan;
    document.querySelector('#book').scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => document.querySelector('#full-name').focus({ preventScroll: true }), 450);
  });
});

if (window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.plan-card').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty('--tilt-x', `${((0.5 - y) * 6).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${((x - 0.5) * 6).toFixed(2)}deg`);
      card.style.setProperty('--spot-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--spot-y', `${(y * 100).toFixed(1)}%`);
    });

    const resetCard = () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--spot-x', '50%');
      card.style.setProperty('--spot-y', '50%');
    };
    card.addEventListener('pointerleave', resetCard);
    card.addEventListener('pointercancel', resetCard);
  });
}

const mapLink = document.querySelector('#map-link');
if (config.mapUrl && /^https:\/\/(maps\.google\.[^/]+|www\.google\.[^/]+\/maps)/i.test(config.mapUrl)) {
  mapLink.href = config.mapUrl;
} else {
  mapLink.removeAttribute('target');
  mapLink.addEventListener('click', (event) => {
    event.preventDefault();
    alert('The gym location link will be added soon.');
  });
}

const photosLink = document.querySelector('#photos-link');
if (config.photosUrl && /^https:\/\/www\.google\.[^/]+\/maps/i.test(config.photosUrl)) {
  photosLink.href = config.photosUrl;
} else {
  photosLink.href = config.mapUrl || '#location';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  status.textContent = '';
  status.classList.remove('is-error');

  const nameField = document.querySelector('#full-name');
  const phoneField = document.querySelector('#phone');
  const name = nameField.value.trim().replace(/\s+/g, ' ');
  const phone = phoneField.value.trim();
  const phoneDigits = phone.replace(/\D/g, '');
  const recipient = String(config.whatsappNumber || '').replace(/\D/g, '');

  if (name.length < 2) {
    status.textContent = 'Please enter your name.';
    status.classList.add('is-error');
    nameField.focus();
    return;
  }
  if (phoneDigits.length < 10 || phoneDigits.length > 15) {
    status.textContent = 'Please enter a valid phone number.';
    status.classList.add('is-error');
    phoneField.focus();
    return;
  }
  if (recipient.length < 10 || recipient.length > 15) {
    status.textContent = 'Online booking is being set up. Please check back shortly.';
    status.classList.add('is-error');
    return;
  }

  const plan = document.querySelector('#plan').value;
  const service = document.querySelector('#service').value;
  const message = `Hi ${config.trainerName || 'Babu'}, I'd like to visit ${config.gymName || 'the gym'}.\n\nName: ${name}\nPhone: ${phone}\nMembership: ${plan}\nTraining interest: ${service}\n\nPlease let me know the next steps.`;
  const url = `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`;
  window.location.assign(url);
});
