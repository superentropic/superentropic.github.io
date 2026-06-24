/* ---------- DATABASE CONFIGURATION ---------- */
// To activate the production database, replace these with your Supabase credentials:
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_KEY = 'YOUR_SUPABASE_ANON_KEY';
let supabase = null;

// Initialize Supabase if credentials are provided
if (SUPABASE_URL !== 'YOUR_SUPABASE_URL' && SUPABASE_KEY !== 'YOUR_SUPABASE_ANON_KEY') {
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
}

/* ---------- LOCK SCREEN LOGIC ---------- */
const lockScreen = document.getElementById('lock-screen');
const accessInput = document.getElementById('access-key');
const unlockBtn = document.getElementById('unlock-btn');
const lockError = document.getElementById('lock-error');
const heroContent = document.querySelector('.hero-content');

let isAdmin = sessionStorage.getItem('rsj_admin') === 'true';

// Check on load if already logged in
window.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('rsj_unlocked') === 'true') {
    unlockSequence(true); // skip animations if already unlocked
  }
});

function attemptUnlock() {
  const key = accessInput.value.trim();
  if (key === 'Superentropy') {
    isAdmin = false;
    sessionStorage.setItem('rsj_admin', 'false');
    sessionStorage.setItem('rsj_unlocked', 'true');
    unlockSequence();
  } else if (key === 'supersuperentropic') {
    isAdmin = true;
    sessionStorage.setItem('rsj_admin', 'true');
    sessionStorage.setItem('rsj_unlocked', 'true');
    unlockSequence();
  } else {
    lockError.style.display = 'block';
    accessInput.classList.add('error-shake');
    setTimeout(() => accessInput.classList.remove('error-shake'), 400);
  }
}

function unlockSequence(immediate = false) {
  if (immediate) {
    lockScreen.style.display = 'none';
    document.body.style.overflow = 'auto';
    navbar.style.opacity = '1';
    navbar.style.pointerEvents = 'all';
    heroContent.style.opacity = '1';
    heroContent.style.transform = 'translateY(0)';
  } else {
    lockScreen.classList.add('unlocked');
    document.body.style.overflow = 'auto';
    setTimeout(() => {
      navbar.style.opacity = '1';
      navbar.style.pointerEvents = 'all';
      heroContent.style.opacity = '1';
      heroContent.style.transform = 'translateY(0)';
      heroContent.style.transition = 'opacity 1.2s ease, transform 1.2s cubic-bezier(0.2, 0.8, 0.2, 1)';
    }, 400);
  }

  if (isAdmin) {
    const adminPanel = document.getElementById('admin-panel');
    if (adminPanel) {
      adminPanel.style.display = 'block';
      loadMessages();
    }
  }
}

unlockBtn.addEventListener('click', attemptUnlock);
accessInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') attemptUnlock();
});

/* ---------- NAVBAR SCROLL ---------- */
const navbar = document.getElementById('navbar');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  updateActiveNav();
});

function updateActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const scrollPos = window.scrollY + 100;
  sections.forEach(section => {
    const link = document.querySelector(`.nav-link[href="#${section.id}"]`);
    if (!link) return;
    if (section.offsetTop <= scrollPos && section.offsetTop + section.offsetHeight > scrollPos) {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}

/* ---------- MOBILE HAMBURGER ---------- */
const hamburger = document.getElementById('hamburger');
const navLinksContainer = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinksContainer.classList.toggle('open');
});

// Close on link click
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinksContainer.classList.remove('open');
  });
});

/* ---------- HERO CANVAS — PARTICLE NETWORK ---------- */
(function initCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles, animFrame;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  const COLORS = ['rgba(96,165,250,', 'rgba(129,140,248,', 'rgba(52,211,153,'];

  class Particle {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * W;
      this.y = Math.random() * H;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.r = Math.random() * 2 + 0.8;
      this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > W || this.y < 0 || this.y > H) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = this.color + this.alpha + ')';
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: 100 }, () => new Particle());
  }

  function drawConnections() {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.18;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(96,165,250,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrame = requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => {
    resize();
    particles.forEach(p => p.reset());
  });

  init();
  animate();
})();

/* ---------- INTERSECTION OBSERVER — REVEALS ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
  revealObserver.observe(el);
});

/* ---------- STAT COUNTER ANIMATION ---------- */
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-target'), 10);
      animateCounter(el, target);
      statObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num[data-target]').forEach(el => {
  statObserver.observe(el);
});

function animateCounter(el, target) {
  const duration = 1800;
  const start = performance.now();
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    el.textContent = Math.round(easeOut(progress) * target);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

/* ---------- LANGUAGE BAR ANIMATION ---------- */
const barObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.lang-fill').forEach(bar => {
        bar.classList.add('animated');
      });
      barObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

const langRow = document.querySelector('.languages-row');
if (langRow) barObserver.observe(langRow);

/* ---------- GLITCH TEXT EFFECT TRIGGER ---------- */
// Adds extra randomized glitch moments on the hero name
const glitchEl = document.querySelector('.glitch');
if (glitchEl) {
  setInterval(() => {
    glitchEl.style.setProperty('--glitch', '1');
    setTimeout(() => glitchEl.style.removeProperty('--glitch'), 300);
  }, 5000 + Math.random() * 5000);
}

