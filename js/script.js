/* Eyon Joby portfolio: simple vanilla JavaScript interactions */
'use strict';

// Mobile menu: open, close after navigation, or close with Escape.
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  navLinks.classList.toggle('open', !open);
});
navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  navLinks.classList.remove('open');
}

// Theme preference is remembered locally in this browser.
const themeButton = document.querySelector('.theme-toggle');
if (localStorage.getItem('portfolio-theme') === 'light') document.body.classList.add('light-theme');
function updateThemeLabel() {
  const light = document.body.classList.contains('light-theme');
  themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  themeButton.textContent = light ? '☾' : '☼';
}
updateThemeLabel();
themeButton.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  localStorage.setItem('portfolio-theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
  updateThemeLabel();
});

// Reveal sections as they enter view, with a fallback for older browsers.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));

  // Highlight the navigation link for the visible page section.
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.querySelectorAll('a').forEach(link => {
        const current = link.getAttribute('href') === '#' + entry.target.id;
        link.classList.toggle('active', current);
        if (current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('main section[id]').forEach(section => navObserver.observe(section));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}

// Cycle through a few current learning interests.
const typedTarget = document.querySelector('.typed-text');
const interests = ['programming basics', 'web development', 'creative problem solving'];
let interestIndex = 0;
let letterIndex = 0;
let deleting = false;
function typeInterest() {
  const word = interests[interestIndex];
  letterIndex += deleting ? -1 : 1;
  typedTarget.textContent = word.slice(0, letterIndex);
  let delay = deleting ? 45 : 85;
  if (!deleting && letterIndex === word.length) { deleting = true; delay = 1400; }
  else if (deleting && letterIndex === 0) { deleting = false; interestIndex = (interestIndex + 1) % interests.length; delay = 350; }
  window.setTimeout(typeInterest, delay);
}
typeInterest();

// Back-to-top button.
const backToTop = document.querySelector('.back-to-top');
window.addEventListener('scroll', () => backToTop.classList.toggle('visible', window.scrollY > 500), { passive: true });
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Project and certificate cards open a small accessible preview dialog.
const dialog = document.querySelector('.preview-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogMessage = document.querySelector('#dialog-message');
function showPreview(title, message) {
  dialogTitle.textContent = title;
  dialogMessage.textContent = message;
  dialog.showModal();
}
document.querySelectorAll('.preview-button').forEach(button => button.addEventListener('click', () => {
  showPreview(button.dataset.project, 'This is a project idea, not finished work yet. After building it, add a real repository and demo link to this card.');
}));
document.querySelectorAll('.certificate-card button').forEach(button => button.addEventListener('click', () => {
  showPreview(button.dataset.title, button.dataset.detail);
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
document.querySelector('.dialog-ok').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

// Basic browser-side validation. This form does not send or save messages.
const form = document.querySelector('#contact-form');
const status = document.querySelector('.form-status');
const fields = [
  { input: document.querySelector('#name'), error: document.querySelector('#name-error'), message: 'Please enter at least two characters.' },
  { input: document.querySelector('#email'), error: document.querySelector('#email-error'), message: 'Please enter a valid email address.' },
  { input: document.querySelector('#subject'), error: document.querySelector('#subject-error'), message: 'Please enter a short subject.' },
  { input: document.querySelector('#message'), error: document.querySelector('#message-error'), message: 'Please write at least 10 characters.' }
];
form.addEventListener('submit', event => {
  event.preventDefault();
  let valid = true;
  fields.forEach(({ input, error, message }) => {
    const okay = input.checkValidity();
    error.textContent = okay ? '' : message;
    input.setAttribute('aria-invalid', String(!okay));
    if (!okay) valid = false;
  });
  if (valid) {
    status.textContent = 'Looks good! This demo does not send messages. Add a backend to receive them.';
  } else {
    status.textContent = 'Please check the highlighted fields.';
    fields.find(field => !field.input.checkValidity())?.input.focus();
  }
});
fields.forEach(({ input, error }) => input.addEventListener('input', () => {
  if (input.checkValidity()) {
    error.textContent = '';
    input.setAttribute('aria-invalid', 'false');
  }
  status.textContent = '';
}));

// Keep the footer year current.
document.querySelector('#year').textContent = new Date().getFullYear();
