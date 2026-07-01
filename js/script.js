/* =====================================================
   HMTI WEBSITE - SCRIPT.JS
   - Toggle menu mobile
   - Ganti foto (klik bingkai -> pilih file -> preview)
   - Edit nama (contenteditable) tersimpan otomatis
   - Semua perubahan disimpan di localStorage per halaman
===================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  markActiveNav();
  initPhotoFrames();
  initEditableNames();
  initNavbarScroll();
  initScrollReveal();
  initBackToTop();
});

/* ---------- MENU MOBILE ---------- */
function initMobileMenu() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => links.classList.remove('open'));
  });
}

/* ---------- TANDAI MENU AKTIF ---------- */
function markActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === current) link.classList.add('active');
  });
}

/* ---------- GANTI FOTO ---------- */
function initPhotoFrames() {
  const pageKey = getPageKey();
  const frames = document.querySelectorAll('.photo-frame');

  frames.forEach(frame => {
    const id = frame.dataset.id;
    const input = frame.querySelector('.file-input');
    const inner = frame.querySelector('.photo-inner');
    const img = frame.querySelector('img');
    if (!id || !input || !img) return;

    const storageKey = `hmti_photo_${pageKey}_${id}`;

    /* pulihkan foto yang tersimpan */
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      img.src = saved;
      inner.classList.add('has-photo');
    }

    /* klik bingkai -> buka pemilih file */
    frame.addEventListener('click', () => input.click());

    /* saat file dipilih -> tampilkan & simpan */
    input.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        alert('Mohon pilih file gambar (JPG, PNG, dll).');
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        img.src = dataUrl;
        inner.classList.add('has-photo');
        try {
          localStorage.setItem(storageKey, dataUrl);
        } catch (err) {
          console.warn('Foto terlalu besar untuk disimpan otomatis di browser ini.', err);
        }
      };
      reader.readAsDataURL(file);
    });
  });
}

/* ---------- EDIT NAMA ---------- */
function initEditableNames() {
  const pageKey = getPageKey();
  const names = document.querySelectorAll('.member-name[contenteditable]');

  names.forEach(nameEl => {
    const id = nameEl.dataset.id;
    if (!id) return;
    const storageKey = `hmti_name_${pageKey}_${id}`;

    const saved = localStorage.getItem(storageKey);
    if (saved) nameEl.textContent = saved;

    nameEl.addEventListener('blur', () => {
      localStorage.setItem(storageKey, nameEl.textContent.trim());
    });

    nameEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        nameEl.blur();
      }
    });
  });
}

/* ---------- NAVBAR GLASS SAAT SCROLL ---------- */
function initNavbarScroll() {
  const nav = document.querySelector('.navbar');
  if (!nav) return;
  const toggleClass = () => {
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  toggleClass();
  window.addEventListener('scroll', toggleClass, { passive: true });
}

/* ---------- ANIMASI MUNCUL SAAT DI-SCROLL ---------- */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.division-card, .member-card, .section-heading, .page-header .container'
  );
  targets.forEach(el => el.classList.add('reveal'));

  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => observer.observe(el));
}

/* ---------- TOMBOL KEMBALI KE ATAS ---------- */
function initBackToTop() {
  const btn = document.querySelector('.back-to-top');
  if (!btn) return;

  const toggleVisibility = () => {
    if (window.scrollY > 500) btn.classList.add('show');
    else btn.classList.remove('show');
  };
  toggleVisibility();
  window.addEventListener('scroll', toggleVisibility, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ---------- UTIL: kunci penyimpanan per halaman ---------- */
function getPageKey() {
  return (window.location.pathname.split('/').pop() || 'index').replace('.html', '');
}
