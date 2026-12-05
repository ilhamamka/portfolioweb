(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.querySelector('.header');
  var nav = document.getElementById('nav');
  var menuToggle = document.querySelector('.menu-toggle');
  var toTop = document.querySelector('.to-top');

  /* Theme toggle (initial theme is set inline in <head> to avoid a flash) */
  document.querySelector('.theme-toggle').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  });

  /* Mobile menu */
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  }
  menuToggle.addEventListener('click', function () {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  /* Header state + back-to-top visibility */
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    toTop.classList.toggle('is-visible', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); });

  document.getElementById('year').textContent = new Date().getFullYear();

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
    document.querySelectorAll('.skill__bar span').forEach(function (bar) { bar.style.width = bar.dataset.value + '%'; });
  } else {
    /* Reveal on scroll + animate skill bars once */
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll('.skill__bar span').forEach(function (bar) {
          bar.style.width = bar.dataset.value + '%';
        });
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

    /* Highlight the nav link of the section in view */
    var links = {};
    nav.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || !links[entry.target.id]) return;
        Object.keys(links).forEach(function (id) { links[id].classList.remove('is-active'); });
        links[entry.target.id].classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObserver.observe(s); });
  }

  /* Blog post dialogs */
  document.querySelectorAll('[data-post]').forEach(function (card) {
    card.addEventListener('click', function () {
      var dialog = document.getElementById(card.dataset.post);
      if (!dialog || typeof dialog.showModal !== 'function') return;
      dialog.showModal();
      dialog.querySelector('.post-dialog__scroll').scrollTop = 0;
      document.body.classList.add('dialog-open');
    });
  });
  document.querySelectorAll('.post-dialog').forEach(function (dialog) {
    dialog.addEventListener('close', function () { document.body.classList.remove('dialog-open'); });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    });
  });

  /* Contact form: GitHub Pages is static, so compose the message in the visitor's mail app */
  var form = document.getElementById('contactForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;
    var data = new FormData(form);
    var body = data.get('message') + '\n\n— ' + data.get('name') + ' (' + data.get('email') + ')';
    window.location.href = 'mailto:' + form.dataset.to +
      '?subject=' + encodeURIComponent(data.get('subject')) +
      '&body=' + encodeURIComponent(body);
  });
})();
