/* =====================================================
   NAV: scrolled state + hamburger + active link
===================================================== */
const nav = document.getElementById('nav');
const navLinks = document.getElementById('navLinks');
const navHamburger = document.getElementById('navHamburger');

// Scrolled state
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 20);
}, { passive: true });

// Mobile menu toggle
navHamburger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navHamburger.setAttribute('aria-expanded', open);
});

// Close mobile menu on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navHamburger.setAttribute('aria-expanded', 'false');
  });
});

/* =====================================================
   ACTIVE NAV LINK on scroll
===================================================== */
const sections = document.querySelectorAll('section[id]');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.querySelectorAll('a').forEach(a => a.classList.remove('active'));
      const activeLink = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
}, {
  rootMargin: '-40% 0px -55% 0px',
  threshold: 0
});

sections.forEach(s => navObserver.observe(s));

/* =====================================================
   SCROLL REVEAL
===================================================== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Stagger siblings within the same parent
      const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal:not(.visible)'));
      const idx = siblings.indexOf(entry.target);
      const delay = Math.min(idx * 80, 300);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, delay);
      revealObserver.unobserve(entry.target);
    }
  });
}, {
  threshold: 0.08,
  rootMargin: '0px 0px -48px 0px'
});

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* =====================================================
   CONTACT FORM — validation + disposable email block
===================================================== */

/* ── Field-level error helpers ── */
function setError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (!input || !error) return;
  input.classList.add('input-error');
  error.textContent = message;
}

function clearError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (!input || !error) return;
  input.classList.remove('input-error');
  error.textContent = '';
}

function clearAllErrors() {
  [['name','nameError'],['email','emailError'],['company','companyError'],['message','messageError']]
    .forEach(([i, e]) => clearError(i, e));
}

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com','guerrillamail.com','tempmail.com','throwam.com',
  'sharklasers.com','guerrillamailblock.com','grr.la','guerrillamail.info',
  'spam4.me','trashmail.com','trashmail.me','trashmail.net','dispostable.com',
  'yopmail.com','yopmail.fr','cool.fr.nf','jetable.fr.nf','nospam.ze.tc',
  'nomail.xl.cx','mega.zik.dj','speed.1s.fr','courriel.fr.nf','moncourrier.fr.nf',
  'monemail.fr.nf','monmail.fr.nf','getairmail.com','filzmail.com','throwam.com',
  'discard.email','spamgourmet.com','spamgourmet.net','spamgourmet.org',
  'mailnull.com','spamcorpse.com','maildrop.cc','tempr.email','dispostable.com',
  'fakeinbox.com','mailnesia.com','mailnull.com','spamfree24.org','spamfree24.de',
  'spamfree24.eu','spamfree24.info','spamfree24.net','spamfree24.org',
  'spamgob.com','spamherelots.com','spamhereplease.com','spamthisplease.com',
  'spamtrail.com','tempe-mail.com','tempinbox.co.uk','tempinbox.com',
  'tempmail.it','tempomail.fr','temporaryemail.net','temporaryinbox.com',
  'thankyou2010.com','trash2009.com','trash2010.com','trashdevil.com',
  'trashdevil.de','trashemail.de','trashmail.at','trashmail.io','trashmail.me',
  'trashmail.net','trashmailer.com','trashmail.org','trashmail.xyz',
  'trbvm.com','trbvn.com','trbvo.com','trbvp.com','trbvq.com',
  'trbvr.com','trbvs.com','trbvt.com','trbvu.com','trbvv.com',
  'mailtemp.info','10minutemail.com','10minutemail.net','10minutemail.org',
  'moakt.com','throwam.com','getnada.com','discard.email','spamgourmet.com',
  'inboxbear.com','spambog.com','spambog.de','spambog.ru','spamhole.com',
  'spamify.com','spaminator.de'
]);

const FAKE_PATTERNS     = /^(test|testing|n\/a|na|none|asdf|qwerty|xxx|aaa|abc|123|company|fake|dummy|sample|hello|hi|no|nope|idk|unknown|user|name|firstname|lastname|fullname)$/i;
const FAKE_EMAIL_PREFIX = /^(test|testing|user|admin|temp|fake|dummy|sample|noreply|no-reply|example|hello|info|contact|abc|xyz|qwerty|asdf)$/i;

function showBanner(message) {
  const banner = document.getElementById('formErrorBanner');
  if (!banner) return;
  banner.textContent = message;
  banner.style.display = 'block';
  banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function hideBanner() {
  const banner = document.getElementById('formErrorBanner');
  if (banner) banner.style.display = 'none';
}

function validateAllFields(form) {
  let valid = true;
  clearAllErrors();
  hideBanner();

  const name    = form.querySelector('#name').value.trim();
  const email   = form.querySelector('#email').value.trim().toLowerCase();
  const company = form.querySelector('#company').value.trim();
  const message = form.querySelector('#message').value.trim();
  const parts   = email.split('@');
  const prefix  = parts[0] || '';
  const domain  = parts[1] || '';

  if (name.length < 2) {
    setError('name', 'nameError', 'Please enter your full name.');
    valid = false;
  } else if (FAKE_PATTERNS.test(name)) {
    setError('name', 'nameError', 'Please enter your real full name.');
    valid = false;
  }

  if (!email.includes('@') || !domain.includes('.')) {
    setError('email', 'emailError', 'Please enter a valid email address (e.g. you@company.com).');
    valid = false;
  } else if (DISPOSABLE_DOMAINS.has(domain)) {
    setError('email', 'emailError', 'Disposable emails are not accepted — please use your real email address.');
    valid = false;
  } else if (FAKE_EMAIL_PREFIX.test(prefix)) {
    setError('email', 'emailError', 'Please enter your real email address — test or placeholder emails are not accepted.');
    valid = false;
  }

  if (company.length < 2) {
    setError('company', 'companyError', 'Please enter your company or organisation name.');
    valid = false;
  } else if (FAKE_PATTERNS.test(company)) {
    setError('company', 'companyError', 'Please enter a real company name (e.g. Google, Stripe, your startup name).');
    valid = false;
  }

  if (message.length < 20) {
    setError('message', 'messageError', 'Please write a meaningful message (at least a sentence) so I can understand your opportunity.');
    valid = false;
  }

  if (!valid) {
    showBanner('Some fields need your attention — please check the highlighted fields below and try again.');
  }

  return valid;
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {

  // Clear error on field when user starts correcting it
  ['name','email','company','message'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => { clearError(id, id + 'Error'); hideBanner(); });
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    const original = btn.textContent;

    if (!validateAllFields(contactForm)) return;

    btn.disabled = true;
    btn.textContent = 'Sending…';

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        btn.textContent = 'Message sent!';
        btn.style.background = '#059669';
        contactForm.reset();
        clearAllErrors();
        hideBanner();
        setTimeout(() => {
          btn.textContent = original;
          btn.disabled = false;
          btn.style.background = '';
        }, 10000);
      } else {
        throw new Error('Send failed');
      }
    } catch {
      btn.textContent = 'Something went wrong — try LinkedIn';
      btn.style.background = '#DC2626';
      setTimeout(() => {
        btn.textContent = original;
        btn.disabled = false;
        btn.style.background = '';
      }, 4000);
    }
  });
}


/* =====================================================
   SMOOTH SCROLL offset for fixed nav
===================================================== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = nav.offsetHeight + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
