// QuickWash frontend interactions (no backend or database)
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.textContent = isOpen ? '×' : '☰';
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.textContent = '☰';
  });
});

// Update the active navigation link while scrolling.
const sections = document.querySelectorAll('main section[id]');
const navAnchors = navLinks.querySelectorAll('a[href^="#"]');
const backToTop = document.getElementById('backToTop');

function updateOnScroll() {
  let current = 'home';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 150) current = section.id;
  });
  navAnchors.forEach(anchor => {
    anchor.classList.toggle('active', anchor.getAttribute('href') === `#${current}`);
  });
  backToTop.classList.toggle('visible', window.scrollY > 450);
}
window.addEventListener('scroll', updateOnScroll);
updateOnScroll();

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
document.getElementById('year').textContent = new Date().getFullYear();

// Package prices change when the visitor selects a vehicle category.
const prices = {
  hatchback: { essential: 299, complete: 599, premium: 999 },
  suv: { essential: 399, complete: 749, premium: 1299 }
};
document.querySelectorAll('.toggle-option').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.toggle-option').forEach(item => item.classList.remove('selected'));
    button.classList.add('selected');
    const selectedPrices = prices[button.dataset.vehicle];
    Object.entries(selectedPrices).forEach(([name, price]) => {
      document.querySelector(`[data-price="${name}"]`).textContent = price.toLocaleString('en-IN');
    });
  });
});

// Package buttons preselect the chosen package in the booking form.
const packageSelect = document.getElementById('packageSelect');
document.querySelectorAll('.choose-package').forEach(button => {
  button.addEventListener('click', () => {
    packageSelect.value = button.dataset.package;
  });
});

// Prevent visitors from selecting a date in the past.
const dateInput = document.getElementById('bookingDate');
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
dateInput.min = localToday;

// Demo booking form: validates fields and shows a local preview modal only.
const bookingForm = document.getElementById('bookingForm');
const modal = document.getElementById('bookingModal');
const summary = document.getElementById('bookingSummary');
const formMessage = document.getElementById('formMessage');

bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  formMessage.textContent = '';

  if (!bookingForm.reportValidity()) return;

  const phone = document.getElementById('customerPhone').value.trim();
  if (!/^[0-9]{10}$/.test(phone)) {
    formMessage.textContent = 'Please enter a valid 10-digit mobile number.';
    return;
  }

  const details = {
    Name: document.getElementById('customerName').value.trim(),
    Phone: phone,
    Package: packageSelect.value,
    Date: dateInput.value,
    Time: document.getElementById('bookingTime').value,
    Vehicle: document.getElementById('vehicleDetails').value.trim() || 'Not provided'
  };

  summary.innerHTML = Object.entries(details)
    .map(([label, value]) => `<div><strong>${label}:</strong> ${escapeHTML(value)}</div>`)
    .join('');

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.getElementById('modalClose').focus();
});

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[character]);
}

function closeModal() {
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}
document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalDone').addEventListener('click', () => {
  closeModal();
  bookingForm.reset();
});
modal.addEventListener('click', event => {
  if (event.target === modal) closeModal();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeModal();
});

// Smooth reveal on scroll
const revealItems = document.querySelectorAll('.trust-grid>div, .about-visual, .section-copy, .section-heading, .service-card, .package-card, .step, .booking-copy, .booking-form, .testimonial-inner, .contact-grid>div');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('show');
      observer.unobserve(el);
      // Remove helper classes afterwards so hover effects stay quick
      setTimeout(() => el.classList.remove('reveal', 'show'), 1400);
    });
  }, { threshold: 0.12 });
  revealItems.forEach(el => {
    const position = [...el.parentElement.children].indexOf(el);
    el.style.setProperty('--delay', `${Math.min(position, 3) * 0.1}s`);
    el.classList.add('reveal');
    observer.observe(el);
  });
}

// Scroll progress bar and header shadow
const progress = document.getElementById('progress');
const header = document.querySelector('.site-header');
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  header.classList.toggle('scrolled', window.scrollY > 10);
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();
