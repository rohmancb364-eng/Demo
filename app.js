(() => {
  const pages = ['dashboard', 'scanner', 'generator'];
  const titleMap = { dashboard: 'Dashboard', scanner: 'QR Scanner', generator: 'QR Generator' };

  function showPage(pageName) {
    if (!pages.includes(pageName)) return;
    pages.forEach(name => {
      document.getElementById(`${name}-page`).classList.toggle('active', name === pageName);
    });
    document.querySelectorAll('.nav-link').forEach(button => {
      button.classList.toggle('active', button.dataset.page === pageName);
    });
    document.getElementById('page-title').textContent = titleMap[pageName];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-page]').forEach(button => {
    button.addEventListener('click', () => showPage(button.dataset.page));
  });
  document.querySelectorAll('[data-go]').forEach(button => {
    button.addEventListener('click', () => showPage(button.dataset.go));
  });

  let toastTimer;
  window.showToast = (message) => {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  };
})();
