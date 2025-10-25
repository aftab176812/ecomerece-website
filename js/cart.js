// cart.js - cart page logic
document.addEventListener('DOMContentLoaded', () => {
  const cartContainer = document.getElementById('cartContainer');
  const cartTotalEl = document.getElementById('cartTotal');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const cartSpinner = document.getElementById('cartSpinner');

  showSpinner(true);
  renderCart();
  showSpinner(false);

  clearCartBtn.addEventListener('click', () => {
    if (!confirm('Clear the cart?')) return;
    clearCart();
    renderCart();
  });

  function showSpinner(show) {
    cartSpinner.classList.toggle('visually-hidden', !show);
  }

  function renderCart() {
    const cart = getCart();
    if (!Object.keys(cart).length) {
      cartContainer.innerHTML = `<div class="alert alert-info">Cart is empty.</div>`;
      cartTotalEl.textContent = '0.00';
      updateCartCount();
      return;
    }

    let table = `
      <table class="table align-middle">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th style="width:160px">Quantity</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
    `;

    for (const id in cart) {
      const item = cart[id];
      const product = item.product;
      const qty = item.qty;
      const subtotal = (product.price * qty).toFixed(2);
      table += `
        <tr data-id="${product.id}">
          <td>
            <div class="d-flex align-items-center">
              <img src="${product.image}" class="table-img me-3" alt="">
              <div>
                <div>${escapeHtml(product.title)}</div>
              </div>
            </div>
          </td>
          <td>${product.price.toFixed(2)} $</td>
          <td>
            <div class="input-group">
              <button class="btn btn-sm btn-outline-secondary qty-decrease">-</button>
              <input type="number" class="form-control form-control-sm text-center qty-input" value="${qty}" min="1">
              <button class="btn btn-sm btn-outline-secondary qty-increase">+</button>
            </div>
          </td>
          <td class="subtotal">${subtotal} $</td>
          <td>
            <button class="btn btn-sm btn-danger removeBtn">Delete</button>
          </td>
        </tr>
      `;
    }

    table += `</tbody></table>`;
    cartContainer.innerHTML = table;
    cartTotalEl.textContent = cartTotal().toFixed(2);
    updateCartCount();

    // attach events: increase/decrease/remove and manual qty change
    cartContainer.querySelectorAll('tr[data-id]').forEach(row => {
      const id = row.dataset.id;
      const dec = row.querySelector('.qty-decrease');
      const inc = row.querySelector('.qty-increase');
      const inp = row.querySelector('.qty-input');
      const rem = row.querySelector('.removeBtn');
      const subEl = row.querySelector('.subtotal');

      dec.addEventListener('click', () => {
        const newQty = Math.max(1, Number(inp.value) - 1);
        inp.value = newQty;
        updateQty(Number(id), newQty);
        subEl.textContent = (getCart()[id].product.price * newQty).toFixed(2) + ' $';
        cartTotalEl.textContent = cartTotal().toFixed(2);
      });

      inc.addEventListener('click', () => {
        const newQty = Number(inp.value) + 1;
        inp.value = newQty;
        updateQty(Number(id), newQty);
        subEl.textContent = (getCart()[id].product.price * newQty).toFixed(2) + ' $';
        cartTotalEl.textContent = cartTotal().toFixed(2);
      });

      inp.addEventListener('change', () => {
        let newQty = Math.max(1, Number(inp.value) || 1);
        inp.value = newQty;
        updateQty(Number(id), newQty);
        subEl.textContent = (getCart()[id].product.price * newQty).toFixed(2) + ' $';
        cartTotalEl.textContent = cartTotal().toFixed(2);
      });

      rem.addEventListener('click', () => {
        if (!confirm('Remove this item?')) return;
        removeFromCart(Number(id));
        renderCart();
      });
    });
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }
});
