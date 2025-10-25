// checkout.js - checkout page logic
document.addEventListener('DOMContentLoaded', () => {
  const checkoutDetails = document.getElementById('checkoutDetails');
  const form = document.getElementById('checkoutForm');
  const successModal = new bootstrap.Modal(document.getElementById('successModal'));

  renderSummary();

  function renderSummary() {
    const cart = getCart();
    if (!Object.keys(cart).length) {
      checkoutDetails.innerHTML = `<div class="alert alert-info">Your cart is empty. <a href="index.html">Go shopping</a></div>`;
      form.style.display = 'none';
      return;
    }

    let html = '<ul class="list-group">';
    for (const id in cart) {
      const item = cart[id];
      html += `<li class="list-group-item d-flex justify-content-between align-items-center">
                ${escapeHtml(item.product.title)} <span>${item.qty} × ${item.product.price.toFixed(2)} $</span>
              </li>`;
    }
    html += `</ul><div class="mt-3"><strong>Total: ${cartTotal().toFixed(2)} $</strong></div>`;
    checkoutDetails.innerHTML = html;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Basic validation is handled by required attributes
    // simulate order submission
    successModal.show();
    // clear cart and update count
    clearCart();
    setTimeout(() => {
      // after showing success, you can redirect if wanted
      // Here we keep modal open until user clicks continue
      updateCartCount();
    }, 100);
  });

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
  }
});
