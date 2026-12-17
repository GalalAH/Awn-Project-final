
/*
  Awn - Simplified JavaScript
  No animations, no preloader, no counters.
*/

document.addEventListener('DOMContentLoaded', function () {

  // ---------- SCROLL TO TOP ----------
  const scrollTopBtn = document.getElementById('scrollTop');

  if (scrollTopBtn) {
    function updateScrollTopButton() {
      scrollTopBtn.classList.toggle('show', window.scrollY > 400);
    }

    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo(0, 0);
    });

    scrollTopBtn.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.scrollTo(0, 0);
      }
    });

    window.addEventListener('scroll', updateScrollTopButton);
    updateScrollTopButton();
  }

  // ---------- NAVBAR SCROLL ----------
  const nav = document.getElementById('mainNav');

  if (nav) {
    function updateNavbar() {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }

    window.addEventListener('scroll', updateNavbar);
    updateNavbar();
  }

  // ---------- MOBILE NAVBAR ----------
  document.querySelectorAll('#navMenu .nav-link').forEach(function (link) {
    link.addEventListener('click', function () {
      const collapseEl = document.getElementById('navMenu');

      if (collapseEl && window.bootstrap?.Collapse) {
        const bsCollapse = window.bootstrap.Collapse.getInstance(collapseEl);

        if (bsCollapse) {
          bsCollapse.hide();
        }
      }
    });
  });

  // ---------- CONTACT FORM ----------
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
      }

      if (status) {
        status.innerHTML = `
          <div class="alert alert-success mt-2 mb-0">
            <i class="bi bi-check-circle-fill me-2"></i>
            Thanks! Your message has been received.
          </div>
        `;
      }

      form.reset();
      form.classList.remove('was-validated');
    });
  }

  // ---------- FAQ SEARCH ----------
  const searchInput = document.getElementById('faqSearch');

  if (searchInput) {
    const clearBtn = document.getElementById('faqClear');
    const catButtons = document.querySelectorAll('.faq-cat-btn');
    const faqItems = document.querySelectorAll('.faq-item');
    const faqGroups = document.querySelectorAll('.faq-group');
    const emptyState = document.getElementById('faqEmpty');

    let activeCat = 'all';

    function applyFilters() {
      const term = searchInput.value.trim().toLowerCase();
      let anyVisible = false;

      if (clearBtn) {
        clearBtn.classList.toggle('show', term.length > 0);
      }

      faqItems.forEach(function (item) {
        const matchesCat =
          activeCat === 'all' ||
          item.getAttribute('data-cat') === activeCat;

        const matchesSearch =
          item.textContent.toLowerCase().includes(term);

        const visible = matchesCat && matchesSearch;

        item.setAttribute('data-hidden', visible ? 'false' : 'true');

        if (visible) anyVisible = true;
      });

      faqGroups.forEach(function (group) {
        const visibleItems = group.querySelectorAll(
          '.faq-item[data-hidden="false"]'
        );

        group.style.display = visibleItems.length > 0 ? '' : 'none';
      });

      if (emptyState) {
        emptyState.classList.toggle('show', !anyVisible);
      }
    }

    searchInput.addEventListener('input', applyFilters);

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        applyFilters();
        searchInput.focus();
      });
    }

    catButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        catButtons.forEach(function (item) {
          item.classList.remove('active');
        });

        button.classList.add('active');

        activeCat = button.getAttribute('data-cat') || 'all';

        applyFilters();
      });
    });

    applyFilters();
  }

  // ---------- POLICY TABLE OF CONTENTS ----------
  const tocLinks = document.querySelectorAll('#policyToc a');

  if (tocLinks.length > 0) {
    const sections = Array.from(tocLinks)
      .map(function (link) {
        const href = link.getAttribute('href');

        return href && href.startsWith('#')
          ? document.getElementById(href.substring(1))
          : null;
      })
      .filter(Boolean);

    function updateTocActive() {
      if (sections.length === 0) return;

      const scrollPos = window.scrollY + 140;
      let current = sections[0];

      sections.forEach(function (section) {
        if (section.offsetTop <= scrollPos) {
          current = section;
        }
      });

      tocLinks.forEach(function (link) {
        link.classList.toggle(
          'active',
          link.getAttribute('href') === '#' + current.id
        );
      });
    }

    window.addEventListener('scroll', updateTocActive);
    updateTocActive();

    tocLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        const href = link.getAttribute('href');

        const target = href && href.startsWith('#')
          ? document.getElementById(href.substring(1))
          : null;

        if (target) {
          e.preventDefault();
          window.scrollTo(0, target.offsetTop - 96);
        }
      });
    });
  }

  // ---------- REPORT STATUS ----------
  const reportStatus = document.getElementById('reportStatus');

  if (reportStatus) {
    document.querySelectorAll('.btn-report').forEach(function (button) {
      button.addEventListener('click', function () {
        const name = button.getAttribute('data-report') || 'Report';

        reportStatus.innerHTML = `
          <div class="alert alert-success d-inline-flex align-items-center gap-2 mb-0">
            <i class="bi bi-check-circle-fill"></i>
            ${name} is ready — connect a file host to enable live downloads.
          </div>
        `;
      });
    });
  }

});