/* ---------- HERO SUBTITLE TYPEWRITER ---------- */
(function typewriter() {
  const subtitleEl = document.querySelector('.hero-subtitle');
  if (!subtitleEl) return;
  const text = subtitleEl.innerHTML;
  subtitleEl.innerHTML = '';
  subtitleEl.style.opacity = '1';
  let i = 0;
  const speed = 18;
  const delay = 1200;

  function type() {
    if (i < text.length) {
      subtitleEl.innerHTML = text.substring(0, i + 1);
      i++;
      setTimeout(type, speed);
    }
  }

  setTimeout(type, delay);
})();

/* ---------- API GATEWAY ---------- */
// Detect environment: Elecule (Node) vs Namecheap (PHP)
const isElecule = window.location.hostname.includes('elecule.com');
const API_BASE = isElecule ? '/api' : 'database.php';

/* ---------- FORM SUBMIT ---------- */
window.handleFormSubmit = async function (e) {
  e.preventDefault();
  const btn = document.getElementById('form-submit');
  const msgLabel = document.getElementById('form-msg');
  const btnText = btn.querySelector('.btn-text');

  btn.disabled = true;
  btnText.textContent = 'Sending…';

  try {
    let response;
    if (isElecule) {
      // PRODUCTION (NODE): Send as JSON
      const payload = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
      };
      response = await fetch(`${API_BASE}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      // PRODUCTION (PHP): Send as FormData
      const formData = new FormData(document.getElementById('contact-form'));
      formData.append('action', 'save');
      response = await fetch(API_BASE, { method: 'POST', body: formData });
    }

    if (!response.ok) throw new Error('Server Error');

    btnText.textContent = 'Send Message';
    msgLabel.style.display = 'block';
    msgLabel.style.color = 'var(--accent-3)';
    msgLabel.textContent = '✓ Message received. I\'ll be in touch shortly.';
    document.getElementById('contact-form').reset();

    if (isAdmin) loadMessages();

    setTimeout(() => { msgLabel.style.display = 'none'; }, 5000);
  } catch (err) {
    console.error('Database Error:', err);
    msgLabel.style.display = 'block';
    msgLabel.style.color = '#ef4444';
    msgLabel.textContent = '✕ Database Offline: Connection Failed.';
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Send Message';
  }
};

/* ---------- ADMIN PANEL FUNCTIONS ---------- */
window.loadMessages = async function () {
  const vault = document.getElementById('message-vault');
  const adminKey = 'supersuperentropic';
  let messages = [];

  try {
    const url = isElecule
      ? `${API_BASE}/fetch?key=${adminKey}`
      : `${API_BASE}?action=fetch&key=${adminKey}`;

    const response = await fetch(url);
    if (response.ok) {
      messages = await response.json();
    } else {
      throw new Error('FETCH_FAILED');
    }

    if (!messages || messages.length === 0) {
      vault.innerHTML = '<div class="empty-vault">NO_RECORDS_FOUND</div>';
      return;
    }

    vault.innerHTML = messages.map(m => `
      <div class="message-card">
        <div class="msg-header">
          <span class="msg-name">${m.name}</span>
          <span class="msg-date">${new Date(m.created_at).toLocaleString()}</span>
        </div>
        <div class="msg-meta">
          <span class="msg-email">SENDER: ${m.email}</span>
          <span class="msg-subject">SUBJECT: ${m.subject}</span>
        </div>
        <div class="msg-body">${m.message}</div>
      </div>
    `).join('');
  } catch (err) {
    console.warn('Production Fetch Failed, using local cache:', err);
    messages = JSON.parse(localStorage.getItem('rsj_messages') || '[]');

    if (messages.length > 0) {
      vault.innerHTML = '<div class="msg-error-banner">OFFLINE_MODE: DISPLAYING_LOCAL_CACHE</div>' + vault.innerHTML;
    } else {
      vault.innerHTML = `<div class="empty-vault" style="color:#ef4444">DATABASE_ERROR: OFFLINE</div>`;
    }
  }
};

window.clearMessages = async function () {
  if (confirm('CRITICAL: Permanent deletion of all records?')) {
    const adminKey = 'supersuperentropic';
    try {
      let response;
      if (isElecule) {
        response = await fetch(`${API_BASE}/wipe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: adminKey })
        });
      } else {
        const formData = new FormData();
        formData.append('action', 'wipe');
        formData.append('key', adminKey);
        response = await fetch(API_BASE, { method: 'POST', body: formData });
      }

      if (response.ok) {
        localStorage.removeItem('rsj_messages');
        loadMessages();
      } else {
        throw new Error('WIPE_FAILED');
      }
    } catch (err) {
      alert('Error clearing database. Check server permissions.');
    }
  }
};

/* ---------- SMOOTH SCROLL (fallback) ---------- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ---------- CARD TILT MICRO-INTERACTION ---------- */
document.querySelectorAll('.skill-card, .project-card, .edu-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    card.style.transform = `perspective(600px) rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ---------- TIMELINE ITEMS STAGGER ---------- */
document.querySelectorAll('.timeline-item').forEach((item, i) => {
  item.style.transitionDelay = `${i * 0.12}s`;
});

/* ---------- INIT ---------- */
window.addEventListener('DOMContentLoaded', () => {
  // Trigger initial reveal for above-fold elements
  setTimeout(() => {
    document.querySelectorAll('.hero-content .reveal-up, .hero-content .reveal-left, .hero-content .reveal-right').forEach(el => {
      el.classList.add('revealed');
    });
  }, 100);
});
