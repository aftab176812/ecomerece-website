// index.js - home page logic
document.addEventListener('DOMContentLoaded', () => {
  const productsRow = document.getElementById('productsRow');
  const spinner = document.getElementById('spinner-home');
  const priceRange = document.getElementById('priceRange');
  const priceValue = document.getElementById('priceValue');
  const categoryFilter = document.getElementById('categoryFilter');

  let products = [];
  let categories = [];

  showSpinner(true);
  fetch(API_BASE)
    .then(r => r.json())
    .then(data => {
      products = data;
      const maxPrice = Math.ceil(Math.max(...products.map(p => p.price)));
      priceRange.max = maxPrice;
      priceRange.value = maxPrice;
      priceValue.textContent = maxPrice;
      populateCategories();
      renderProducts();
    })
    .catch(err => {
      productsRow.innerHTML = `<div class="col-12"><div class="alert alert-danger">Failed to fetch products.</div></div>`;
      console.error(err);
    })
    .finally(() => showSpinner(false));

  function showSpinner(show) {
    spinner.classList.toggle('visually-hidden', !show);
  }

  function populateCategories() {
    const set = new Set(products.map(p => p.category));
    categories = Array.from(set);
    categories.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });
  }

  priceRange.addEventListener('input', () => {
    priceValue.textContent = priceRange.value;
    renderProducts();
  });

  categoryFilter.addEventListener('change', renderProducts);

  function renderProducts() {
    const max = Number(priceRange.value);
    const cat = categoryFilter.value;
    const filtered = products.filter(p => p.price <= max && (cat === 'all' ? true : p.category === cat));
    if (!filtered.length) {
      productsRow.innerHTML = `<div class="col-12"><div class="alert alert-warning">No products match the filter.</div></div>`;
      return;
    }
    productsRow.innerHTML = '';
    filtered.forEach(p => {
      const col = document.createElement('div');
      col.className = 'col-sm-6 col-md-4 col-lg-3';
      col.innerHTML = `
        <div class="card h-100">
          <img src="${p.image}" class="card-img-top p-3" alt="${escapeHtml(p.title)}">
          <div class="card-body d-flex flex-column">
            <h6 class="card-title" title="${escapeHtml(p.title)}">${truncate(p.title, 55)}</h6>
            <p class="mt-auto"><span class="badge bg-success price-badge">${p.price} $</span></p>
            <div class="d-flex gap-2 mt-2">
              <button class="btn btn-sm btn-primary addBtn">Add to Cart</button>
              <button class="btn btn-sm btn-outline-secondary viewBtn" data-id="${p.id}">View</button>
            </div>
          </div>
        </div>
      `;
      // add listeners
      const addBtn = col.querySelector('.addBtn');
      addBtn.addEventListener('click', () => {
        addToCart(p, 1);
        updateCartCount();
        // small visual feedback
        addBtn.textContent = 'Added';
        setTimeout(() => addBtn.textContent = 'Add to Cart', 900);
      });

      const viewBtn = col.querySelector('.viewBtn');
      viewBtn.addEventListener('click', () => openModal(p.id));

      productsRow.appendChild(col);
    });
  }

  // product modal
  const modalEl = document.getElementById('productModal');
  const bsModal = new bootstrap.Modal(modalEl);
  const modalTitle = document.getElementById('modalTitle');
  const modalImage = document.getElementById('modalImage');
  const modalDesc = document.getElementById('modalDesc');
  const modalPrice = document.getElementById('modalPrice');
  const modalCategory = document.getElementById('modalCategory');
  const modalAddBtn = document.getElementById('modalAddBtn');

  function openModal(id) {
    const p = products.find(x => x.id === Number(id));
    if (!p) return;
    modalTitle.textContent = p.title;
    modalImage.src = p.image;
    modalDesc.textContent = p.description;
    modalPrice.textContent = p.price + ' $';
    modalCategory.textContent = p.category;
    modalAddBtn.onclick = () => {
      addToCart(p, 1);
      updateCartCount();
      bsModal.hide();
    };
    bsModal.show();
  }

  // Helpers
  function truncate(s, n) {
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }
  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }
});
