const state = {
  cartCount: Number(localStorage.getItem('cartCount') || 3)
};

const updateCartBadges = () => {
  document.querySelectorAll('.cart-count').forEach((badge) => {
    badge.textContent = state.cartCount;
  });
};

const addToCart = (amount = 1) => {
  state.cartCount += amount;
  localStorage.setItem('cartCount', String(state.cartCount));
  updateCartBadges();
};

const initNavbar = () => {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (navbar) {
    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('open');
    });
  }
};

const initAddToCartButtons = () => {
  document.querySelectorAll('[data-add-to-cart]').forEach((btn) => {
    btn.addEventListener('click', () => {
      addToCart(1);
      btn.classList.add('pulse');
      setTimeout(() => btn.classList.remove('pulse'), 350);
    });
  });
};

const initProductGallery = () => {
  const mainImage = document.querySelector('#main-product-image');
  const thumbs = document.querySelectorAll('[data-thumb]');
  if (!mainImage || thumbs.length === 0) return;

  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');
      mainImage.src = thumb.dataset.thumb;
    });
  });
};

const initChips = () => {
  document.querySelectorAll('.option-list').forEach((list) => {
    list.addEventListener('click', (event) => {
      const chip = event.target.closest('.chip');
      if (!chip) return;
      list.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
    });
  });
};

const initTabs = () => {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');
  if (!tabButtons.length || !tabPanels.length) return;

  tabButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const target = button.dataset.tab;
      tabButtons.forEach((b) => b.classList.remove('active'));
      tabPanels.forEach((p) => p.classList.remove('active'));
      button.classList.add('active');
      document.querySelector(`#${target}`)?.classList.add('active');
    });
  });
};

const initPaymentToggle = () => {
  const toggles = document.querySelectorAll('[data-payment]');
  const panels = document.querySelectorAll('.payment-panel');
  if (!toggles.length) return;

  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => {
      const key = toggle.dataset.payment;
      toggles.forEach((t) => t.classList.remove('active', 'btn-accent'));
      toggle.classList.add('active', 'btn-accent');

      panels.forEach((panel) => panel.classList.remove('active'));
      document.querySelector(`#payment-${key}`)?.classList.add('active');
    });
  });
};

const initAuthToggle = () => {
  const switchers = document.querySelectorAll('[data-auth-target]');
  switchers.forEach((switcher) => {
    switcher.addEventListener('click', (event) => {
      event.preventDefault();
      const target = switcher.dataset.authTarget;
      document.querySelectorAll('.auth-form').forEach((f) => f.classList.remove('active'));
      document.querySelector(`#${target}`)?.classList.add('active');
    });
  });
};

const initValidation = () => {
  document.querySelectorAll('[data-validate]').forEach((input) => {
    input.addEventListener('blur', () => {
      const value = input.value.trim();
      input.classList.remove('error', 'valid');
      if (!value) {
        input.classList.add('error');
      } else {
        input.classList.add('valid');
      }
    });
  });
};

const initAdminTabs = () => {
  const links = document.querySelectorAll('[data-admin-tab]');
  const tabs = document.querySelectorAll('.admin-tab');
  if (!links.length) return;

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const target = link.dataset.adminTab;
      links.forEach((l) => l.classList.remove('active'));
      tabs.forEach((tab) => tab.classList.remove('active'));
      link.classList.add('active');
      document.querySelector(`#admin-${target}`)?.classList.add('active');
    });
  });
};

const initSortTable = () => {
  const table = document.querySelector('[data-sortable]');
  if (!table) return;
  const headers = table.querySelectorAll('th[data-sort]');

  headers.forEach((header) => {
    header.addEventListener('click', () => {
      const index = Number(header.dataset.sort);
      const tbody = table.querySelector('tbody');
      const rows = Array.from(tbody.querySelectorAll('tr'));
      rows.sort((a, b) => a.children[index].textContent.localeCompare(b.children[index].textContent));
      tbody.innerHTML = '';
      rows.forEach((row) => tbody.appendChild(row));
    });
  });
};

document.addEventListener('DOMContentLoaded', () => {
  updateCartBadges();
  initNavbar();
  initAddToCartButtons();
  initProductGallery();
  initChips();
  initTabs();
  initPaymentToggle();
  initAuthToggle();
  initValidation();
  initAdminTabs();
  initSortTable();
});
